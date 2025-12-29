import axios, { AxiosInstance } from "axios";

export interface CozeClientOptions {
  baseUrl: string;
  apiKey: string;
}

export class CozeClient {
  private http: AxiosInstance;
  private apiKey: string;

  constructor(options: CozeClientOptions) {
    this.apiKey = options.apiKey;
    this.http = axios.create({
      baseURL: options.baseUrl,
      timeout: 10_000,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`
      }
    });
  }

  /**
   * 触发 Coze 工作流 的占位方法
   * @param workflowId 工作流 ID
   * @param payload 传递给工作流的数据
   */
  async triggerWorkflow(workflowId: string, payload: Record<string, unknown>) {
    const path = `/workflows/${encodeURIComponent(workflowId)}/runs`;
    const response = await this.http.post(path, { data: payload });
    return response.data;
  }
}


