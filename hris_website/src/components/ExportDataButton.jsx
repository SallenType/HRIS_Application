// src/components/ExportDatabaseButton.jsx
import React from "react";
import axios from "axios";

export default function ExportDatabaseButton() {
  const handleExport = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/export-db", {
        responseType: "blob", // penting agar bisa download file
      });

      // Buat URL untuk download file
      const blob = new Blob([response.data], { type: "application/sql" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "hris_backup.sql";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Gagal export database:", error);
      alert("Gagal export database!");
    }
  };

  return (
    <button
      onClick={handleExport}
      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-300"
    >
      💾 Export Database (.sql)
    </button>
  );
}
