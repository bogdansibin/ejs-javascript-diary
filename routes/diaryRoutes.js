import express from "express";
import {
  getDiary,
  getDiaryEntry,
  renderNewEntry,
  postNewEntry,
  deleteDiaryEntry,
cancelNewEntry,
editEntry
} from "../controllers/diaryController.js";

import { ensureAuthenticated } from "../middleware/authMiddleware.js";
import {diaryEntryValidation } from "../middleware/diaryValidator.js";

const router = express.Router();

router.get("/diary", ensureAuthenticated, getDiary);

router.get("/diary-entry/:id", ensureAuthenticated, getDiaryEntry);

router.get("/post-entry", ensureAuthenticated, renderNewEntry);

router.post("/new-entry", ensureAuthenticated, diaryEntryValidation, postNewEntry);

router.post("/diary-entry/:id/delete", ensureAuthenticated, deleteDiaryEntry);

router.get("/cancel-entry", ensureAuthenticated, cancelNewEntry)

router.get("/diary-entry/:id/edit", ensureAuthenticated, editEntry);



export default router;
