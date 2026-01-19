import React from "react";
import { ShieldAlert } from "lucide-react"; // ikon biar keren (opsional)

const UnauthorizedPage = () => {
  const role = localStorage.getItem("role");

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
      <ShieldAlert size={64} className="text-red-500 mb-4" />
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Akses Ditolak</h1>
      <p className="text-gray-600 mb-4">
        Maaf, role Anda (<b>{role}</b>) tidak memiliki izin untuk mengakses halaman ini.
      </p>
      <a
        href="/"
        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
      >
        Kembali ke Dashboard
      </a>
    </div>
  );
};

export default UnauthorizedPage;
