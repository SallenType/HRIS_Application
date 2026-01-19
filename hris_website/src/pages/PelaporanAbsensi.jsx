import React, { useEffect, useState } from "react";
import Table from "../components/Table";
import Modal from "../components/Modal";
import Select from "react-select";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { Button } from "../components/Button";
import axios from "axios"; // 💡 Gunakan axios agar konsisten
import { FaUserCircle, FaMapMarkerAlt } from "react-icons/fa"; // 💡 Tambah ikon

// 💡 Definisikan URL base untuk API dan gambar
const API_BASE_URL = "http://localhost:5000";
const API_ABSENSI_URL = `${API_BASE_URL}/api/absensi`;
const API_KARYAWAN_URL = `${API_BASE_URL}/api/karyawan`;

// 💡 Gunakan satu state untuk form, lebih rapi
const initialFormData = {
  id: null,
  nip: "",
  tanggal: "",
  jam_masuk: "",
  jam_keluar: "",
  menit_terlambat: "",
  // Field baru (read-only di modal)
  foto_absensi: "",
  status_absensi: "",
  similarity_score: "",
  lokasi_absensi: "",
};

function PelaporanAbsensi() {
  const [absensi, setAbsensi] = useState([]);
  const [karyawanList, setKaryawanList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  
  // 💡 Ganti 'selectedAbsen' dengan 'isEditing' untuk kejelasan
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchAbsensi();
    fetchKaryawan();
  }, []);

  const fetchAbsensi = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(API_ABSENSI_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAbsensi(res.data);
    } catch (err) {
      console.error("Gagal mengambil data absensi:", err);
    }
  };

  const fetchKaryawan = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(API_KARYAWAN_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setKaryawanList(res.data.data || []);
    } catch (err) {
      console.error("Gagal mengambil data karyawan:", err);
      setKaryawanList([]);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
    setFormData(initialFormData);
  };
  
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAdd = () => {
    setIsEditing(false);
    setFormData(initialFormData);
    setIsModalOpen(true);
  };

  const handleEdit = (absen) => {
    // Format data untuk form input
    const formattedData = {
      ...absen,
      tanggal: absen.tanggal ? new Date(absen.tanggal).toISOString().split('T')[0] : "",
      jam_masuk: absen.jam_masuk ? new Date(absen.jam_masuk).toTimeString().slice(0, 5) : "",
      jam_keluar: absen.jam_keluar ? new Date(absen.jam_keluar).toTimeString().slice(0, 5) : "",
      menit_terlambat: absen.menit_terlambat || "0",
    };
    setFormData(formattedData);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = async (absen) => {
    if (!window.confirm(`Yakin ingin menghapus absensi untuk ${absen.nama_lengkap}?`)) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_ABSENSI_URL}/${absen.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAbsensi();
    } catch (err) {
      console.error("Gagal menghapus absensi:", err);
      alert("Gagal menghapus data.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nip || !formData.tanggal || !formData.jam_masuk) {
      alert("Karyawan, Tanggal, dan Jam Masuk wajib diisi!");
      return;
    }

    // Hanya kirim data yang bisa diedit oleh admin
    const payload = {
      nip: formData.nip,
      tanggal: formData.tanggal,
      jam_masuk: `${formData.tanggal}T${formData.jam_masuk}:00`,
      jam_keluar: formData.jam_keluar ? `${formData.tanggal}T${formData.jam_keluar}:00` : null,
      menit_terlambat: formData.menit_terlambat ? parseInt(formData.menit_terlambat, 10) : 0,
    };

    try {
      const token = localStorage.getItem("token");
      const url = isEditing ? `${API_ABSENSI_URL}/${formData.id}` : API_ABSENSI_URL;
      const method = isEditing ? "put" : "post";

      await axios[method](url, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      fetchAbsensi();
      closeModal();
    } catch (err) {
      console.error("Gagal menyimpan absensi:", err);
      alert(err.response?.data?.message || "Terjadi kesalahan pada server");
    }
  };

  const exportToExcel = () => {
    if (!absensi || absensi.length === 0) {
      alert("Tidak ada data untuk diexport.");
      return;
    }

    // Format data untuk Excel
    const exportData = absensi.map((row, index) => ({
      "No": index + 1,
      "NIP": row.nip,
      "Nama Karyawan": row.nama_lengkap,
      "Tanggal": row.tanggal ? new Date(row.tanggal).toLocaleDateString("id-ID") : "-",
      "Jam Masuk": row.jam_masuk ? new Date(row.jam_masuk).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "-",
      "Jam Keluar": row.jam_keluar ? new Date(row.jam_keluar).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "-",
      "Menit Terlambat": row.menit_terlambat || 0,
      "Status Absensi": row.status_absensi || "Manual",
      "Kemiripan": row.similarity_score ? `${(row.similarity_score * 100).toFixed(0)}%` : "-",
      "Lokasi Absensi": row.lokasi_absensi || "-",
      "Foto Absensi": row.foto_absensi ? `${API_BASE_URL}/${row.foto_absensi}` : "-"
    }));

    // Buat workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);
    XLSX.utils.book_append_sheet(wb, ws, "Absensi");

    // Simpan file
    const fileName = `Laporan_Absensi_${new Date().toISOString().slice(0,10)}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };


  const columns = [
    // 💡 Kolom baru untuk foto selfie absensi
    {
      key: "foto_absensi",
      label: "Foto",
      render: (row) => (
        <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-200 flex items-center justify-center">
          {row.foto_absensi ? (
            <img
              src={`${API_BASE_URL}/${row.foto_absensi}`}
              alt={`Absensi ${row.nama_lengkap}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <FaUserCircle className="text-gray-400 w-6 h-6" />
          )}
        </div>
      ),
    },
    { key: "nama_lengkap", label: "Nama Karyawan" },
    { key: "tanggal", label: "Tanggal", render: (row) => row.tanggal ? new Date(row.tanggal).toLocaleDateString("id-ID") : "-" },
    { key: "jam_masuk", label: "Masuk", render: (row) => row.jam_masuk ? new Date(row.jam_masuk).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}) : "-" },
    { key: "jam_keluar", label: "Keluar", render: (row) => row.jam_keluar ? new Date(row.jam_keluar).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}) : "-", mobileHide:true },
    // 💡 Kolom baru untuk status
    {
      key: "status_absensi",
      label: "Status",
      render: (row) => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${row.status_absensi === 'Wajah Cocok' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {row.status_absensi || 'Manual'}
        </span>
      ),
    },
    // 💡 Kolom baru untuk skor kemiripan
    {
        key: "similarity_score",
        label: "Kemiripan",
        mobileHide: true,
        render: (row) => row.similarity_score ? `${(row.similarity_score * 100).toFixed(0)}%` : '-'
    },
  ];

  const karyawanOptions = karyawanList.map(k => ({ value: k.nip, label: `${k.nip} - ${k.nama_lengkap}` }));

  return (
    <div className="p-4">
      <Button onClick={handleAdd} className="mb-4 px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600">
        + Tambah Absensi Manual
      </Button>
      <Button onClick={exportToExcel} className="ml-2 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600">
        Export ke Excel
      </Button>

      <div className="overflow-x-auto mt-4">
        <Table columns={columns} data={absensi} onEdit={handleEdit} onDelete={handleDelete} />
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={isEditing ? "Edit Absensi" : "Tambah Absensi Manual"}
      >
        {/* --- BAGIAN DETAIL VERIFIKASI --- */}
        {isEditing && formData.foto_absensi && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg border">
            <h4 className="text-md font-semibold mb-3 text-gray-700">Detail Verifikasi Absensi</h4>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <img
                src={`${API_BASE_URL}/${formData.foto_absensi}`}
                alt="Foto Absensi"
                className="w-24 h-24 object-cover rounded-lg"
              />
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <span className="font-semibold text-gray-500">Status:</span>
                <span className={`font-bold ${formData.status_absensi === 'Wajah Cocok' ? 'text-green-600' : 'text-red-600'}`}>
                  {formData.status_absensi || '-'}
                </span>

                <span className="font-semibold text-gray-500">Kemiripan:</span>
                <span className="font-bold text-gray-800">{formData.similarity_score ? `${(formData.similarity_score * 100).toFixed(0)}%` : '-'}</span>

                <span className="font-semibold text-gray-500">Lokasi:</span>
                {formData.lokasi_absensi ? (
                  <a
                    href={`https://www.google.com/maps?q=${formData.lokasi_absensi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <FaMapMarkerAlt /> Lihat Peta
                  </a>
                ) : '-'}
              </div>
            </div>
          </div>
        )}

        {/* --- FORM INPUT --- */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Pilih Karyawan */}
            <div>
              <label className="block text-sm font-medium">
                Pilih Karyawan <span className="text-red-500">*</span>
              </label>
              <Select
                options={karyawanOptions} // dari state karyawanList
                value={karyawanOptions.find(o => o.value === formData.nip) || null}
                onChange={(option) =>
                  setFormData({ ...formData, nip: option?.value || "" })
                }
                placeholder="Cari karyawan..."
                isDisabled={isEditing} // NIP tidak bisa diubah saat edit
                className="mt-1"
              />
            </div>

            {/* Tanggal */}
            <div>
              <label className="block text-sm font-medium">
                Tanggal <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="tanggal"
                value={formData.tanggal}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg mt-1"
              />
            </div>

            {/* Jam Masuk */}
            <div>
              <label className="block text-sm font-medium">
                Jam Masuk <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                name="jam_masuk"
                value={formData.jam_masuk}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg mt-1"
              />
            </div>

            {/* Jam Keluar */}
            <div>
              <label className="block text-sm font-medium">Jam Keluar</label>
              <input
                type="time"
                name="jam_keluar"
                value={formData.jam_keluar}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg mt-1"
              />
            </div>

            {/* Menit Terlambat */}
            <div>
              <label className="block text-sm font-medium">Menit Terlambat</label>
              <input
                type="number"
                name="menit_terlambat"
                value={formData.menit_terlambat}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg mt-1"
              />
            </div>
          </div>

          {/* Tombol Batal & Simpan */}
          <div className="flex justify-end gap-2 pt-2 border-t">
            <Button type="button" variant="secondary" onClick={closeModal}>
              Batal
            </Button>
            <Button type="submit" className="bg-blue-600 text-white">
              Simpan
            </Button>
          </div>
        </form>

      </Modal>

    </div>
  );
}

export default PelaporanAbsensi;
