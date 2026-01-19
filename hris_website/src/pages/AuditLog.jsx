import React, { useEffect, useState } from "react";
import Table from "../components/Table";
import { Button } from "../components/Button";

function AuditLog() {
  const [auditlog, setAuditlog] = useState([]);
  const [userRole, setUserRole] = useState("");
  const [selectedData, setSelectedData] = useState(null);
  const [modalType, setModalType] = useState(""); // "old" atau "new"

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    if (storedRole) setUserRole(storedRole);
  }, []);

  // 🔹 Ambil data audit log
  const fetchAuditLog = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/audit", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      const formatted = data.map((item) => ({
        ...item,
        old_data:
          typeof item.old_data === "object"
            ? JSON.stringify(item.old_data, null, 2)
            : item.old_data,
        new_data:
          typeof item.new_data === "object"
            ? JSON.stringify(item.new_data, null, 2)
            : item.new_data,
      }));

      setAuditlog(formatted);
    } catch (err) {
      console.error("Error fetching audit logs:", err);
    }
  };

  useEffect(() => {
    fetchAuditLog();
  }, []);

  // 🔹 Hapus log (khusus Admin/HRD)
  const handleDelete = async (log) => {
    if (!window.confirm(`Yakin ingin menghapus log ID: ${log.id}?`)) return;
    try {
      const token = localStorage.getItem("token");
      await fetch(`http://localhost:5000/api/audit/${log.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchAuditLog();
    } catch (err) {
      console.error("Error deleting log:", err);
    }
  };

  // 🔹 Modal untuk lihat detail JSON
  const openModal = (data, type) => {
    setSelectedData(data);
    setModalType(type);
  };

  const closeModal = () => {
    setSelectedData(null);
    setModalType("");
  };

  const isAdmin = ["Admin", "HRD"].includes(userRole);

  // 🔹 Kolom untuk Table
  const columns = [
    { key: "id", label: "ID" },
    { key: "changed_by", label: "changed_by" },
    { key: "table_name", label: "Tabel" },
    { key: "action", label: "Aksi" },
    {
      key: "old_data",
      label: "Data Lama",
      render: (row) => (
        <Button
          onClick={() => openModal(row.old_data, "old")}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs px-3 py-1 rounded"
        >
          Lihat
        </Button>
      ),
    },
    {
      key: "new_data",
      label: "Data Baru",
      render: (row) => (
        <Button
          onClick={() => openModal(row.new_data, "new")}
          className="bg-blue-200 hover:bg-blue-300 text-blue-700 text-xs px-3 py-1 rounded"
        >
          Lihat
        </Button>
      ),
    },
    {
      key: "changed_at",
      label: "Waktu",
      render: (row) =>
        new Date(row.changed_at).toLocaleString("id-ID", {
          dateStyle: "short",
          timeStyle: "short",
        }),
    },
  ];

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Audit Log</h2>

      <Table
        columns={columns}
        data={auditlog}
        onDelete={isAdmin ? handleDelete : null}
        // search sudah otomatis di Table.jsx
        title="Kelola data dengan mudah dan cepat"
      />

      {!isAdmin && (
        <p className="text-gray-500 text-sm mt-4">
          *Hanya Admin atau HRD yang dapat menghapus log audit.
        </p>
      )}

      {/* Modal tampilkan JSON detail */}
      {selectedData && (
        <div className="fixed inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-11/12 md:w-2/3 lg:w-1/2 p-6 max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-3">
              {modalType === "old" ? "Data Lama" : "Data Baru"}
            </h3>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-x-auto whitespace-pre-wrap">
              {selectedData}
            </pre>
            <div className="text-right mt-4">
              <Button
                onClick={closeModal}
                className="bg-red-500 hover:bg-red-600 text-white text-sm px-4 py-2 rounded-md"
              >
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AuditLog;
