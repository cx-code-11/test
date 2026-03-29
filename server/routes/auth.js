const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const pool = require("../db");
const jwt = require("jsonwebtoken");
require("dotenv").config();

// Register Route
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // 1. check if user exists
    const user = await pool.query("SELECT * FROM users WHERE user_email = $1", [
      email
    ]);

    if (user.rows.length > 0) {
      return res.status(401).json({ error: "User already exists!" });
    }

    // 2. Bcrypt the user password
    const salt = await bcrypt.genSalt(10);
    const bcryptPassword = await bcrypt.hash(password, salt);

    // 3. enter the new user inside our database
    let newUser = await pool.query(
      "INSERT INTO users (user_name, user_email, user_password) VALUES ($1, $2, $3) RETURNING *",
      [name, email, bcryptPassword]
    );

    // 4. generating our jwt token
    const payload = {
      user: {
        id: newUser.rows[0].id
      }
    };

    const jwtToken = jwt.sign(payload, process.env.jwtSecret, { expiresIn: "10h" });
    
    res.json({ jwtToken });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// Login Route
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. check if user doesn't exist
    const user = await pool.query("SELECT * FROM users WHERE user_email = $1", [
      email
    ]);

    if (user.rows.length === 0) {
      return res.status(401).json({ error: "Invalid Credential" });
    }

    // 2. check if incoming password is the same as the database password
    const validPassword = await bcrypt.compare(
      password,
      user.rows[0].user_password
    );

    if (!validPassword) {
      return res.status(401).json({ error: "Invalid Credential" });
    }

    // 3. give them the jwt token
    const payload = {
      user: {
        id: user.rows[0].id
      }
    };

    const jwtToken = jwt.sign(payload, process.env.jwtSecret, { expiresIn: "10h" });
    
    res.json({ jwtToken });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// Verify route
const authorization = require("../middleware/authorization");
router.post("/verify", authorization, async (req, res) => {
  try {
    res.json(true);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
