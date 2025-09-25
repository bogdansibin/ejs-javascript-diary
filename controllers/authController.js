import bcrypt from "bcrypt";
import db from "../config/db.js";


const saltRounds = 10;

export const registerUser = async (req, res) => {
  const email = req.body.username;
  const password = req.body.password;

  try {
    const checkResult = await db.query("SELECT * FROM users WHERE email = $1", [email]);

    if (checkResult.rows.length > 0) {
      return res.send("Email already exists. Try logging in.");
    }

    bcrypt.hash(password, saltRounds, async (err, hash) => {
      if (err) {
        console.log("Error hashing password:", err);
        return res.status(500).send("Internal server error");
      }

      const result = await db.query(
        "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING *",
        [email, hash]
      );

      const user = result.rows[0];

      req.login(user, (err) => {
        if (err) return res.status(500).send("Login failed");
        res.redirect("/diary");
      });
    });
  } catch (err) {
    console.log(err);
    res.status(500).send("Registration failed.");
  }
};
