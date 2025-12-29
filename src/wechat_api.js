const axios = require('axios');

let tokenCache = {
  access_token: null,
  expires_at: 0
};

async function getAccessToken() {
  const now = Date.now();
  if (tokenCache.access_token && tokenCache.expires_at > now + 5000) {
    return tokenCache.access_token;
  }

  const appid = process.env.WECHAT_APPID;
  const secret = process.env.WECHAT_APPSECRET;
  if (!appid || !secret) {
    throw new Error('WECHAT_APPID or WECHAT_APPSECRET not configured');
  }

  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${encodeURIComponent(appid)}&secret=${encodeURIComponent(secret)}`;
  const resp = await axios.get(url, { timeout: 10000 });
  const data = resp.data || {};
  if (data.access_token) {
    const expiresIn = parseInt(data.expires_in || '7200', 10);
    tokenCache.access_token = data.access_token;
    tokenCache.expires_at = now + (expiresIn - 60) * 1000;
    return tokenCache.access_token;
  }
  throw new Error('failed to get access_token: ' + JSON.stringify(data));
}

async function sendCustomerTextMessage(openid, content) {
  if (!openid) throw new Error('openid required');
  const token = await getAccessToken();
  const url = `https://api.weixin.qq.com/cgi-bin/message/custom/send?access_token=${encodeURIComponent(token)}`;
  const body = {
    touser: openid,
    msgtype: 'text',
    text: { content: String(content || '') }
  };
  const resp = await axios.post(url, body, { timeout: 10000 });
  return resp.data;
}

module.exports = {
  getAccessToken,
  sendCustomerTextMessage
};


