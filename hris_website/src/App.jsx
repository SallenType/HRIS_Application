import { Routes, Route, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Roles from "./pages/Roles";
import Departemen from "./pages/Departemen";
import Jabatan from "./pages/Jabatan";
import Karyawan from "./pages/Karyawan";
import PelaporanAbsensi from "./pages/PelaporanAbsensi";
import PelaporanCuti from "./pages/PelaporanCuti";
import PelaporanLembur from "./pages/PelaporanLembur";
import LevelJabatan from "./pages/LevelJabatan";
import Penggajian from "./pages/Penggajian";
import Topbar from "./components/Topbar";
import ProfilePage from "./pages/ProfilePage";
import ProtectRoute from "./components/ProtectRoute";
import UnauthorizedPage from "./components/UnauthorizedPage";
import AuditLog from "./pages/AuditLog";

export default function App() {
  const location = useLocation();
  const showSidebar = location.pathname !== "/login";

  if (!showSidebar) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
      </Routes>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar - Selalu di kiri dan fixed */}
      <Sidebar />

      {/* Konten Utama - Bergeser ke kanan di layar besar */}
      <div className="flex-1 lg:ml-64">
        {/* Topbar - Selalu di atas konten utama */}
        <Topbar />

        {/* Konten Halaman */}
        <div className="p-4 sm:p-6">
          <Routes>
            <Route path="/" element={<ProtectRoute><Dashboard /></ProtectRoute>} />
            <Route path="/karyawan" element={<ProtectRoute><Karyawan /></ProtectRoute>} />
            <Route path="/users" element={<ProtectRoute allowedRoles={["HRD"]}><Users /></ProtectRoute>}/>
            <Route path="/roles" element={<ProtectRoute allowedRoles={["HRD"]}><Roles /></ProtectRoute>}/>
            <Route path="/jabatan" element={<ProtectRoute><Jabatan /></ProtectRoute>} />
            <Route path="/departemen" element={<ProtectRoute><Departemen /></ProtectRoute>} />
            <Route path="/lvjabatan" element={<ProtectRoute><LevelJabatan /></ProtectRoute>} />
            <Route path="/absensi" element={<ProtectRoute><PelaporanAbsensi /></ProtectRoute>} />
            <Route path="/cuti" element={<ProtectRoute><PelaporanCuti /></ProtectRoute>} />
            <Route path="/lembur" element={<ProtectRoute><PelaporanLembur /></ProtectRoute>} />
            <Route path="/penggajian" element={<ProtectRoute><Penggajian /></ProtectRoute>} />
            <Route path="/profile" element={<ProtectRoute><ProfilePage /></ProtectRoute>} />
            <Route path="/audit-log" element={<ProtectRoute><AuditLog/> </ProtectRoute>} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}