import React, { useEffect, useState } from "react";
import Table from "../components/Table";
import Modal from "../components/Modal";
import { Button } from "../components/Button";

function Roles() {
  const [roles, setRoles] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [namaRole, setNamaRole] = useState("");

  // 🔹 Ambil data roles dari backend
  const fetchRoles = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/roles", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      setRoles(data);
    } catch (err) {
      console.error("Error fetching roles:", err);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  // 🔹 Tambah Role
  const handleAdd = () => {
    setSelectedRole(null);
    setNamaRole("");
    setIsModalOpen(true);
  };

  // 🔹 Edit Role
  const handleEdit = (role) => {
    setSelectedRole(role);
    setNamaRole(role.nama_role);
    setIsModalOpen(true);
  };

  // 🔹 Delete Role
  const handleDelete = async (role) => {
    if (!window.confirm(`Yakin ingin menghapus role "${role.nama_role}"?`)) return;
    try {
      const token = localStorage.getItem("token");
      await fetch(`http://localhost:5000/api/roles/${role.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      fetchRoles();
    } catch (err) {
      console.error("Error deleting role:", err);
    }
  };

  // 🔹 Submit Form (Tambah / Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      if (selectedRole) {
        // Update
        await fetch(`http://localhost:5000/api/roles/${selectedRole.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
           },
          body: JSON.stringify({ nama_role: namaRole }),
        });
      } else {
        // Create
        await fetch("http://localhost:5000/api/roles", {
          method: "POST",
          headers: { "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
           },
          body: JSON.stringify({ nama_role: namaRole }),
        });
      }

      fetchRoles();
      setIsModalOpen(false);
      setNamaRole("");
      setSelectedRole(null);
    } catch (err) {
      console.error("Error saving role:", err);
    }
  };

  // 🔹 Kolom untuk Table reusable
  const columns = [
    { key: "id", label: "ID" },
    { key: "nama_role", label: "Nama Role" },
  ];

  return (
    <div className="p-4">

      <Button
        onClick={handleAdd}
        className="mb-4 px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600"
      >
        + Tambah Role
      </Button>

      <Table
        columns={columns}
        data={roles}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedRole ? "Edit Role" : "Tambah Role"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Nama Role</label>
            <input
              type="text"
              value={namaRole}
              onChange={(e) => setNamaRole(e.target.value)}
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
    </div>
  );
}

export default Roles;
