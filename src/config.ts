import dotenv from "dotenv";
dotenv.config();

export const serverConfig = {
  port: process.env.PORT ? Number(process.env.PORT) : 3000,
  wechatToken: process.env.WECHAT_TOKEN || "",
  wechatAppId: process.env.WECHAT_APPID || "",
  cozeApiUrl: process.env.COZE_API_URL || "",
  cozeApiKey: process.env.COZE_API_KEY || ""
};


