import React, { useEffect, useState } from "react";
import axios from "axios"; //  Pastikan 'axios' diimpor, bukan 'api'
import Table from "../components/Table";
import Modal from "../components/Modal";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import Select from "react-select";
import { FaUserCircle } from "react-icons/fa"; //  Ikon placeholder

//  Pisahkan URL agar mudah dunakan
const API_BASE_URL = "http://localhost:5000";
const API_URL = `${API_BASE_URL}/api/karyawan`;
const API_JABATAN = `${API_BASE_URL}/api/jabatan`;

const initialFormData = {
  foto_profil: "", //  TAMBAHKAN INI
  nip: "",
  nama_lengkap: "",
  nik: "",
  profesi: "",
  sip: "",
  masa_berlaku_sip: "",
  handphone: "",
  email: "",
  tanggal_lahir: "",
  jenis_kelamin: "",
  alamat: "",
  tanggal_masuk: "",
  status_kepegawaian: "",
  gaji_pokok: "",
  jabatan_id: "",
  user_id: null,
  atasan_nip: "",
};

export default function Karyawan() {
  const [karyawan, setKaryawan] = useState([]);
  const [formData, setFormData] = useState(initialFormData);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedKaryawan, setSelectedKaryawan] = useState(null);
  const [jabatanOptions, setJabatanOptions] = useState([]);
  const [useRole, setUserRole] = useState("");

  //  State baru untuk file dan preview
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    if (storedRole) setUserRole(storedRole);
  }, []);

  // ------------------ FETCH DATA ------------------

  const fetchKaryawan = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setKaryawan(res.data.data || res.data);
    } catch (err) {
      console.error("Error fetching karyawan:", err);
    }
  };

  const fetchJabatan = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(API_JABATAN, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = res.data;

      const options = data.map(j => ({
        value: j.id,
        label: `${j.nama_departemen} - ${j.nama_level}`
      }));

      setJabatanOptions(options);
    } catch (err) {
      console.error("Gagal mengambil data jabatan:", err);
    }
  };


  useEffect(() => {
    fetchKaryawan();
    fetchJabatan();
  }, []);

  // ------------------ HANDLERS ------------------

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedKaryawan(null);
    setFormData(initialFormData);
    setSelectedFile(null);
    setImagePreview(null);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file); // Simpan file object
      setImagePreview(URL.createObjectURL(file)); // Buat preview URL sementara
    } else {
      setSelectedFile(null);
    }
  };

  const handleAdd = () => {
    setSelectedKaryawan(null);
    setFormData(initialFormData);
    setSelectedFile(null); 
    setImagePreview(null); 
    setIsModalOpen(true);
  };

  const handleEdit = (row) => {
    const formattedRow = { ...row };
    const dateFields = ["masa_berlaku_sip", "tanggal_lahir", "tanggal_masuk"];
    dateFields.forEach((field) => {
      if (formattedRow[field]) {
        const d = new Date(formattedRow[field]);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        formattedRow[field] = `${year}-${month}-${day}`;
      }
    });

    setSelectedKaryawan(formattedRow);
    setFormData(formattedRow);
    setSelectedFile(null); 

    if (row.foto_profil) {
      setImagePreview(`${API_BASE_URL}/${row.foto_profil}`);
    } else {
      setImagePreview(null);
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (row) => {
    if (window.confirm(`Yakin ingin menghapus karyawan "${row.nama_lengkap}"?`)) {
      try {
        const token = localStorage.getItem("token");
        await axios.delete(`${API_URL}/${row.nip}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        fetchKaryawan();
      } catch (err) {
        console.error("Error deleting karyawan:", err);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");

      const formDataPayload = new FormData();
      Object.keys(formData).forEach((key) => {
        if (key !== "foto_profil") {
          formDataPayload.append(key, formData[key] || "");
        }
      });
      formDataPayload.set("user_id", ""); 

      if (selectedFile) {
        formDataPayload.append("foto_profil", selectedFile, selectedFile.name);
      } else {
        formDataPayload.append("foto_profil", formData.foto_profil || "");
      }

      if (selectedKaryawan) {
        await axios.put(`${API_URL}/${selectedKaryawan.nip}`, formDataPayload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } else {
        await axios.post(API_URL, formDataPayload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }

      fetchKaryawan();
      closeModal();
    } catch (err) {
      console.error("Error saving karyawan:", err);
      alert(err.response?.data?.message || "Terjadi kesalahan pada server");
    }
  };

  // ------------------ KONFIGURASI TABLE ------------------

  const columns = [
    //  Kolom baru untuk FOTO PROFIL
    {
      key: "foto_profil",
      label: "Foto",
      render: (row) => (
        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
          {row.foto_profil ? (
            <img
              src={`${API_BASE_URL}/${row.foto_profil}`}
              alt={row.nama_lengkap}
              className="w-full h-full object-cover"
            />
          ) : (
            <FaUserCircle className="text-gray-400 w-6 h-6" />
          )}
        </div>
      ),
    },
    { key: "nip", label: "NIP" },
    { key: "nama_lengkap", label: "Nama Lengkap" },
    { key: "profesi", label: "Profesi", mobileHide: true },
    { key: "email", label: "Email", mobileHide: true },
    { key: "handphone", label: "Handphone", mobileHide: true },
  ];

  const isHRD = useRole === "HRD";

  const getInputType = (key) => {
    if (key.includes("tanggal") || key.includes("masa_berlaku")) return "date";
    if (key.includes("gaji")) return "number";
    if (key === "email") return "email";
    return "text";
  };

  // ------------------ RENDER ------------------

  return (
    <div className="p-4">
      <div className="flex items-center gap-2 mb-4">
        {isHRD && (
          <div className="flex item-center gap-2 mb-4">
            <Button
              onClick={handleAdd}
              className="mb-4 px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600"
            >
              + Tambah Karyawan
            </Button>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <Table
          columns={columns}
          data={karyawan}
          onEdit={isHRD ? handleEdit : null}
          onDelete={isHRD ? handleDelete : null}
        />
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal} //  Gunakan fungsi close modal
        title={selectedKaryawan ? "Edit Karyawan" : "Tambah Karyawan"}
        size="xl" //  Mungkin perlu modal lebih besar untuk form
      >
        {/*  Pastikan form memiliki 'enctype' (meski tidak wajib untuk FormData via JS) */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/*  START: Bagian baru untuk upload foto & preview */}
          <div className="col-span-1 md:col-span-2 space-y-2 p-2 border-b">
            <label className="block text-sm font-medium">Foto Profil</label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Preview Image */}
              <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border flex-shrink-0">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FaUserCircle className="text-gray-400 w-16 h-16" />
                )}
              </div>
              {/* File Input */}
              <Input
                type="file"
                name="foto_profil"
                onChange={handleFileChange}
                accept="image/png, image/jpeg, image/jpg"
                className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none"
              />
            </div>
          </div>
          {/*  END: Bagian baru */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[50vh] overflow-y-auto p-2">
            {Object.keys(initialFormData).map((key) => {
              //  Sembunyikan field foto_profil dari looping
              if (key === "user_id" || key === "foto_profil") return null;
              
              if (key === "jabatan_id") {
                return (
                  <div key={key}>
                    <label className="block text-sm font-medium capitalize">
                      Jabatan
                    </label>
                    <Select
                      options={jabatanOptions}
                      value={
                        jabatanOptions.find(
                          (opt) => opt.value === formData.jabatan_id
                        ) || null
                      }
                      onChange={(selected) =>
                        setFormData({
                          ...formData,
                          jabatan_id: selected ? selected.value : null,
                        })
                      }
                      placeholder="Pilih Jabatan..."
                      isClearable
                    />
                  </div>
                );
              }

              return (
                <div key={key}>
                  <label className="block text-sm font-medium capitalize">
                    {key.replace(/_/g, " ")}
                  </label>
                  <Input
                    type={getInputType(key)}
                    name={key}
                    value={formData[key] || ""}
                    onChange={handleChange}
                    disabled={selectedKaryawan && key === "nip"}
                    required={
                      key === "nip" || key === "nama_lengkap" || key === "nik" || key == "profesi"
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-4 border-t">
            <Button
              type="button"
              variant="secondary"
              onClick={closeModal} //  Gunakan fungsi close modal
            >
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