import React, { useEffect, useState } from "react";
import Table from "../components/Table";
import Select from "react-select";
import Modal from "../components/Modal";
import { Button } from "../components/Button";

function Jabatan() {
  const [jabatan, setJabatan] = useState([]);
  const [departemen, setDepartemen] = useState([]);
  const [level, setLevel] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJabatan, setSelectedJabatan] = useState(null);


  const [selectedLevel, setSelectedLevel] = useState(null);
  const [selectedDepartemen, setSelectedDepartemen] = useState(null);
  const [levelId, setLevelId] = useState("");
  const [departemenId, setDepartemenId] = useState("");
  const [userRole, setUserRole] = useState("");

  // Fetch Jabatan
  const fetchJabatan = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/jabatan",{
        headers: { 
          Authorization: `Bearer ${token}`, },
      });
      const data = await res.json();
      setJabatan(data);
    } catch (err) {
      console.error("Error Fetching Jabatan: ", err);
    }
  };

  // Fetch Departemen
  const fetchDepartemen = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/departemen", {
        headers: { 
          Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setDepartemen(data);
    } catch (err) {
      console.error("Error Fetching Departemen: ", err);
    }
  };

  // Fetch Level
  const fetchLevel = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/level", {
        headers: { 
          Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setLevel(data);
    } catch (err) {
      console.error("Error Fetching Level: ", err);
    }
  };

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    if (storedRole) setUserRole(storedRole);
  }, []);

  useEffect(() => {
    fetchJabatan();
    fetchDepartemen();
    fetchLevel();
  }, []);

  // Tambah
  const handleAdd = () => {
    setSelectedJabatan(null);
    setSelectedDepartemen(null);
    setSelectedLevel(null);
    setIsModalOpen(true);
  };


  // Edit
  const handleEdit = (jabatan) => {
    setSelectedJabatan(jabatan);

    setSelectedDepartemen({
      value: jabatan.departemen_id,
      label: jabatan.nama_departemen,
    });

    setSelectedLevel({
      value: jabatan.level_jabatan_id,
      label: jabatan.nama_level,
    });

    setIsModalOpen(true);
  };


  // Hapus
  const handleDelete = async (jabatan) => {
    if (!window.confirm(`Yakin ingin menghapus Jabatan ini?`)) return;
    try {
      const token = localStorage.getItem("token");
      await fetch(`http://localhost:5000/api/jabatan/${jabatan.id}`, {
        method: "DELETE",
        headers: { 
          Authorization: `Bearer ${token}` },
      });
      fetchJabatan();
    } catch (err) {
      console.error("Error deleting jabatan:", err);
    }
  };

  // Simpan
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      departemen_id: selectedDepartemen?.value || null,
      level_jabatan_id: selectedLevel?.value || null,
    };


    try {
      const token = localStorage.getItem("token");
      if (selectedJabatan) {
        await fetch(`http://localhost:5000/api/jabatan/${selectedJabatan.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
           },
          body: JSON.stringify(payload),
        });
      } else {
        await fetch("http://localhost:5000/api/jabatan", {
          method: "POST",
          headers: { "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
           },
          body: JSON.stringify(payload),
        });
      }

      fetchJabatan();
      setIsModalOpen(false);
      setSelectedJabatan(null);
    } catch (err) {
      console.error("Error saving jabatan:", err);
    }
  };

  // Kolom tabel
  const columns = [
    { key: "id", label: "ID" },
    {
      key: "nama_departemen",
      label: "Departemen",
      render: (row) => row.nama_departemen || "-"
    },
    {
      key: "nama_level",
      label: "Level",
      render: (row) => row.nama_level || "-"
    },
  ];

  const isHRD = userRole === "HRD";

  const departemenOptions = departemen.map((d) => ({
    value: d.id,
    label: d.nama_departemen,
  }));

  const levelOptions = level.map((l) => ({
    value: l.id,
    label: l.nama_level,
  }));

  return (
    <div className="p-4">
      {isHRD && (
          <Button
              onClick={handleAdd}
              className="mb-4 px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600"
            >
              + Tambah Jabatan
            </Button>
      )}

      

      <Table
        columns={columns}
        data={jabatan}
        onEdit={isHRD ? handleEdit : null}
        onDelete={isHRD ? handleDelete : null}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedJabatan ? "Edit Jabatan" : "Tambah Jabatan"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 🔹 Pilih Departemen (react-select) */}
          <div>
            <label className="block text-sm font-medium">Departemen</label>
            <Select
              options={departemenOptions}
              value={selectedDepartemen}
              onChange={setSelectedDepartemen}
              placeholder="Pilih departemen..."
              isSearchable
              isClearable
            />
          </div>

          {/* 🔹 Pilih Level (react-select) */}
          <div>
            <label className="block text-sm font-medium">Level Jabatan</label>
            <Select
              options={levelOptions}
              value={selectedLevel}
              onChange={setSelectedLevel}
              placeholder="Pilih level jabatan..."
              isSearchable
              isClearable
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
    </div>
  );
}

export default Jabatan;
