import { Router } from "express";
import {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord,
} from "./record.controller.js";
import { verifyJWT } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/policy.middleware.js";
import { recordPolicy } from "./record.policy.js";
import { validate } from "../../middleware/validate.middleware.js";
import {
  createRecordSchema,
  updateRecordSchema,
  listRecordsQuerySchema,
  recordIdParamSchema,
} from "../../validation/schemas.js";
import { Record } from "./record.model.js";

const router = Router();

const loadRecord = async (req) => Record.findById(req.params.recordId);

router.use(verifyJWT);

router
  .route("/")
  .get(
    authorize(recordPolicy.canView),
    validate(listRecordsQuerySchema, "query"),
    getRecords
  )
  .post(
    authorize(recordPolicy.canCreate),
    validate(createRecordSchema),
    createRecord
  );

router
  .route("/:recordId")
  .patch(
    validate(recordIdParamSchema, "params"),
    authorize(recordPolicy.canUpdate, loadRecord),
    validate(updateRecordSchema),
    updateRecord
  )
  .delete(
    validate(recordIdParamSchema, "params"),
    authorize(recordPolicy.canDelete, loadRecord),
    deleteRecord
  );

export default router;
