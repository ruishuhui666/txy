const axios = require('axios');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * invokeCozeWorkflow - 调用 Coze 工作流并尽可能返回最终执行结果。
 *
 * 行为：
 * 1) 向 POST /workflows/{workflowId}/runs 提交运行请求。
 * 2) 如果响应已包含最终输出（常见字段），直接返回。
 * 3) 如果响应包含 run id，则轮询 /runs/{runId} 直至执行完成或超时，返回最终数据。
 *
 * 配置：
 *  - COZE_API_BASE: 可选，Coze API 根地址（不包含尾部斜杠）。如果未设置，默认使用 https://api.coze.com
 *
 * @param {string} pat - Coze PAT token
 * @param {string} workflowId - Coze workflow id
 * @param {object} input - 传给工作流的输入对象
 * @returns {Promise<object>} - 最终工作流执行数据或中间响应
 */
async function invokeCozeWorkflow(pat, workflowId, input) {
  const base = (process.env.COZE_API_BASE && process.env.COZE_API_BASE.replace(/\/$/, '')) || 'https://api.coze.com';
  if (!pat) {
    throw new Error('Coze PAT is required');
  }

  const url = `${base}/workflows/${workflowId}/runs`;
  console.log('invokeCozeWorkflow -> url:', url, 'using PAT length:', pat ? pat.length : 0);
  const resp = await axios.post(url, { input }, {
    headers: {
      Authorization: `Bearer ${pat}`,
      'Content-Type': 'application/json'
    },
    timeout: 20000
  });
  const data = resp.data || {};

  // 如果直接包含输出字段，直接返回
  if (data.output || data.result || data.output_text || data.choices) {
    return data;
  }

  // 尝试从不同字段中解析 run id
  const runId = data.run_id || data.id || (data.run && (data.run.id || data.run.run_id));
  if (!runId) {
    // 未返回 run id 或输出，返回原始响应以便上层处理
    return data;
  }

  // 轮询 run 状态
  const runUrl = `${base}/runs/${runId}`;
  const maxAttempts = 20;
  let lastData = null;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      const r = await axios.get(runUrl, {
        headers: { Authorization: `Bearer ${pat}` },
        timeout: 15000
      });
      lastData = r.data || {};
      // 检查常见完成状态
      const status = lastData.status || lastData.state || lastData.run_state || '';
      if (status === 'finished' || status === 'succeeded' || status === 'completed' || lastData.finished === true) {
        return lastData;
      }
      // 如果包含输出也直接返回
      if (lastData.output || lastData.result || lastData.output_text || lastData.choices) {
        return lastData;
      }
    } catch (e) {
      // 记录并继续重试
      lastData = { error: String(e) };
    }
    // 指数退避
    await sleep(1000 + attempt * 1000);
  }

  return { timeout: true, last: lastData };
}

module.exports = {
  invokeCozeWorkflow
};


