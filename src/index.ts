import express from "express";
import bodyParser from "body-parser";
import wechatRouter from "./routes/wechat";
import { serverConfig } from "./config";
import { CozeClient } from "./coze/client";

const app = express();

// 微信消息为 XML，routes/wechat 已自行处理文本类型；其余接口使用 JSON
app.use(bodyParser.json());

// 微信路由（GET 验证，POST 消息）
app.use("/wechat", wechatRouter);

// 示例：外部调用触发工作流（供后台管理或测试使用）
app.post("/api/trigger-wf", async (req, res) => {
  const { workflowId, payload } = req.body || {};
  if (!workflowId) {
    return res.status(400).json({ error: "workflowId required" });
  }
  try {
    const coze = new CozeClient({ baseUrl: serverConfig.cozeApiUrl, apiKey: serverConfig.cozeApiKey });
    const result = await coze.triggerWorkflow(String(workflowId), payload || {});
    return res.json({ ok: true, result });
  } catch (err) {
    console.error("trigger workflow error:", err);
    return res.status(500).json({ error: "failed to trigger workflow" });
  }
});

app.listen(serverConfig.port, () => {
  console.log(`wxwf server listening on port ${serverConfig.port}`);
});


