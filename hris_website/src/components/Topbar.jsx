import React, { useEffect, useState, useRef } from "react";
import { FaBell, FaUserCircle, FaSearch, FaSignOutAlt, FaCog } from "react-icons/fa";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import api from "../services/api"; // [1] Impor instance API terpusat

const API_BASE_URL = "http://localhost:5000";

function Topbar({ onSearch }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // [2] Logika untuk menutup dropdown saat klik di luar
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

  // Map judul halaman
  const titles = {
    "/": "Dashboard", "/karyawan": "Karyawan", "/users": "Users",
    "/jabatan": "Jabatan", "/departemen": "Departemen", "/lvjabatan": "Level Jabatan",
    "/roles": "Roles", "/absensi": "Absensi", "/cuti": "Pengajuan Cuti",
    "/lembur": "Pengajuan Lembur", "/penggajian": "Penggajian", "/profile": "Profil Saya"
  };
  const title = titles[location.pathname] || "RSU Avisena";

  // Fetch data profil
  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const res = await api.get("/karyawan/me");
        setProfile(res.data.data);
      } catch (err) {
        console.error("Gagal ambil profil:", err);
        // Jika token tidak valid (misal 401 Unauthorized), logout paksa
        if (err.response && err.response.status === 401) {
            handleLogout(false); // Logout tanpa konfirmasi
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = async (confirm = true) => {
    const doLogout = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("nip");
      localStorage.removeItem("email");
      navigate("/login");
    };

    if (confirm) {
      const result = await Swal.fire({
        title: "Konfirmasi Logout",
        text: "Apakah Anda yakin ingin keluar dari sistem?",
        icon: "question",
        background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)", // abu lembut
        color: "#2d3748", // teks abu tua
        showCancelButton: true,
        confirmButtonText: "Ya, Logout",
        cancelButtonText: "Batal",
        reverseButtons: true,
        confirmButtonColor: "#1e3a8a", // biru tua elegan
        cancelButtonColor: "#64748b", // abu kebiruan lembut
        width: "380px",
        customClass: {
          popup: "rounded-2xl shadow-xl backdrop-blur-md border border-gray-200",
          title: "text-lg font-semibold text-gray-800",
          htmlContainer: "text-gray-600 text-center",
          confirmButton: "px-4 py-2 text-sm rounded-lg font-medium",
          cancelButton: "px-4 py-2 text-sm rounded-lg font-medium",
        },
        didOpen: () => {
          const popup = document.querySelector(".swal2-popup");
          if (popup) {
            popup.style.transform = "scale(0.9)";
            popup.style.opacity = "0";
            setTimeout(() => {
              popup.style.transition = "all 0.25s ease-out";
              popup.style.transform = "scale(1)";
              popup.style.opacity = "1";
            }, 10);
          }
        },
      });
      if (result.isConfirmed) {
        doLogout();
      }
    } else {
      doLogout();
    }
  };

  return (
    <div className="w-full h-16 flex items-center justify-between bg-white border-gray-200 border-b px-4 sm:px-6 shadow-sm sticky top-0 z-20">
      {/* Kiri: Judul Halaman */}
      <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
        {title}
      </h1>

      {/* Kanan: Notifikasi + Profil */}
      <div className="flex items-center gap-3 sm:gap-5">
        {/* Profil Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button onClick={() => setDropdownOpen(!isDropdownOpen)} className="flex items-center gap-2 cursor-pointer">
            {isLoading ? (
              <div className="w-20 h-5 bg-gray-200 rounded animate-pulse hidden sm:block"></div>
            ) : (
              <span className="text-gray-800 font-medium text-sm hidden sm:block">
                {profile ? profile.nama_lengkap : "Guest"}
              </span>
            )}
            <div className="w-9 h-9 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden">
              {profile?.foto_profil ? (
                <img 
                  src={`${API_BASE_URL}/${profile.foto_profil}`} 
                  alt="profil" 
                  className="w-full h-full object-cover" 
                />
              ) : (
                <FaUserCircle className="text-gray-500" size={24} />
              )}
            </div>
          </button>

          {/* Isi dropdown */}
          {isDropdownOpen && (
            <div
              className="absolute top-full right-0 mt-3 w-56 bg-white/70 backdrop-blur-xl border border-gray-200/60 
                        rounded-2xl shadow-2xl ring-1 ring-black/5 animate-dropdown-fade"
            >
              {/* Profil Header */}
              <div className="px-4 py-3 border-b border-gray-200/70">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-300 flex items-center justify-center">
                    {profile?.foto_profil ? (
                      <img
                        src={`${API_BASE_URL}/${profile.foto_profil}`}
                        alt="profil"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FaUserCircle className="text-gray-500" size={28} />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-800 text-sm truncate">
                      {profile?.nama_lengkap || "Guest"}
                    </span>
                    <span className="text-xs text-gray-500 truncate">
                      {profile?.email || "Tidak ada email"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="py-2">
                <Link
                  to="/profile"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100/60 
                            hover:text-blue-700 transition-all duration-200"
                >
                  <FaUserCircle /> Profil Saya
                </Link>
                <Link
                  to="/audit-log"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100/60 
                            hover:text-blue-700 transition-all duration-200"
                >
                  <FaCog /> Audit Log
                </Link>
              </div>

              {/* Logout */}
              <div className="border-t border-gray-200/70">
                <button
                  onClick={() => handleLogout()}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 
                            hover:text-red-700 transition-all duration-200"
                >
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Topbar;