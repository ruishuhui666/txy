const express = require('express');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');
const wechatRouter = require('./wechat');

dotenv.config();

const app = express();

// 微信推送是 XML，保留原始 body 以便解析签名/原始消息
app.use(bodyParser.raw({ type: '*/*', limit: '1mb' }));

app.use('/wechat', wechatRouter);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`wxwf service listening on port ${port}`);
});


