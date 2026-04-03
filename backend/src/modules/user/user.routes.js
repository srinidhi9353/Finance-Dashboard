import { Router } from "express";
import {
  registerUser,
  loginUser,
  createUser,
  getAllUsers,
  toggleUserStatus,
  getCurrentUser,
} from "./user.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/policy.middleware.js";
import { userPolicy } from "./user.policy.js";
import { validate } from "../../middleware/validate.middleware.js";
import {
  registerSchema,
  loginSchema,
  createUserByAdminSchema,
  userIdParamSchema,
} from "../../validation/schemas.js";

const router = Router();

router.route("/register").post(validate(registerSchema), registerUser);
router.route("/login").post(validate(loginSchema), loginUser);

router.use(verifyJWT);

router.route("/me").get(getCurrentUser);

router
  .route("/")
  .get(authorize(userPolicy.canManageUsers), getAllUsers)
  .post(
    authorize(userPolicy.canManageUsers),
    validate(createUserByAdminSchema),
    createUser
  );

router
  .route("/toggle-status/:userId")
  .patch(
    validate(userIdParamSchema, "params"),
    authorize(userPolicy.canToggleStatus),
    toggleUserStatus
  );

export default router;
