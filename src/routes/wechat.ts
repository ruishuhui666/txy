import express from "express";
import crypto from "crypto";
import { parseStringPromise } from "xml2js";
import { serverConfig } from "../config";
import { CozeClient } from "../coze/client";

const router = express.Router();

function verifyWeChatSignature(token: string, signature?: string, timestamp?: string, nonce?: string) {
  if (!signature || !timestamp || !nonce) return false;
  const arr = [token, timestamp, nonce].sort();
  const sha = crypto.createHash("sha1");
  sha.update(arr.join(""));
  const digest = sha.digest("hex");
  return digest === signature;
}

// GET 验证（微信服务器配置时使用）
router.get("/", (req, res) => {
  const { signature, timestamp, nonce, echostr } = req.query;
  if (verifyWeChatSignature(serverConfig.wechatToken, signature as string, timestamp as string, nonce as string)) {
    return res.send(echostr || ""); // 验证成功返回 echostr
  }
  return res.status(401).send("invalid signature");
});

// POST 接收消息（微信以 XML 格式发送）
router.post("/", express.text({ type: "*/xml" }), async (req, res) => {
  const signature = req.query.signature as string | undefined;
  const timestamp = req.query.timestamp as string | undefined;
  const nonce = req.query.nonce as string | undefined;
  if (!verifyWeChatSignature(serverConfig.wechatToken, signature, timestamp, nonce)) {
    return res.status(401).send("invalid signature");
  }

  try {
    const xml = req.body;
    const parsed = await parseStringPromise(xml, { explicitArray: false });
    const message = parsed.xml || parsed;
    // TODO: 根据消息类型处理，这里只做示例回显
    const fromUser = message.FromUserName;
    const toUser = message.ToUserName;
    const reply = `<xml>
  <ToUserName><![CDATA[${fromUser}]]></ToUserName>
  <FromUserName><![CDATA[${toUser}]]></FromUserName>
  <CreateTime>${Math.floor(Date.now() / 1000)}</CreateTime>
  <MsgType><![CDATA[text]]></MsgType>
  <Content><![CDATA[收到你的消息，我将触发 Coze 工作流（示例）]]></Content>
</xml>`;

    // 在这里可以调用 Coze 客户端触发工作流（异步，不影响即时回复）
    const coze = new CozeClient({ baseUrl: serverConfig.cozeApiUrl, apiKey: serverConfig.cozeApiKey });
    (async () => {
      try {
        await coze.triggerWorkflow("example-workflow-id", { fromUser, received: message });
      } catch (e) {
        // 将错误记录在服务器日志，生产环境应有更健壮的错误处理/重试
        console.error("failed to trigger coze workflow:", e);
      }
    })();

    res.type("application/xml").send(reply);
  } catch (err) {
    console.error("wechat message parse error:", err);
    res.status(500).send("server error");
  }
});

export default router;


