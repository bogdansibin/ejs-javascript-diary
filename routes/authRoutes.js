import express from "express";
import passport from "passport";
import { registerUser } from "../controllers/authController.js";
import { registerValidation } from "../middleware/authValidator.js";
import { validationResult } from "express-validator";

const router = express.Router();

// Login form
router.get("/login", (req, res) => {
  res.render("login.ejs");
});

// Register form
router.get("/register", (req, res) => {
    res.render("register.ejs", {
        errors: [],
        old: {},
        errorMessage: null,
      });
});

// Register handler
router.post(
    "/register",
    registerValidation,
    async (req, res) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            console.log(errors.array());
            return res.status(400).render("register.ejs", {
                errors: errors.array(),
                old: req.body,
                errorMessage: "Please fix the highlighted errors and try again.",
            });
        }
        return registerUser(req, res);
    }
);


// Login handler using Passport
router.post(
  "/login",
  passport.authenticate("local", {
    successRedirect: "/diary",
    failureRedirect: "/login",
  })
);

// Logout
router.get("/logout", (req, res, next) => {
  req.logout(function (err) {
    if (err) return next(err);
    res.redirect("/");
  });
});

router.get("/auth/google", passport.authorize("google", {
    scope: ["profile", "email"],
  }));
  
  // Google callback - after Google login
  router.get("/auth/google/diary",
    passport.authenticate("google", {
      successRedirect: "/diary",
      failureRedirect: "/login",
    })
  );

export default router;
