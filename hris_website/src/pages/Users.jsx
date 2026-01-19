import React, { useEffect, useState } from "react";
import Table from "../components/Table";
import Select from "react-select";
import Modal from "../components/Modal";
import { Button } from "../components/Button";

function Users() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [karyawanList, setKaryawanList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [nip, setNip] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState("");

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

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

  const fetchKaryawan = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/karyawan", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data || [];
      setKaryawanList(list);
    } catch (err) {
      console.error("Error fetching karyawan:", err);
      setKaryawanList([]);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRoles();
    fetchKaryawan();
  }, []);

  useEffect(() => {
    const selectedKaryawan = karyawanList.find((k) => k.nip === nip);
    if(selectedKaryawan){
      setEmail(selectedKaryawan.email || "");
    }
  }, [nip, karyawanList])

  const handleAdd = () => {
    setSelectedUser(null);
    setNip("");
    setEmail("");
    setPassword("");
    setRoleId("");
    setIsModalOpen(true);
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setNip(user.nip || "");
    setEmail(user.email || "");
    setPassword("");
    setRoleId(user.role_id || "");
    setIsModalOpen(true);
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Yakin ingin menghapus user dengan email "${user.email}"?`)) return;
    try {
      const token = localStorage.getItem("token");
      await fetch(`http://localhost:5000/api/users/${user.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      fetchUsers();
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nip || !email || (!selectedUser && !password) || !roleId) return;

    const payload = { nip, email, role_id: roleId };
    if (password) payload.password = password;

    try {
      const token = localStorage.getItem("token"); // ambil token

      const url = selectedUser
        ? `http://localhost:5000/api/users/${selectedUser.id}`
        : "http://localhost:5000/api/users";

      const method = selectedUser ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // 💥 penting!
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        console.error("Server error:", errorData);
        alert(`Gagal menyimpan user: ${errorData.message || res.statusText}`);
        return;
      }

      fetchUsers();
      setIsModalOpen(false);
      setSelectedUser(null);
    } catch (err) {
      console.error("Error saving user:", err);
    }
  };


  const columns = [
    { key: "id", label: "ID" },
    { key: "nip", label: "NIP" },
    { key: "email", label: "Email" },
    {
      key: "role_id",
      label: "Role",
      render: (row) => {
        const role = roles.find((r) => r.id === row.role_id);
        return role ? role.nama_role : "-";
      },
    },
    {
      key: "created_at",
      label: "Create At",
      render: (row) =>
        row.created_at ? new Date(row.created_at).toLocaleString("id-ID") : "-",
    },
  ];

  const karyawanOptions = karyawanList.map((k) => {
    const sudahPunyaUser = users.some((u) => u.nip === k.nip);
    return {
      value: k.nip,
      label: `${k.nip} - ${k.nama_lengkap}${sudahPunyaUser ? " (sudah punya user)" : ""}`,
      isDisabled: sudahPunyaUser,
    };
  });

  const roleOptions = roles.map((r) => ({
    value: r.id,
    label: r.nama_role,
  }));

  return (
    <div className="p-4">
      <Button
        onClick={handleAdd}
        className="mb-4 px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600"
      >
        + Tambah User
      </Button>

      <Table columns={columns} data={users} onEdit={handleEdit} onDelete={handleDelete} />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedUser ? "Edit User" : "Tambah User"}
      >
        <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
          {/* 🔹 Dummy input untuk cegah Chrome autofill */}
          <input type="text" name="fakeusernameremembered" className="hidden" />
          <input type="password" name="fakepasswordremembered" className="hidden" />

          {/* NIP */}
          <div>
            <label className="block text-sm font-medium">
              NIP (Karyawan) <span className="text-red-500">*</span>
            </label>
            <Select
              inputId="nipSelect"
              menuPortalTarget={document.body}
              options={karyawanOptions}
              value={karyawanOptions.find((o) => o.value === nip) || null}
              onChange={(option) => setNip(option?.value || "")}
              placeholder="Cari dan pilih karyawan..."
              isSearchable
              isClearable={false}
              required
              className="mt-1"
              styles={{
                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
              }}
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              required
              autoComplete="off"
              placeholder="Masukkan email pengguna..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-200 ${
                karyawanList.find((k) => k.nip === nip)?.email ? "bg-gray-100" : ""
              }`}
            />
            {karyawanList.find((k) => k.nip === nip)?.email && (
              <p className="text-xs text-gray-500 mt-1">
                Email otomatis diambil dari data karyawan.
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium">
              Password{" "}
              {selectedUser ? (
                <span className="text-gray-500">(kosongkan jika tidak diubah)</span>
              ) : (
                <span className="text-red-500">*</span>
              )}
            </label>
            <input
              type="password"
              name="password"
              placeholder="Masukkan password..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required={!selectedUser}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-200"
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium">
              Role <span className="text-red-500">*</span>
            </label>
            <Select
              inputId="roleSelect"
              menuPortalTarget={document.body}
              options={roleOptions}
              value={roleOptions.find((o) => o.value === roleId) || null}
              onChange={(option) => setRoleId(option?.value || "")}
              placeholder="Pilih role pengguna..."
              isSearchable
              isClearable={false}
              required
              className="mt-1"
              styles={{
                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
              }}
            />
          </div>

          {/* Tombol */}
          <div className="flex justify-end gap-2 pt-2">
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

export default Users;
