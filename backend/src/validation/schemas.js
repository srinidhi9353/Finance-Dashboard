import Joi from "joi";

const objectId = Joi.string().hex().length(24);

export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const createUserByAdminSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  role: Joi.string().valid("admin", "analyst", "viewer").required(),
});

export const recordIdParamSchema = Joi.object({
  recordId: objectId.required(),
});

export const userIdParamSchema = Joi.object({
  userId: objectId.required(),
});

export const createRecordSchema = Joi.object({
  amount: Joi.number().positive().required(),
  type: Joi.string().valid("income", "expense").required(),
  category: Joi.string().trim().min(1).max(64).required(),
  date: Joi.date().optional(),
  note: Joi.string().trim().max(500).allow("").optional(),
});

export const updateRecordSchema = Joi.object({
  amount: Joi.number().positive().optional(),
  type: Joi.string().valid("income", "expense").optional(),
  category: Joi.string().trim().min(1).max(64).optional(),
  date: Joi.date().optional(),
  note: Joi.string().trim().max(500).allow("").optional(),
})
  .min(1)
  .messages({
    "object.min": "At least one field is required to update",
  });

const reasonableDate = (label) =>
  Joi.date()
    .optional()
    .min(new Date("1900-01-01"))
    .max(new Date("2100-12-31"))
    .messages({
      "date.min": `${label} must be year 1900 or later`,
      "date.max": `${label} must be year 2100 or earlier`,
    });

export const listRecordsQuerySchema = Joi.object({
  type: Joi.string().valid("income", "expense").optional(),
  category: Joi.string().trim().max(64).optional(),
  startDate: reasonableDate("startDate"),
  endDate: reasonableDate("endDate"),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});
