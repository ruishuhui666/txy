# wxwf — 微信服务号 -> Coze 工作流 中转服务

快速说明：
- 本服务接收微信服务号的回调消息（`/wechat`），把用户消息传给 Coze 工作流并将工作流返回的结果通过客服消息发送回用户。
- 敏感配置请放在系统环境变量或本地 `.env`（不要提交真实 token）。

启动：
1. 安装依赖：`npm install`
2. 复制并填写环境变量：`cp env.example .env`（注意：仓库未包含真实 `.env`）
3. 启动：`npm start`

开发说明：
- 入口：`src/index.js`
- 微信回调与消息处理：`src/wechat.js`
- Coze 调用占位：`src/coze.js`（请根据 Coze 实际 API 填写 `COZE_API_BASE`）

wxwf - 微信公众号到 Coze 工作流 的桥接服务（示例骨架）

快速开始
- 复制 `env.example` 为 `.env` 并填写 `WECHAT_TOKEN`、`COZE_API_URL`、`COZE_API_KEY` 等
- 安装依赖：`npm install`
- 开发运行：`npm run dev`
- 构建：`npm run build`，运行：`npm run start`
说明
- `src/routes/wechat.ts` 包含微信服务端验证（GET）与消息接收（POST）示例。
- `src/coze/client.ts` 为 Coze API 的简易封装，便于后续注入 API Key 并调用工作流。

本地测试（使用 ngrok）
1. 在项目根创建本地 `.env`（该文件已在 `.gitignore` 中，不会被提交），示例内容：

```text
WECHAT_TOKEN=your_wechat_token_here
WECHAT_APPID=wx00ca6639dce4af72
WECHAT_APPSECRET=94475860e9962acb66a64e7fbd8a7115
COZE_PAT=pat_TNqHmzaJeM8aDlzuWDh5HXeW3jsyvebgPDthZ633rtRYOXXjjzJHUUHOeOaDBU3N
COZE_WORKFLOW_ID=7584352336924065818
COZE_API_BASE=https://api.coze.com
PORT=3000
```

2. 安装依赖：`npm install`
3. 启动服务：`npm run dev`（或 `npm start`）
4. 使用 ngrok 暴露本地端口，例如：`ngrok http 3000`，将生成的公网 URL（例如 `https://xxxxx.ngrok.io`）填入公众号后台的服务器配置回调 URL，回调路径为 `/wechat`（例如 `https://xxxxx.ngrok.io/wechat`），Token 填入你在 `.env` 中的 `WECHAT_TOKEN`。
5. 验证通过后向公众号发送文本消息，服务端会把消息转发到 Coze 并通过客服消息异步回复用户（注意：首次测试请确保公众号已开通客服消息权限）。

部署建议
- 生产环境请把敏感凭据放在安全的环境变量管理系统（如 Kubernetes Secrets、云厂商 Secrets Manager 等），不要把 `.env` 提交到版本库。
- 若 Coze API 有私有 `COZE_API_BASE`，请在 `.env` 中设置 `COZE_API_BASE`。



