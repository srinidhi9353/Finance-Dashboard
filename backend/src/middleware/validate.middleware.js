import { ApiError } from "../utils/ApiError.js";

/**
 * @param {import("joi").ObjectSchema} schema
 * @param {"body"|"query"|"params"} source
 */
function stripEmptyStrings(obj) {
  if (!obj || typeof obj !== "object") return obj;
  const out = { ...obj };
  for (const key of Object.keys(out)) {
    if (out[key] === "") delete out[key];
  }
  return out;
}

/**
 * Express 5 (and some setups) expose `req.query` / `req.params` as getters — do not assign to them.
 * Validated values go on `req.validatedQuery`, `req.validatedParams`, or `req.body` (body is still mutable).
 */
export const validate = (schema, source = "body") => {
  return (req, res, next) => {
    let raw;
    if (source === "query") {
      raw = stripEmptyStrings({ ...req.query });
    } else if (source === "params") {
      raw = { ...req.params };
    } else {
      raw = req.body;
    }

    const { error, value } = schema.validate(raw, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const errors = error.details.map((d) => d.message.replace(/"/g, ""));
      return next(new ApiError(400, "Validation failed", errors));
    }

    if (source === "query") {
      req.validatedQuery = value;
    } else if (source === "params") {
      req.validatedParams = value;
    } else {
      req.body = value;
    }
    return next();
  };
};
