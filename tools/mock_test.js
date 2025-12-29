const fs = require('fs');
const path = require('path');

const envPath1 = path.join(__dirname, '..', 'env.env');
const envPath2 = path.join(__dirname, '..', 'env.local');
let envRaw = '';
if (fs.existsSync(envPath1)) envRaw = fs.readFileSync(envPath1, 'utf8');
else if (fs.existsSync(envPath2)) envRaw = fs.readFileSync(envPath2, 'utf8');
const envLines = envRaw.split(/\r?\n/).filter(Boolean);
const env = {};
envLines.forEach((l) => {
  if (!l.includes('=')) return;
  const [k, ...rest] = l.split('=');
  env[k.trim()] = rest.join('=').trim();
});

console.log('Loaded env keys:', Object.keys(env).join(','));

const xml = `<xml><ToUserName><![CDATA[toUser]]></ToUserName><FromUserName><![CDATA[user_openid_123]]></FromUserName><CreateTime>${Date.now()}</CreateTime><MsgType><![CDATA[text]]></MsgType><Content><![CDATA[你好，我想测试 Coze 工作流]]></Content></xml>`;

function getTag(xmlStr, tag) {
  const reCdata = new RegExp('<' + tag + '><!\\[CDATA\\[(.*?)\\]\\]></' + tag + '>');
  const m = xmlStr.match(reCdata);
  if (m) return m[1];
  const re = new RegExp('<' + tag + '>(.*?)</' + tag + '>');
  const mm = xmlStr.match(re);
  return mm ? mm[1] : '';
}

const fromUser = getTag(xml, 'FromUserName');
const content = getTag(xml, 'Content');
console.log('Parsed fromUser:', fromUser);
console.log('Parsed content:', content);

// simulate Coze call
const cozeResp = { output_text: '这是模拟的 Coze 回复：' + content };

// format result (reuse logic similar to src/wechat.js)
let reply = '';
if (typeof cozeResp === 'string') reply = cozeResp;
else if (cozeResp.output) reply = cozeResp.output;
else if (cozeResp.output_text) reply = cozeResp.output_text;
else if (cozeResp.result) reply = cozeResp.result;
else if (cozeResp.choices && Array.isArray(cozeResp.choices) && cozeResp.choices[0]) {
  if (typeof cozeResp.choices[0].text === 'string') reply = cozeResp.choices[0].text;
}
if (!reply) reply = JSON.stringify(cozeResp);

console.log('Formatted reply:', reply);
console.log('Simulating sendCustomerTextMessage to', fromUser);
console.log('Message content:', reply);

console.log('\\nMock simulation complete.');


