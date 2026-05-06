import type {
  BabyCareSnapshot,
  CloudSyncCredentials,
  CloudSyncPullResult,
  CloudSyncResultMeta
} from '@/types/baby-care'

function getSyncApiUrl() {
  const base = import.meta.env.VITE_SYNC_API_BASE_URL?.trim()
  if (!base) {
    return '/api/sync'
  }

  return `${base.replace(/\/$/, '')}/api/sync`
}

/**
 * 统一封装云同步请求，保证页面只关心“上传/拉取”语义。
 */
async function requestCloudSync<T>(payload: Record<string, unknown>) {
  const response = await fetch(getSyncApiUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })

  const data = (await response.json().catch(() => null)) as { error?: string } | null
  if (!response.ok) {
    throw new Error(data?.error || '云同步请求失败')
  }

  return data as T
}

export async function uploadSnapshotToCloud(
  credentials: CloudSyncCredentials,
  snapshot: BabyCareSnapshot
) {
  return requestCloudSync<CloudSyncResultMeta>({
    action: 'push',
    ...credentials,
    snapshot
  })
}

export async function pullSnapshotFromCloud(credentials: CloudSyncCredentials) {
  return requestCloudSync<CloudSyncPullResult>({
    action: 'pull',
    ...credentials
  })
}
