import httpClient from "../../shared/http/httpClient.js";
import config from "../../config/config.js";
import { generateIssuingHeaders } from "./auth.js";

class IssuingClient {
  async request({ method = "GET", path, operation, body, params, requestId }) {
    // Serialize the request body once.
    const serializedBody =
      body === undefined || body === null
        ? undefined
        : typeof body === "string"
          ? body
          : JSON.stringify(body);

    // Generate Issuing-specific authentication headers.
    const authHeaders = generateIssuingHeaders({
      operation,
      method,
      body: serializedBody ?? "",
    });

    // Send request through the shared HTTP client.
    const response = await httpClient.request({
      method,
      baseURL: config.PAYNETICS_BASE_URL,
      path,
      headers: authHeaders,
      params,
      body: serializedBody,
      timeoutMs: config.PAYNETICS_BASE_URL,
      requestId,
    });

    return response;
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

export default new IssuingClient();
