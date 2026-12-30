const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const DB_DIR = path.join(__dirname, '..', 'database');
const DB_FILE = path.join(DB_DIR, 'taskflow.db');
const SCHEMA_FILE = path.join(DB_DIR, 'schema.sql');

let db = null;

function persist() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_FILE, Buffer.from(data));
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows[0] || null;
}

function run(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  stmt.step();
  stmt.free();
  const lastIdRow = queryOne('SELECT last_insert_rowid() AS id');
  const changesRow = queryOne('SELECT changes() AS changes');
  persist();
  return {
    lastInsertRowid: lastIdRow ? Number(lastIdRow.id) : 0,
    changes: changesRow ? Number(changesRow.changes) : 0,
  };
}

async function initDatabase(options = {}) {
  const SQL = await initSqlJs();
  const inMemory = Boolean(options.inMemory);

  if (!inMemory && fs.existsSync(DB_FILE)) {
    const fileBuffer = fs.readFileSync(DB_FILE);
    db = new SQL.Database(fileBuffer);
    db.run('PRAGMA foreign_keys = ON;');
  } else {
    db = new SQL.Database();
    const schema = fs.readFileSync(SCHEMA_FILE, 'utf8');
    db.run(schema);
    if (!inMemory) persist();
  }
  return db;
}

module.exports = {
  initDatabase,
  queryAll,
  queryOne,
  run,
  persist,
};
