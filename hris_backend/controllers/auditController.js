import pool from "../config/db.js";

export const getAuditLogs = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM audit_logs ORDER BY changed_at DESC LIMIT 100"
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAuditLog = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM audit_logs WHERE id = $1", [id]);
    res.json({ message: "Audit log deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
