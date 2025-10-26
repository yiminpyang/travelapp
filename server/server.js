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

app.listen(3001, () => console.log("SQL.js server http://localhost:3001"));