import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import db from "./db.js";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));


app.get("/api/submissions", (req, res) => {
    const { status } = req.query;

    let query = "SELECT * FROM submissions";
    let params = [];

    if (status) {
        query += " WHERE status = ?";
        params.push(status);
    }

    db.all(query, params, (err, rows) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json(rows);
    });
});

app.post("/api/submissions", (req, res) => {
    const { title, description, speaker, category, date, location } = req.body;

    if (!title || !description || !speaker || !category) {
        return res.status(400).json({ error: "Required fields missing" });
    }

    const createdAt = new Date().toISOString();

    const sql = `
        INSERT INTO submissions 
        (title, description, speaker, category, date, location, status, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?)
    `;

    db.run(
        sql,
        [title, description, speaker, category, date || null, location || "", createdAt],
        function (err) {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: "Insert failed" });
            }

            res.status(201).json({
                id: this.lastID,
                title,
                description,
                speaker,
                category,
                date,
                location,
                status: "Pending",
                createdAt,
            });
        }
    );
});


app.patch("/api/submissions/:id", (req, res) => {
    const id = req.params.id;
    const { status } = req.body;

    if (!["Pending", "Approved", "Rejected"].includes(status)) {
        return res.status(400).json({
            error: "Status must be Pending, Approved, or Rejected",
        });
    }

    const decisionAt = new Date().toISOString();

    const sql = `
        UPDATE submissions
        SET status = ?, decisionAt = ?
        WHERE id = ?
    `;

    db.run(sql, [status, decisionAt, id], function (err) {
        if (err) {
            return res.status(500).json({ error: "Update failed" });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: "Submission not found" });
        }

        res.json({ id, status, decisionAt });
    });
});
app.listen(PORT, () => {
    console.log(`✔ Server running at http://localhost:${PORT}`);
});