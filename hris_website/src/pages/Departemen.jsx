import React, { useEffect, useState } from "react";
import Modal from "../components/Modal";
import Table from "../components/Table";
import { Button } from "../components/Button";

function Departemen() {
  const [departemen, setDepartemen] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDepartemen, setSelectedDepartemen] = useState(null);

  const [namaDepartemen, setNamaDepartemen] = useState("");
  const [jenisDepartemen, setJenisDepartemen] = useState("");
  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    if (storedRole) setUserRole(storedRole);
  }, []);
  // 🔹 Filter
  const [filterJenis, setFilterJenis] = useState("all");

  // 🔹 Ambil data
  const fetchDepartemen = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/departemen", {
        headers: { 
          Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setDepartemen(data);
    } catch (err) {
      console.error("Error fetching departemen:", err);
    }
  };

  useEffect(() => {
    fetchDepartemen();
  }, []);

  // 🔹 Tambah Departemen
  const handleAdd = () => {
    setSelectedDepartemen(null);
    setNamaDepartemen("");
    setJenisDepartemen("");
    setIsModalOpen(true);
  };

  // 🔹 Edit Departemen
  const handleEdit = (departemen) => {
    setSelectedDepartemen(departemen);
    setNamaDepartemen(departemen.nama_departemen);
    setJenisDepartemen(departemen.jenis_departemen);
    setIsModalOpen(true);
  };

  // 🔹 Delete Departemen
  const handleDelete = async (departemen) => {
    if (!window.confirm(`Yakin ingin menghapus "${departemen.nama_departemen}"?`)) return;
    try {
      const token = localStorage.getItem("token");
      await fetch(`http://localhost:5000/api/departemen/${departemen.id}`, {
        method: "DELETE",
        headers: { 
          Authorization: `Bearer ${token}` },
      });
      await fetchDepartemen();
    } catch (err) {
      console.error("Error deleting departemen:", err);
    }
  };

  // 🔹 Submit Form (Tambah / Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (selectedDepartemen) {
        const token = localStorage.getItem("token");
        // Update
        await fetch(`http://localhost:5000/api/departemen/${selectedDepartemen.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", 
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            nama_departemen: namaDepartemen,
            jenis_departemen: jenisDepartemen,
          }),
        });
      } else {
        const token = localStorage.getItem("token");
        // Create
        await fetch("http://localhost:5000/api/departemen", {
          method: "POST",
          headers: { "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
           },
          body: JSON.stringify({
            nama_departemen: namaDepartemen,
            jenis_departemen: jenisDepartemen,
          }),
        });
      }

      fetchDepartemen();
      setIsModalOpen(false);
      setNamaDepartemen("");
      setJenisDepartemen("");
      setSelectedDepartemen(null);
    } catch (err) {
      console.error("Error saving departemen:", err);
    }
  };

  // 🔹 Kolom tabel
  const columns = [
    { key: "id", label: "ID" },
    { key: "nama_departemen", label: "Nama Departemen" },
    { key: "jenis_departemen", label: "Jenis Departemen" },
  ];

  const isHRD = userRole === "HRD";

  // 🔹 Data yang difilter
  const filteredData =
    filterJenis === "all"
      ? departemen
      : departemen.filter((d) => d.jenis_departemen === filterJenis);

  return (
    <div className="p-4">

      <div className="flex items-center gap-2 mb-4">
        {isHRD && (
          <div className="flex items-center gap-2 mb-4">
            <Button
              onClick={handleAdd}
              className="px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600"
            >
              + Tambah Departemen
            </Button>
          </div>
        )}
        

        {/* 🔹 Dropdown Filter */}
        <select
          value={filterJenis}
          onChange={(e) => setFilterJenis(e.target.value)}
          className="px-4 py-2 border border-gray-400 rounded-lg bg-gray-50 shadow-sm 
                    focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400
                    hover:bg-gray-100 transition-all duration-200"
        >
          <option value="all">Semua</option>
          <option value="Medis">Medis</option>
          <option value="Non-Medis">Non Medis</option>
        </select>
      </div>

      <Table
        columns={columns}
        data={filteredData}
        onEdit={isHRD ? handleEdit : null}
        onDelete={isHRD ? handleDelete : null}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedDepartemen ? "Edit Departemen" : "Tambah Departemen"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Nama Departemen</label>
            <input
              type="text"
              value={namaDepartemen}
              onChange={(e) => setNamaDepartemen(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Jenis Departemen</label>
            <select
              value={jenisDepartemen} // ✅ pakai state untuk form
              onChange={(e) => setJenisDepartemen(e.target.value)} // ✅ update state form
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">-- Pilih Jenis --</option>
              <option value="Medis">Medis</option>
              <option value="Non-Medis">Non Medis</option>
            </select>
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
    </div>
  );
}

export default Departemen;
