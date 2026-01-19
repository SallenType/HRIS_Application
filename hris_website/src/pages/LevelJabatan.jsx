import React, { useEffect, useState } from "react";
import Table from "../components/Table";
import Modal from "../components/Modal";
import { Button } from "../components/Button";

function LevelJabatan() {
  const [levels, setLevels] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [namaLevel, setNamaLevel] = useState("");
  const [userRole, setUserRole] = useState(""); // 🔹 Tambah state untuk role user

  // 🔹 Ambil data role dari token (misal disimpan di localStorage)
  useEffect(() => {
    const storedRole = localStorage.getItem("role"); // backend kamu kirim saat login
    if (storedRole) setUserRole(storedRole);
  }, []);

  // 🔹 Ambil data level jabatan
  const fetchLevels = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/level", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setLevels(data);
    } catch (err) {
      console.error("Error fetching level:", err);
    }
  };

  useEffect(() => {
    fetchLevels();
  }, []);

  // 🔹 Tambah Level
  const handleAdd = () => {
    setSelectedLevel(null);
    setNamaLevel("");
    setIsModalOpen(true);
  };

  // 🔹 Edit Level
  const handleEdit = (level) => {
    setSelectedLevel(level);
    setNamaLevel(level.nama_level);
    setIsModalOpen(true);
  };

  // 🔹 Delete Level
  const handleDelete = async (level) => {
    if (!window.confirm(`Yakin ingin menghapus "${level.nama_level}"?`)) return;
    try {
      const token = localStorage.getItem("token");
      await fetch(`http://localhost:5000/api/level/${level.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchLevels();
    } catch (err) {
      console.error("Error deleting level:", err);
    }
  };

  // 🔹 Submit Form (Tambah / Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    
    try {
      if (selectedLevel) {
        await fetch(`http://localhost:5000/api/level/${selectedLevel.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ nama_level: namaLevel }),
        });
      } else {
        await fetch("http://localhost:5000/api/level", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ nama_level: namaLevel }),
        });
      }

      fetchLevels();
      setIsModalOpen(false);
      setNamaLevel("");
      setSelectedLevel(null);
    } catch (err) {
      console.error("Error saving level:", err);
    }
  };

  const columns = [
    { key: "id", label: "ID" },
    { key: "nama_level", label: "Nama Level" },
  ];

  // 🔹 Supervisor cuma bisa lihat tabel
  const isHRD = userRole === "HRD";

  return (
    <div className="p-4">
      {isHRD && (
        <div className="flex items-center gap-2 mb-4">
          <Button
            onClick={handleAdd}
            className="px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600"
          >
            + Tambah Level
          </Button>
        </div>
      )}

      <Table
        columns={columns}
        data={levels}
        onEdit={isHRD ? handleEdit : null} // kalau supervisor, tidak aktif
        onDelete={isHRD ? handleDelete : null}
      />

      {isHRD && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={selectedLevel ? "Edit Level" : "Tambah Level"}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Nama Level</label>
              <input
                type="text"
                value={namaLevel}
                onChange={(e) => setNamaLevel(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Simpan
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default LevelJabatan;
