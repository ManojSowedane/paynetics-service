import jwt from "jsonwebtoken";

import config from "../../src/config/config.js";
import AppError from "../shared/errors/app.error.js";

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError(
        "Authentication token is required",
        401,
        "TOKEN_REQUIRED",
      );
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, config.INTERNAL_JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: config.INTERNAL_JWT_ISSUER,
      audience: config.INTERNAL_JWT_AUDIENCE,
    });

    // Attach authenticated service information
    req.auth = {
      serviceId: decoded.sub,
      permissions: decoded.permissions || [],
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    if (
      error instanceof jwt.TokenExpiredError ||
      error instanceof jwt.JsonWebTokenError
    ) {
      return next(
        new AppError(
          "Invalid or expired authentication token",
          401,
          "INVALID_TOKEN",
        ),
      );
    }

    next(error);
  }
};

export default authMiddleware;
