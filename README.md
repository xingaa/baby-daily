# 宝宝日常记录 PWA

一个本地优先的宝宝喂养/辅食/便便/户外/洗澡记录应用。默认数据只保存在当前设备，支持部署到 Vercel，并在用户手动点击时把快照同步到 Neon。

## 部署方式

### 1. 导入当前 GitHub 仓库部署（推荐给仓库维护者）

如果你要部署当前这个 `xingaa/baby-daily` 仓库本身，并希望后续 `git push` 自动触发 Vercel 更新，请不要使用下面的 Deploy Button，而是直接在 Vercel 控制台导入当前仓库：

1. 打开 Vercel 控制台。
2. 点击 `Add New -> Project`。
3. 在 `Import Git Repository` 中选择 `xingaa/baby-daily`。
4. 在项目创建页补充 Neon Storage。
5. 完成首次部署后，后续推送到绑定分支通常会自动触发新部署。

### 2. 模板一键部署（适合别人快速复制一份）

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fxingaa%2Fbaby-daily&project-name=baby-daily&repository-name=baby-daily&products=%5B%7B%22type%22%3A%22integration%22%2C%22protocol%22%3A%22storage%22%2C%22productSlug%22%3A%22neon%22%2C%22integrationSlug%22%3A%22neon%22%7D%5D)

这个按钮走的是 Vercel 的模板克隆流程，会要求把仓库复制到你自己的 GitHub 账号后再部署。这是 Deploy Button 的默认行为，不是当前项目漏配了什么。

如果你在 Vercel 创建项目时没有看到 Neon 被自动挂载，请在项目的 `Storage` 页面手动补一个 Neon Postgres 集成，然后重新部署一次。

## 当前同步模式

- 本地 `localStorage` 仍然是默认数据源，离线记录能力保持不变。
- Neon 只在用户主动点击 `上传本地到 Neon` 或 `从 Neon 拉回本地` 时才会参与。
- 云端保存的是完整 JSON 快照，不会改变首页、记录页和趋势页现有的数据读取逻辑。

## 云同步使用方式

1. 打开 `家庭与设置 > 数据管理`。
2. 填写 `同步空间 ID` 和 `同步口令`。
3. 在一台设备上点 `上传本地到 Neon`。
4. 在另一台设备上填写同一组信息后，点 `从 Neon 拉回本地`。

建议：
- `同步空间 ID` 适合用家庭名，例如 `guoguo-family`。
- `同步口令` 只保存在当前设备本地，用来保护云端读写。
- 从云端拉回本地会覆盖当前设备已有记录，操作前会二次确认。

## 本地开发

```bash
npm install
npm run dev
```

如果你想在本地前端里直接测试云同步，有两种方式：

1. 用 `vercel dev` 启动，配合 `.env.local` 里的 `POSTGRES_URL` 或 `DATABASE_URL`。
2. 给前端配置 `VITE_SYNC_API_BASE_URL`，指向你已经部署好的 Vercel 域名。

可参考 `.env.example`。
