import express from "express";
import initSqlJs from "sql.js";
import fs from "fs";
import path from "path";
import cors from "cors";

const DB_FILE = path.join(process.cwd(), "travel.db");
console.log("Using database file:", DB_FILE);
const SQL = await initSqlJs();
let db;
if (fs.existsSync(DB_FILE)) {
  db = new SQL.Database(fs.readFileSync(DB_FILE));
} 

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

app.get("/api/attractions", (req, res) => {
  const stmt = db.prepare("SELECT * FROM attractions ORDER BY id DESC");
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  res.json(rows);
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Missing credentials" });

  const userStmt = db.prepare("SELECT * FROM user WHERE email = $u");
  userStmt.bind({ $u: email });
  let user = null;
  if (userStmt.step()) user = userStmt.getAsObject();
  userStmt.free();

  if (user.password !== password) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  return res.json({
    user: { firstname: user.firstname, lastname: user.lastname, email: user.email },
  });
});

app.listen(3001, () => console.log("SQL.js server http://localhost:3001"));