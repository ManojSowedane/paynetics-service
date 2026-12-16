import httpClient from "../../shared/http/httpClient.js";
import config from "../../config/config.js";
import { generateAcquiringHeaders } from "./auth.js";

class AcquiringClient {
  async request({ method = "GET", path, body, params, requestId }) {
    // Serialize body once.
    const serializedBody =
      body === undefined || body === null
        ? undefined
        : typeof body === "string"
          ? body
          : JSON.stringify(body);

    // Generate Acquiring-specific authentication headers.
    const authHeaders = await generateAcquiringHeaders({
      method,
      path,
      body: serializedBody ?? "",
    });

    // Use the shared HTTP client.
    return httpClient.request({
      method,
      baseURL: config.paynetics.acquiring.baseURL,
      path,
      headers: authHeaders,
      params,
      body: serializedBody,
      timeoutMs: config.paynetics.acquiring.timeoutMs,
      requestId,
    });
  }

  get(options) {
    return this.request({ ...options, method: "GET" });
  }

  post(options) {
    return this.request({ ...options, method: "POST" });
  }

  put(options) {
    return this.request({ ...options, method: "PUT" });
  }

  patch(options) {
    return this.request({ ...options, method: "PATCH" });
  }

  delete(options) {
    return this.request({ ...options, method: "DELETE" });
  }
}

export default new AcquiringClient();
