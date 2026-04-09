const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// 🔥 IMPORTANT: Use your VPS MySQL
const db = mysql.createConnection({
  host: "31.58.143.88",
  user: "root",
  password: "",
  database: "launcher"
});

db.connect(err => {
  if (err) console.log(err);
  else console.log("✅ MySQL Connected");
});

// TEST
app.get("/", (req, res) => {
  res.send("API WORKING 🚀");
});

// REGISTER
app.post("/register", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.json({ status: "error", message: "Missing data" });
  }

  const hashed = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (email, password, verified) VALUES (?, ?, 1)",
    [email, hashed],
    (err) => {
      if (err) {
        return res.json({ status: "error", message: "Email exists" });
      }

      res.json({ status: "success", message: "Register success" });
    }
  );
});

// LOGIN
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM users WHERE email=?", [email], async (err, result) => {
    if (result.length === 0) {
      return res.json({ status: "error", message: "No account" });
    }

    const match = await bcrypt.compare(password, result[0].password);

    if (!match) {
      return res.json({ status: "error", message: "Wrong password" });
    }

    res.json({ status: "success", message: "Login success" });
  });
});

// 🔥 IMPORTANT FOR RENDER
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running...");
});