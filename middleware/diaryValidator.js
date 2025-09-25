import { body } from "express-validator";

export const diaryEntryValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required"),

  body("entry")
    .trim()
    .isLength({ min: 10 })
    .withMessage("Diary entry must be at least 10 characters"),

  body("rating")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be between 1 and 5"),
];