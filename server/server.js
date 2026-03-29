const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();

// Middleware
app.use(express.json()); //req.body
app.use(cors());

// ROUTES //

// auth routes
app.use("/auth", require("./routes/auth"));

// dashboard route (example protected route)
const authorization = require("./middleware/authorization");
const pool = require("./db");

app.get("/dashboard", authorization, async (req, res) => {
    try {
        const user = await pool.query(
            "SELECT user_name, user_email FROM users WHERE id = $1",
            [req.user.id]
        );
        res.json(user.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Server error" });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
