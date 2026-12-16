import sqlite3 from "sqlite3";

sqlite3.verbose();

const db = new sqlite3.Database("./mydatabase.db", (err) => {
    if (err) {
        console.error(" Database connection error:", err.message);
    } else {
        console.log("Connected to the SQLite database.");
    }
});

// Example table creation (optional – remove if not needed)
db.run(`
    CREATE TABLE IF NOT EXISTS submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        speaker TEXT NOT NULL,
        category TEXT NOT NULL,
        date TEXT,
        location TEXT,
        status TEXT DEFAULT 'Pending',
        createdAt TEXT,
        decisionAt TEXT
    );
`);

export default db;

