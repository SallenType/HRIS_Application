import React, { useEffect, useState } from "react";
import axios from "axios";
import Table from "../components/Table";
import Modal from "../components/Modal";
import Select from "react-select";
import { Button } from "../components/Button";

const API_BASE_URL = "http://localhost:5000";
const API_LEMBUR_URL = `${API_BASE_URL}/api/lembur`; 
const API_KARYAWAN_URL = `${API_BASE_URL}/api/karyawan`;

const initialFormData = {
  id: null,
  nip: "",
  tanggal_pengajuan: new Date().toISOString().split("T")[0],
  tanggal_lembur: "",
  jam_mulai: "",
  jam_selesai: "",
  kegiatan: "",
  tipe_lembur: "",
  ditugaskan_oleh: "",
  status: "",
  approved_by: ""
};

// GANTI: Options untuk Tipe Lembur
const tipeLemburOptions = [
    { value: "Penugasan", label: "Penugasan" },
    { value: "Pengajuan", label: "Pengajuan" },
]; 

function PelaporanLembur() { 
  const [lembur, setLembur] = useState([]);
  const [karyawan, setKaryawan] = useState([]); // State untuk menampung data karyawan
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [isEditing, setIsEditing] = useState(false);
  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUserRole(payload.role_name);
    }
    fetchLembur();
    fetchKaryawan(); // Panggil fetchKaryawan di awal
  }, []);

  const fetchLembur = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(API_LEMBUR_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLembur(res.data);
    } catch (err) {
      console.error("Gagal mengambil data lembur:", err);
    }
  };

  // Implementasi LENGKAP fetchKaryawan
  const fetchKaryawan = async () => {
    try {
      const token = localStorage.getItem("token");
      // PERHATIAN: Pastikan rute API_KARYAWAN_URL ini sudah terdaftar di backend
      const res = await axios.get(API_KARYAWAN_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Sesuaikan cara mengambil data (res.data atau res.data.data)
      const list = Array.isArray(res.data) ? res.data : res.data.data || [];
      setKaryawan(list);
    } catch (err) {
      console.error("Gagal mengambil data karyawan:", err);
      // Jika terjadi error 500 di sini, periksa log server untuk rute /api/karyawan
      setKaryawan([]); 
    }
  };


  const handleAdd = () => {
    setFormData(initialFormData);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleEdit = (l) => {
    setFormData({
      id: l.id,
      nip: l.nip,
      // Pastikan tanggal dipotong agar input type="date" bekerja
      tanggal_pengajuan: l.tanggal_pengajuan?.split("T")[0] || "",
      tanggal_lembur: l.tanggal_lembur?.split("T")[0] || "",
      jam_mulai: l.jam_mulai || "", 
      jam_selesai: l.jam_selesai || "", 
      kegiatan: l.kegiatan || "",
      tipe_lembur: l.tipe_lembur || "",
      ditugaskan_oleh: l.ditugaskan_oleh || "",
      status: l.status || "",
      approved_by: l.approved_by || ""
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = async (l) => {
    if (!window.confirm(`Yakin ingin menghapus pengajuan lembur ID ${l.id}?`)) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_LEMBUR_URL}/${l.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchLembur();
    } catch (err) {
      console.error("Gagal menghapus data lembur:", err);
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
    const { nip, tanggal_pengajuan, tanggal_lembur, jam_mulai, jam_selesai, kegiatan, tipe_lembur, ditugaskan_oleh, status, approved_by } = formData;

    if (!nip || !tanggal_pengajuan || !tanggal_lembur || !jam_mulai || !jam_selesai || !kegiatan || !tipe_lembur) {
      alert("Semua field wajib diisi!");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (isEditing) {
        // Saat EDIT, kita hanya mengirim field yang dapat diubah oleh user/admin
        await axios.put(`${API_LEMBUR_URL}/${formData.id}`, {
          tanggal_lembur, jam_mulai, jam_selesai, kegiatan, tipe_lembur,
          // Status dan approved_by akan di-update via handleStatusChange atau diisi di modal edit
          ditugaskan_oleh: ditugaskan_oleh || null,
          status: status || null,
          approved_by: approved_by || null
        }, config);
      } else {
        // Saat CREATE
        await axios.post(API_LEMBUR_URL, { nip, tanggal_pengajuan, tanggal_lembur, jam_mulai, jam_selesai, kegiatan, tipe_lembur }, config);
      }

      fetchLembur();
      closeModal();
    } catch (err) {
      console.error("Gagal menyimpan lembur:", err);
      alert(err.response?.data?.error || err.response?.data?.message || "Terjadi kesalahan saat menyimpan data lembur.");
    }
  };

  const columns = [
    { key: "nama_lengkap", label: "Nama Karyawan" },
    { key: "tanggal_lembur", label: "Tanggal Lembur", render: row => row.tanggal_lembur ? new Date(row.tanggal_lembur).toLocaleDateString("id-ID") : "-" },
    { key: "jam_mulai", label: "Mulai" },
    { key: "jam_selesai", label: "Selesai" },
    { key: "kegiatan", label: "Kegiatan" },
    { key: "tipe_lembur", label: "Tipe" },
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


  // REVISI: handleStatusChange di Frontend
  const handleStatusChange = async (id, newStatus) => {
    try {
      const token = localStorage.getItem("token");
      const lemburToUpdate = lembur.find(l => l.id === id); 

      if (!lemburToUpdate) {
        alert("Data lembur tidak ditemukan di tabel, coba refresh.");
        return;
      }
      
      await axios.put(`${API_LEMBUR_URL}/${id}`, {
        tanggal_lembur: lemburToUpdate.tanggal_lembur?.split("T")[0] || null,
        jam_mulai: lemburToUpdate.jam_mulai || null,
        jam_selesai: lemburToUpdate.jam_selesai || null,
        kegiatan: lemburToUpdate.kegiatan || null,
        tipe_lembur: lemburToUpdate.tipe_lembur || null,
        ditugaskan_oleh: lemburToUpdate.ditugaskan_oleh || null,
        status: newStatus,
        approved_by: userRole // Penyetuju
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      fetchLembur();
    } catch (err) {
      console.error("Gagal memperbarui status lembur:", err.response?.data?.error || err);
      alert("Terjadi kesalahan saat memperbarui status. Cek log server.");
    }
  };


  const karyawanOptions = karyawan.map(k => ({ value: k.nip, label: `${k.nip} - ${k.nama_lengkap}` }));

  return (
    <div className="p-4">
      <Button onClick={handleAdd} className="mb-4 w-full sm:w-auto px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600">
        + Ajukan Lembur
      </Button>

      <div className="overflow-x-auto">
        <Table columns={columns} data={lembur} onEdit={handleEdit} onDelete={handleDelete} />
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={isEditing ? "Edit Pengajuan Lembur" : "Ajukan Lembur"}>
        <div className="max-h-[80vh] overflow-y-auto px-4 py-2">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Pilih Karyawan */}
            <div>
              <label className="block text-sm font-medium">Pilih Karyawan</label>
              <Select
                options={karyawanOptions || []}
                value={karyawanOptions?.find(o => o.value === formData.nip) || null}
                onChange={option => setFormData({ ...formData, nip: option?.value || "" })}
                placeholder={karyawanOptions?.length === 0 ? "Loading karyawan..." : "Cari karyawan..."}
                isDisabled={isEditing || !karyawanOptions?.length}
                className="mt-1"
              />
              {karyawanOptions?.length === 0 && (
                <p className="text-red-500 text-sm mt-1">Gagal memuat data karyawan. Cek API /api/karyawan.</p>
              )}
            </div>

            {/* Tanggal Pengajuan */}
            <div>
              <label className="block text-sm font-medium">Tanggal Pengajuan</label>
              <input
                type="date"
                value={formData.tanggal_pengajuan || ""}
                onChange={e => setFormData({ ...formData, tanggal_pengajuan: e.target.value })}
                required
                disabled={isEditing}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {/* Tanggal Lembur */}
            <div>
              <label className="block text-sm font-medium">Tanggal Lembur</label>
              <input
                type="date"
                value={formData.tanggal_lembur || ""}
                onChange={e => setFormData({ ...formData, tanggal_lembur: e.target.value })}
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {/* Jam Mulai & Selesai */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Jam Mulai</label>
                <input
                  type="time"
                  value={formData.jam_mulai || ""}
                  onChange={e => setFormData({ ...formData, jam_mulai: e.target.value })}
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Jam Selesai</label>
                <input
                  type="time"
                  value={formData.jam_selesai || ""}
                  onChange={e => setFormData({ ...formData, jam_selesai: e.target.value })}
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>

            {/* Kegiatan */}
            <div>
              <label className="block text-sm font-medium">Kegiatan</label>
              <textarea
                value={formData.kegiatan || ""}
                onChange={e => setFormData({ ...formData, kegiatan: e.target.value })}
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 min-h-[80px] resize-none"
              />
            </div>

            {/* Tipe Lembur */}
            <div>
              <label className="block text-sm font-medium">Tipe Lembur</label>
              <Select
                options={tipeLemburOptions}
                value={tipeLemburOptions.find(o => o.value === formData.tipe_lembur) || null}
                onChange={option => setFormData({ ...formData, tipe_lembur: option?.value || "" })}
                placeholder="Pilih tipe lembur..."
                className="mt-1"
              />
            </div>

            {/* Ditugaskan Oleh */}
            {isEditing && (
              <div>
                <label className="block text-sm font-medium">Ditugaskan Oleh</label>
                <input
                  type="text"
                  value={formData.ditugaskan_oleh || ""}
                  onChange={e => setFormData({ ...formData, ditugaskan_oleh: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            )}

            {/* Status & Approved By */}
            {isEditing && (
              <div className="p-3 bg-gray-50 border rounded-lg space-y-2">
                <div><span className="font-semibold">Status:</span> {formData.status || "-"}</div>
                <div><span className="font-semibold">Approved By:</span> {formData.approved_by || "-"}</div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex justify-end gap-2 mt-4">
              <Button type="button" onClick={closeModal} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">
                Batal
              </Button>
              <Button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                Simpan
              </Button>
            </div>
          </form>
        </div>
      </Modal>

    </div>
  );
}

export default PelaporanLembur;