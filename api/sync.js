import { createHash, timingSafeEqual } from 'node:crypto'
import { neon } from '@neondatabase/serverless'

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '2mb'
    }
  }
}

let ensureTablePromise

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Cache-Control', 'no-store')
}

function sendJson(res, statusCode, payload) {
  setCorsHeaders(res)
  res.status(statusCode).json(payload)
}

function getConnectionString() {
  return (
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ''
  )
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body
  }

  if (typeof req.body === 'string' && req.body) {
    return JSON.parse(req.body)
  }

  const chunks = []
  for await (const chunk of req) {
    chunks.push(chunk)
  }

  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function hashSecret(secret) {
  return createHash('sha256').update(secret).digest('hex')
}

function isEqualHash(source, target) {
  const left = Buffer.from(source, 'utf8')
  const right = Buffer.from(target, 'utf8')
  if (left.length !== right.length) {
    return false
  }

  return timingSafeEqual(left, right)
}

function validateSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') {
    return '缺少要同步的数据快照'
  }

  if (!snapshot.profile || typeof snapshot.profile !== 'object') {
    return '同步数据缺少宝宝档案'
  }

  if (!snapshot.reminders || typeof snapshot.reminders !== 'object') {
    return '同步数据缺少提醒设置'
  }

  if (!Array.isArray(snapshot.events)) {
    return '同步数据中的记录列表格式不正确'
  }

  return ''
}

function normalizeSnapshot(snapshot) {
  return {
    schemaVersion: Number.isFinite(snapshot.schemaVersion) ? snapshot.schemaVersion : 1,
    snapshotAt: normalizeText(snapshot.snapshotAt) || new Date().toISOString(),
    profile: snapshot.profile,
    reminders: snapshot.reminders,
    events: snapshot.events
  }
}

async function ensureTable(sql) {
  if (!ensureTablePromise) {
    ensureTablePromise = sql`
      CREATE TABLE IF NOT EXISTS baby_sync_snapshots (
        sync_id TEXT PRIMARY KEY,
        secret_hash TEXT NOT NULL,
        device_label TEXT NOT NULL DEFAULT '',
        payload JSONB NOT NULL,
        snapshot_at TIMESTAMPTZ NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `.catch((error) => {
      ensureTablePromise = undefined
      throw error
    })
  }

  await ensureTablePromise
}

async function loadSyncRow(sql, syncId) {
  const rows = await sql`
    SELECT sync_id, secret_hash, device_label, payload, snapshot_at, updated_at
    FROM baby_sync_snapshots
    WHERE sync_id = ${syncId}
    LIMIT 1
  `

  return rows[0] ?? null
}

async function handlePush(sql, body, res) {
  const syncId = normalizeText(body.syncId)
  const syncSecret = normalizeText(body.syncSecret)
  const deviceLabel = normalizeText(body.deviceLabel) || '当前设备'
  const validationError = validateSnapshot(body.snapshot)

  if (!syncId || !syncSecret) {
    return sendJson(res, 400, { error: '请提供同步空间 ID 和同步口令' })
  }

  if (validationError) {
    return sendJson(res, 400, { error: validationError })
  }

  const snapshot = normalizeSnapshot(body.snapshot)
  const secretHash = hashSecret(syncSecret)
  const existing = await loadSyncRow(sql, syncId)

  if (existing && !isEqualHash(existing.secret_hash, secretHash)) {
    return sendJson(res, 403, { error: '同步口令不正确，无法覆盖云端数据' })
  }

  const rows = await sql`
    INSERT INTO baby_sync_snapshots (sync_id, secret_hash, device_label, payload, snapshot_at, updated_at)
    VALUES (
      ${syncId},
      ${secretHash},
      ${deviceLabel},
      ${JSON.stringify(snapshot)}::jsonb,
      ${snapshot.snapshotAt}::timestamptz,
      NOW()
    )
    ON CONFLICT (sync_id)
    DO UPDATE SET
      secret_hash = EXCLUDED.secret_hash,
      device_label = EXCLUDED.device_label,
      payload = EXCLUDED.payload,
      snapshot_at = EXCLUDED.snapshot_at,
      updated_at = NOW()
    RETURNING updated_at, snapshot_at, device_label
  `

  const row = rows[0]
  return sendJson(res, 200, {
    updatedAt: row.updated_at,
    snapshotAt: row.snapshot_at,
    deviceLabel: row.device_label,
    eventCount: snapshot.events.length
  })
}

async function handlePull(sql, body, res) {
  const syncId = normalizeText(body.syncId)
  const syncSecret = normalizeText(body.syncSecret)

  if (!syncId || !syncSecret) {
    return sendJson(res, 400, { error: '请提供同步空间 ID 和同步口令' })
  }

  const row = await loadSyncRow(sql, syncId)
  if (!row) {
    return sendJson(res, 404, { error: '云端还没有这份同步数据，请先上传一次本地记录' })
  }

  const secretHash = hashSecret(syncSecret)
  if (!isEqualHash(row.secret_hash, secretHash)) {
    return sendJson(res, 403, { error: '同步口令不正确，无法读取云端数据' })
  }

  const snapshot = typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload
  return sendJson(res, 200, {
    snapshot,
    updatedAt: row.updated_at,
    snapshotAt: row.snapshot_at,
    deviceLabel: row.device_label,
    eventCount: Array.isArray(snapshot?.events) ? snapshot.events.length : 0
  })
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    setCorsHeaders(res)
    res.status(204).end()
    return
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: '仅支持 POST 请求' })
  }

  const connectionString = getConnectionString()
  if (!connectionString) {
    return sendJson(res, 503, { error: '当前环境还没有配置 Neon / Postgres 连接串' })
  }

  try {
    const body = await readBody(req)
    const sql = neon(connectionString)

    await ensureTable(sql)

    if (body.action === 'push') {
      return await handlePush(sql, body, res)
    }

    if (body.action === 'pull') {
      return await handlePull(sql, body, res)
    }

    return sendJson(res, 400, { error: '不支持的同步动作' })
  } catch (error) {
    console.error('sync api error', error)
    return sendJson(res, 500, { error: '云同步服务暂时不可用，请稍后重试' })
  }
}
