const express = require('express');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

app.post('/workflows/:id/runs', (req, res) => {
  const workflowId = req.params.id;
  const input = req.body && req.body.input;
  const text = input && input.text ? input.text : '';
  console.log('mock_coze received run for workflow:', workflowId, 'input:', input);
  // 返回模拟的同步执行结果
  res.json({
    workflow_id: workflowId,
    output_text: `模拟 Coze 回复：${text}`
  });
});

const port = 4000;
app.listen(port, '127.0.0.1', () => {
  console.log(`mock coze server listening on ${port}`);
});


