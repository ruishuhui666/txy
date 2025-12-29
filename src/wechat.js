const express = require('express');
const crypto = require('crypto');
const xml2js = require('xml2js');
const { invokeCozeWorkflow } = require('./coze');
const { sendCustomerTextMessage } = require('./wechat_api');

const router = express.Router();

function sha1(msg) {
  return crypto.createHash('sha1').update(msg, 'utf8').digest('hex');
}

// GET 校验地址（微信服务器首次配置需要）
router.get('/', (req, res) => {
  const { signature, timestamp, nonce, echostr } = req.query;
  const token = process.env.WECHAT_TOKEN || '';
  const arr = [token, timestamp || '', nonce || ''].sort();
  const joined = arr.join('');
  const hash = sha1(joined);
  if (hash === signature) {
    return res.send(echostr || '');
  }
  return res.status(401).send('invalid');
});

function formatCozeResult(resObj) {
  if (!resObj) return '';
  // 常见返回结构尝试提取文本字段
  if (typeof resObj === 'string') return resObj;
  if (resObj.output && typeof resObj.output === 'string') return resObj.output;
  if (resObj.output_text && typeof resObj.output_text === 'string') return resObj.output_text;
  if (resObj.result && typeof resObj.result === 'string') return resObj.result;
  if (resObj.choices && Array.isArray(resObj.choices) && resObj.choices[0]) {
    if (typeof resObj.choices[0].text === 'string') return resObj.choices[0].text;
  }
  try {
    return JSON.stringify(resObj);
  } catch (e) {
    return String(resObj);
  }
}

// POST 接收消息（XML）
router.post('/', async (req, res) => {
  try {
    const rawXml = req.body && req.body.toString ? req.body.toString('utf8') : '';
    if (!rawXml) {
      res.status(400).send('no xml');
      return;
    }

    const parsed = await xml2js.parseStringPromise(rawXml, { explicitArray: false });
    const msg = parsed && parsed.xml ? parsed.xml : {};

    const fromUser = msg.FromUserName || msg.fromUser || '';
    const toUser = msg.ToUserName || msg.toUser || '';
    const msgType = msg.MsgType || msg.msgType || '';
    const content = msg.Content || msg.content || '';

    // debug log: 打印解析到的消息（便于本地测试排查）
    console.log('received message from:', fromUser, 'type:', msgType, 'content:', content);

    // 异步处理：把用户消息发送到 Coze 工作流（如果配置了），然后通过客服消息发送回用户
    (async () => {
      try {
        if (process.env.COZE_PAT && process.env.COZE_WORKFLOW_ID && content) {
          const input = { openid: fromUser, text: content };
          const cozeResult = await invokeCozeWorkflow(process.env.COZE_PAT, process.env.COZE_WORKFLOW_ID, input);
          const replyText = formatCozeResult(cozeResult);
          try {
            const sendResp = await sendCustomerTextMessage(fromUser, replyText || '已收到，正在处理...');
            console.log('sent customer message result:', sendResp);
          } catch (sendErr) {
            console.error('failed to send customer message', sendErr);
          }
        } else {
          console.log('Coze not configured or empty content; skipping invoke.');
        }
      } catch (err) {
        console.error('async handler error:', err);
      }
    })();

    // 微信要求在 5s 内回复，这里立即回复空字符串或固定文本作为 ACK
    res.send('');
  } catch (err) {
    console.error('wechat post error', err);
    res.status(500).send('error');
  }
});

module.exports = router;


