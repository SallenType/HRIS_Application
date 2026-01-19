// routes/export.js
import express from "express";
import { exec } from "child_process";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

router.get("/", (req, res) => {
  // Perintah pg_dump tanpa menyimpan file ke disk
  const cmd = `pg_dump -h ${process.env.DB_HOST} -U ${process.env.DB_USER} -d ${process.env.DB_NAME}`;

  // Jalankan perintah dan kirim output langsung ke response
  const child = exec(cmd, { env: { ...process.env, PGPASSWORD: process.env.DB_PASS } });

  // Set header agar browser langsung download
  res.setHeader("Content-Disposition", "attachment; filename=hris_backup.sql");
  res.setHeader("Content-Type", "application/sql");

  child.stdout.pipe(res); // langsung kirim hasil dump ke response

  child.stderr.on("data", (data) => {
    console.error("pg_dump error:", data.toString());
  });

  child.on("error", (err) => {
    console.error("Error executing pg_dump:", err);
    res.status(500).json({ message: "Gagal mengekspor database" });
  });
});

export default router;
