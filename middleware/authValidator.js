import { body } from "express-validator";
export const registerValidation = [
    body("username")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email address"),

    body("password")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters long")
        .matches(/[!@#$%^&*(),.?":{}|<>]/)
        .withMessage("Password must contain at least one symbol"),
];