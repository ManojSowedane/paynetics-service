import crypto from "node:crypto";
import config from "../../config/config.js";

const generateIssuingHeaders = ({ operation, method = "GET", body = "" }) => {
  if (!config.PAYNETICS_API_KEY || !config.PAYNETICS_SIGNING_SECRET) {
    throw new Error("Paynetics Issuing credentials are missing");
  }

  if (!operation) {
    throw new Error("Paynetics operation is required for authentication");
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();

  const signingString = config.PAYNETICS_API_KEY + timestamp + operation + body;

  const hash = crypto
    .createHmac("sha256", config.PAYNETICS_SIGNING_SECRET)
    .update(signingString, "utf8")
    .digest("hex");

  return {
    "x-api-key": config.PAYNETICS_API_KEY,
    "x-timestamp": timestamp,
    "x-hash": hash,
  };
};

export { generateIssuingHeaders };

// const createIssuingSignature = ({
//   apiKey,
//   secret,
//   timestamp,
//   operation,
//   method = "GET",
//   body = "",
// }) => {
//   const normalizedMethod = method.toUpperCase();

//   let contentBody = "";

//   if (["POST", "PUT"].includes(normalizedMethod) && body) {
//     try {
//       contentBody = JSON.stringify(
//         typeof body === "string" ? JSON.parse(body) : body,
//       );
//     } catch {
//       throw new Error("Invalid JSON body supplied for Paynetics signing");
//     }
//   }

//   const signingString = apiKey + timestamp + operation + contentBody;

//   return crypto
//     .createHmac("sha256", secret)
//     .update(signingString, "utf8")
//     .digest("hex");
// };

// export { generateIssuingHeaders, createIssuingSignature };
