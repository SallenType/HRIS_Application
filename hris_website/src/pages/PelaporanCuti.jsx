import React, { useEffect, useState } from "react";
import axios from "axios";
import Table from "../components/Table";
import Modal from "../components/Modal";
import Select from "react-select";
import Swal from "sweetalert2";
import { Button } from "../components/Button";

// Base URL API
const API_BASE_URL = "http://localhost:5000";
const API_CUTI_URL = `${API_BASE_URL}/api/cuti`;
const API_KARYAWAN_URL = `${API_BASE_URL}/api/karyawan`;

// Struktur awal form
const initialFormData = {
  id: null,
  nip: "",
  tanggal_pengajuan: "",
  tanggal_mulai: "",
  tanggal_selesai: "",
  alasan: "",
  status: "",
  approved_by: ""
};

function PelaporanCuti() {
  const [cuti, setCuti] = useState([]);
  const [karyawan, setKaryawan] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [isEditing, setIsEditing] = useState(false);
  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1])); // decode JWT
      setUserRole(payload.role_name);
    }
    fetchCuti();
    fetchKaryawan();
  }, []);

  const fetchCuti = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(API_CUTI_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCuti(res.data);
    } catch (err) {
      console.error("Gagal mengambil data cuti:", err);
    }
  };

  const fetchKaryawan = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(API_KARYAWAN_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(res.data) ? res.data : res.data.data || [];
      setKaryawan(list);
    } catch (err) {
      console.error("Gagal mengambil data karyawan:", err);
      setKaryawan([]);
    }
  };

  const handleAdd = () => {
    setFormData(initialFormData);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleEdit = (c) => {
    setFormData({
      id: c.id,
      nip: c.nip,
      tanggal_pengajuan: c.tanggal_pengajuan?.split("T")[0] || "",
      tanggal_mulai: c.tanggal_mulai?.split("T")[0] || "",
      tanggal_selesai: c.tanggal_selesai?.split("T")[0] || "",
      alasan: c.alasan || "",
      status: c.status || "",
      approved_by: c.approved_by || ""
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Yakin ingin menghapus pengajuan cuti ID ${c.id}?`)) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_CUTI_URL}/${c.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchCuti();
    } catch (err) {
      console.error("Gagal menghapus data cuti:", err);
      alert("Terjadi kesalahan saat menghapus data.");
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData(initialFormData);
    setIsEditing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { nip, tanggal_pengajuan, tanggal_mulai, tanggal_selesai, alasan, status, approved_by } = formData;

    if (!nip || !tanggal_pengajuan || !tanggal_mulai || !tanggal_selesai || !alasan) {
      alert("Semua field wajib diisi!");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (isEditing) {
        await axios.put(`${API_CUTI_URL}/${formData.id}`, {
          tanggal_mulai,
          tanggal_selesai,
          alasan,
          status: status || null,
          approved_by: approved_by || null
        }, config);
      } else {
        await axios.post(API_CUTI_URL, { nip, tanggal_pengajuan, tanggal_mulai, tanggal_selesai, alasan }, config);
      }

      fetchCuti();
      closeModal();
    } catch (err) {
      console.error("Gagal menyimpan cuti:", err);
      alert(err.response?.data?.message || "Terjadi kesalahan saat menyimpan data cuti.");
    }
  };

  const columns = [
    { key: "nip", label: "NIP", mobileHide: true },
    { key: "nama_lengkap", label: "Nama Karyawan" },
    { key: "tanggal_pengajuan", label: "Diajukan", render: row => row.tanggal_pengajuan ? new Date(row.tanggal_pengajuan).toLocaleDateString("id-ID") : "-" },
    { key: "tanggal_mulai", label: "Mulai", render: row => row.tanggal_mulai ? new Date(row.tanggal_mulai).toLocaleDateString("id-ID") : "-" },
    { key: "tanggal_selesai", label: "Selesai", render: row => row.tanggal_selesai ? new Date(row.tanggal_selesai).toLocaleDateString("id-ID") : "-" },
    { key: "alasan", label: "Alasan", mobileHide: true },
    { 
      key: "status", 
      label: "Status",
      render: (row) => (
        <select
          value={row.status || "Pending"}
          onChange={(e) => handleStatusChange(row.id, e.target.value)}
          className="px-2 py-1 border rounded"
        >
          {statusOptions.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      )
    },
  ];

  const statusOptions = userRole === "HRD" 
  ? [
      { value: "Disetujui_SVP", label: "Disetujui SVP" },
      { value: "Disetujui_HRD", label: "Disetujui HRD" },
      { value: "Ditolak_HRD", label: "Ditolak HRD" },
    ]
  : [
      { value: "Pending", label: "Pending" },
      { value: "Disetujui_SVP", label: "Disetujui SVP" },
      { value: "Ditolak_SVP", label: "Ditolak SVP" },
    ];


  const handleStatusChange = async (id, newStatus) => {
    const confirm = await Swal.fire({
      title: "Ubah Status Cuti?",
      text: `Status akan diubah menjadi "${newStatus.replace("_", " ")}"`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#0ea5e9",
      cancelButtonColor: "#d33",
      confirmButtonText: "Ya, Ubah",
      cancelButtonText: "Batal",
    });

    if (!confirm.isConfirmed) return;

    try {
      const token = localStorage.getItem("token");
      const cutiToUpdate = cuti.find(c => c.id === id);

      await axios.put(
        `${API_CUTI_URL}/${id}`,
        {
          tanggal_mulai: cutiToUpdate.tanggal_mulai,
          tanggal_selesai: cutiToUpdate.tanggal_selesai,
          alasan: cutiToUpdate.alasan,
          status: newStatus,
          approved_by: userRole,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      await Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Status cuti berhasil diperbarui",
        timer: 1500,
        showConfirmButton: false,
      });

      fetchCuti();
    } catch (err) {
      console.error("Gagal memperbarui status cuti:", err);

      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: "Terjadi kesalahan saat memperbarui status cuti",
      });
    }
  };

  // Mapping karyawan ke react-select options
  const karyawanOptions = karyawan.map(k => ({ value: k.nip, label: `${k.nip} - ${k.nama_lengkap}` }));

  return (
    <div className="p-4">
      <Button onClick={handleAdd} className="mb-4 w-full sm:w-auto px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600">
        + Ajukan Cuti
      </Button>

      <div className="overflow-x-auto">
        <Table columns={columns} data={cuti} onEdit={handleEdit} onDelete={handleDelete} />
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={isEditing ? "Edit Pengajuan Cuti" : "Ajukan Cuti"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Pilih Karyawan menggunakan react-select */}
          <div>
            <label className="block text-sm font-medium">Pilih Karyawan</label>
            <Select
              options={karyawanOptions}
              value={karyawanOptions.find(o => o.value === formData.nip) || null}
              onChange={option => setFormData({ ...formData, nip: option?.value || "" })}
              placeholder="Cari karyawan..."
              isDisabled={isEditing} // tidak bisa ubah NIP saat edit
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Tanggal Pengajuan</label>
            <input type="date" value={formData.tanggal_pengajuan} onChange={e => setFormData({ ...formData, tanggal_pengajuan: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500" />
          </div>

          <div>
            <label className="block text-sm font-medium">Tanggal Mulai</label>
            <input type="date" value={formData.tanggal_mulai} onChange={e => setFormData({ ...formData, tanggal_mulai: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500" />
          </div>

          <div>
            <label className="block text-sm font-medium">Tanggal Selesai</label>
            <input type="date" value={formData.tanggal_selesai} onChange={e => setFormData({ ...formData, tanggal_selesai: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500" />
          </div>

          <div>
            <label className="block text-sm font-medium">Alasan</label>
            <textarea value={formData.alasan} onChange={e => setFormData({ ...formData, alasan: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500" />
          </div>

          {/* Tampilkan status & approved_by saat edit */}
          {isEditing && (
            <div className="p-3 bg-gray-50 border rounded-lg space-y-2">
              <div>
                <span className="font-semibold">Status:</span> {formData.status || "-"}
              </div>
              <div>
                <span className="font-semibold">Approved By:</span> {formData.approved_by || "-"}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" onClick={closeModal} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Batal</Button>
            <Button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Simpan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default PelaporanCuti;
