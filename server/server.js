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

function persistDb() {
  const dataBuff = db.export();
  fs.writeFileSync(DB_FILE, Buffer.from(dataBuff));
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
    user: { id: user.id, firstname: user.firstname, lastname: user.lastname, email: user.email },
  });
});

app.post("/api/signup", (req, res) => {
  const { email, firstname, lastname, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ error: "Missing fields" });

  // Ensure table has needed columns (simple safeguard)
  // Table assumed: user (email TEXT UNIQUE, password TEXT, firstname TEXT, lastname TEXT)
  const checkStmt = db.prepare("SELECT * FROM user WHERE email = $e");
  checkStmt.bind({ $e: email });
  let existing = null;
  if (checkStmt.step()) existing = checkStmt.getAsObject();
  checkStmt.free();
  if (existing) return res.status(409).json({ error: "Email already registered" });

  const id = Date.now().toString(); 
  const insert = db.prepare(
    "INSERT INTO user (id,email,password,firstname,lastname) VALUES ($id,$e,$p,$f,$l)"
  );
  insert.run({
    $id: id,
    $e: email,
    $p: password,
    $f: firstname,
    $l: lastname,
  });
  insert.free();

  persistDb();

  return res.json({
    user: { id, email, firstname: firstname },
  });
});

// LIST schedules for user
app.get("/api/schedules", (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({ error: "Missing userId" });
  const stmt = db.prepare("SELECT id, notes, planned_date, created_at FROM schedule WHERE userId = $u ORDER BY created_at DESC");
  stmt.bind({ $u: userId });
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return res.json(rows);
});

// CREATE schedule
app.post("/api/schedule", (req, res) => {
  const { userId, notes, planned_date } = req.body || {};
  if (!userId) return res.status(400).json({ error: "Missing userId" });
  const id = Date.now().toString();
  const stmt = db.prepare("INSERT INTO schedule (id,userId,notes,planned_date) VALUES ($id,$u,$n,$d)");
  stmt.run({ $id: id, $u: userId, $n: notes || "", $d: planned_date || null });
  stmt.free();
  persistDb();
  return res.json({ id, userId, notes: notes || "", planned_date });
});

// UPDATE schedule
app.put("/api/schedule/:id", (req, res) => {
  const { id } = req.params;
  const { userId, notes, planned_date } = req.body || {};
  if (!userId) return res.status(400).json({ error: "Missing userId" });

  const stmt = db.prepare("UPDATE schedule SET notes = $n, planned_date = $d WHERE id = $id and userId = $u");
  stmt.run({ $n: notes || "", $d: planned_date || null, $id: id, $u: userId });
  stmt.free();
  persistDb();
  return res.json({ ok: true });
});

// Delete schedule
app.delete("/api/schedule/:id", (req, res) => {
  const { id } = req.params;
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({ error: "Missing userId" });

  const del = db.prepare("DELETE FROM schedule WHERE id = $id and userId = $u");
  del.run({ $id: id, $u: userId });
  del.free();
  persistDb();
  return res.json({ ok: true });
});

// Schedule detail with attractions
app.get("/api/schedule/:id", (req, res) => {
  const { id } = req.params;
  const schStmt = db.prepare("SELECT * FROM schedule WHERE id = $id");
  schStmt.bind({ $id: id });
  if (!schStmt.step()) {
    schStmt.free();
    return res.status(404).json({ error: "Not found" });
  }
  const schedule = schStmt.getAsObject();
  schStmt.free();

  const attrStmt = db.prepare(`
    SELECT a.id, a.name, a.description, sa.notes, sa.planned_date
    FROM scheduled_attractions sa
    JOIN attractions a ON a.id = sa.attractionId
    WHERE sa.scheduleId = $sid
    ORDER BY a.name ASC
  `);
  attrStmt.bind({ $sid: id });
  const attractions = [];
  while (attrStmt.step()) attractions.push(attrStmt.getAsObject());
  attrStmt.free();

  return res.json({ schedule, attractions });
});

// Add attraction to schedule
app.post("/api/schedule/:id/attractions", (req, res) => {
  const { id } = req.params;
  const { attractionId, notes, planned_date } = req.body || {};
  if (!attractionId) return res.status(400).json({ error: "Missing attractionId" });
  // verify schedule
  const check = db.prepare("SELECT id FROM schedule WHERE id = $id");
  check.bind({ $id: id });
  if (!check.step()) {
    check.free();
    return res.status(404).json({ error: "Schedule not found" });
  }
  check.free();
  const ins = db.prepare("INSERT OR REPLACE INTO scheduled_attractions (scheduleId, attractionId, notes, planned_date) VALUES ($s,$a,$n,$d)");
  ins.run({ $s: id, $a: attractionId, $n: notes || "", $d: planned_date || null });
  ins.free();
  persistDb();
  return res.json({ scheduleId: id, attractionId, notes: notes || "", planned_date });
});

// Remove attraction from schedule
app.delete("/api/schedule/:id/attractions/:attractionId", (req, res) => {
  const { id, attractionId } = req.params;
  const del = db.prepare("DELETE FROM scheduled_attractions WHERE scheduleId = $s AND attractionId = $a");
  del.run({ $s: id, $a: attractionId });
  del.free();
  persistDb();
  return res.json({ ok: true });
});

app.listen(3001, () => console.log("SQL.js server http://localhost:3001"));