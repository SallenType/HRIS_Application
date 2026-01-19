import pool from "../config/db.js";

function normalizeValue(value) {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" && value.match(/^\d{4}-\d{2}-\d{2}T/)) {
    return new Date(value).toISOString();
  }
  if (!isNaN(value) && value !== "") return Number(value);
  if (typeof value === "string") return value.trim();
  return value;
}

export async function logAudit({ tableName, action, recordId, oldData, newData, changedBy }) {
  try {
    let filteredOldData = {};
    let filteredNewData = {};

    if (action === "UPDATE" && oldData && newData) {
      // Hanya simpan field yang berubah
      Object.keys(newData).forEach((key) => {
        const oldVal = normalizeValue(oldData[key]);
        const newVal = normalizeValue(newData[key]);
        if (oldVal !== newVal) {
          filteredOldData[key] = oldVal;
          filteredNewData[key] = newVal;
        }
      });

      // Jika tidak ada perubahan nyata, tidak perlu log
      if (Object.keys(filteredNewData).length === 0) {
        console.log(`ℹ️ Tidak ada perubahan nyata pada ${tableName} (${recordId})`);
        return;
      }

    } else if (action === "INSERT" && newData) {
      // Simpan seluruh data baru saat INSERT
      filteredNewData = { ...newData };

    } else if (action === "DELETE" && oldData) {
      // Simpan seluruh data lama saat DELETE
      filteredOldData = { ...oldData };
    }

    await pool.query(
      `
      INSERT INTO audit_logs (table_name, action, record_id, old_data, new_data, changed_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [
        tableName,
        action,
        recordId?.toString(),
        Object.keys(filteredOldData).length > 0 ? JSON.stringify(filteredOldData) : null,
        Object.keys(filteredNewData).length > 0 ? JSON.stringify(filteredNewData) : null,
        changedBy,
      ]
    );

    console.log(`🧾 Audit log tersimpan untuk ${tableName} (${action})`);
  } catch (err) {
    console.error("❌ Gagal menyimpan audit log:", err);
  }
}
