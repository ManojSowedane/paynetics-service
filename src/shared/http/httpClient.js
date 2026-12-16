import unirest from "unirest";
import logger from "#logger";

class HttpClientError extends Error {
  constructor(message, { statusCode, data, requestId, cause } = {}) {
    super(message, { cause });

    this.name = "HttpClientError";
    this.statusCode = statusCode;
    this.data = data;
    this.requestId = requestId;
  }
}

class HttpClient {
  async request({
    method = "GET",
    baseURL,
    path,
    headers = {},
    params,
    body,
    timeoutMs = 30000,
    requestId,
  }) {
    if (!baseURL || !path) {
      throw new Error("baseURL and path are required");
    }

    const url = `${baseURL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;

    const serializedBody =
      body === undefined || body === null
        ? undefined
        : typeof body === "string"
          ? body
          : JSON.stringify(body);

    try {
      logger.info(`${method} request ${path}`);

      let req = unirest(method.toLowerCase(), url)
        .headers({
          Accept: "application/json",
          ...headers,
        })
        .timeout(timeoutMs);

      if (params && Object.keys(params).length > 0) {
        req = req.query(params);
      }

      if (serializedBody !== undefined) {
        req = req
          .headers({
            "Content-Type": "application/json",
          })
          .send(serializedBody);
      }

      const response = await req;

      const statusCode = response.status ?? response.statusCode;
      const responseHeaders = response.headers ?? {};

      const responseRequestId = responseHeaders["x-request-id"] ?? requestId;

      if (statusCode < 200 || statusCode >= 300) {
        logger.error(`${method} response [${statusCode}] ${path}`);

        throw new HttpClientError(
          `External API request failed with status ${statusCode}`,
          {
            statusCode,
            data: response.body,
            requestId: responseRequestId,
          },
        );
      }

      logger.info(`${method} response [${statusCode}] ${path}`);

      return {
        statusCode,
        data: response.body,
        headers: responseHeaders,
        requestId: responseRequestId,
      };
    } catch (error) {
      if (error instanceof HttpClientError) {
        throw error;
      }

      logger.error(`${method} request failed ${path}: ${error.message}`);

      throw new HttpClientError("External API communication failed", {
        requestId,
        cause: error,
      });
    }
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

export default new HttpClient();
