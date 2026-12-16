
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import fs from "fs";

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DATA_FILE = "./submissions.json";


let submissions = [];
if (fs.existsSync(DATA_FILE)) {
   submissions = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}


app.post("/api/submissions", (req, res) => {
   const { title, description, speaker, category, date, location } = req.body;

   if (!title || !description || !speaker || !category) {
      return res
         .status(400)
         .json({ error: "Missing required fields" });
   }

   const newSubmission = {
      id: Date.now(),
      title,
      description,
      speaker,
      category,
      date: date || null,
      location: location || "",
      status: "Pending",
   };

   submissions.push(newSubmission);
   fs.writeFileSync(DATA_FILE, JSON.stringify(submissions, null, 2));

   res.status(201).json(newSubmission);
});


app.get("/api/submissions", (req, res) => {
   res.json(submissions);
});


app.put("/api/submissions/:id/approve", (req, res) => {
   const id = Number(req.params.id);
   const sub = submissions.find((s) => s.id === id);
   if (!sub) return res.status(404).json({ error: "Not found" });

   sub.status = req.body.status === "Rejected" ? "Rejected" : "Approved";
   fs.writeFileSync(DATA_FILE, JSON.stringify(submissions, null, 2));
   res.json({ message: "Status updated", item: sub });
});

const PORT = 3000;
app.listen(PORT, () =>
   console.log(`Server running on http://localhost:${PORT}`)
);

