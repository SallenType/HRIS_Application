import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaUserTie,
  FaUserShield,
  FaLayerGroup,
  FaUmbrellaBeach,
  FaMoneyBillWave,
  FaSignOutAlt,
  FaUserAlt,
  FaBriefcase,
  FaSitemap,
  FaCalendarCheck,
  FaClock,
  FaBars,
  FaTimes,
  FaChevronDown,
} from "react-icons/fa";
import Swal from "sweetalert2";
import logo from "../assets/logo.png";

function Sidebar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(null);

  const toggleSection = (section) => {
    setActiveSection(activeSection === section ? null : section);
  };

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
        background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        color: "#2d3748",
        showCancelButton: true,
        confirmButtonText: "Ya, Logout",
        cancelButtonText: "Batal",
        reverseButtons: true,
        confirmButtonColor: "#1e3a8a",
        cancelButtonColor: "#64748b",
        width: "380px",
        customClass: {
          popup: "rounded-2xl shadow-xl backdrop-blur-md border border-gray-200",
          title: "text-lg font-semibold text-gray-800",
          htmlContainer: "text-gray-600 text-center",
          confirmButton: "px-4 py-2 text-sm rounded-lg font-medium",
          cancelButton: "px-4 py-2 text-sm rounded-lg font-medium",
        },
      });
      if (result.isConfirmed) {
        doLogout();
      }
    } else {
      doLogout();
    }
  };

  const menuSections = [
    {
      id: "dashboard",
      title: "Dashboard",
      items: [{ to: "/", icon: <FaTachometerAlt />, label: "Overview" }],
    },
    {
      id: "master",
      title: "Master Data",
      items: [
        { to: "/karyawan", icon: <FaUserTie />, label: "Karyawan" },
        { to: "/jabatan", icon: <FaBriefcase />, label: "Jabatan" },
        { to: "/departemen", icon: <FaSitemap />, label: "Departemen" },
        { to: "/lvjabatan", icon: <FaLayerGroup />, label: "Level Jabatan" },
      ],
    },
    {
      id: "user",
      title: "User Management",
      items: [
        { to: "/users", icon: <FaUserAlt />, label: "Users" },
        { to: "/roles", icon: <FaUserShield />, label: "Roles" },
      ],
    },
    {
      id: "kehadiran",
      title: "Kehadiran",
      items: [
        { to: "/absensi", icon: <FaCalendarCheck />, label: "Absensi" },
        { to: "/cuti", icon: <FaUmbrellaBeach />, label: "Pengajuan Cuti" },
        { to: "/lembur", icon: <FaClock />, label: "Pengajuan Lembur" },
      ],
    },
  ];

  const renderMenuSection = (section) => (
    <div key={section.id} className="mb-2">
      <button
        onClick={() => toggleSection(section.id)}
        className="flex items-center justify-between w-full px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-lg transition-colors duration-200"
      >
        <span className="flex items-center gap-3">
          <span className="text-blue-500">{section.items[0].icon}</span>
          {section.title}
        </span>
        <FaChevronDown
          className={`transform transition-transform duration-200 ${
            activeSection === section.id ? "rotate-180" : ""
          } text-gray-400 text-xs`}
        />
      </button>
      
      <div
        className={`overflow-hidden transition-all duration-300 ${
          activeSection === section.id ? "max-h-96" : "max-h-0"
        }`}
      >
        <div className="py-2 space-y-1">
          {section.items.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-12 py-2.5 text-sm rounded-lg mx-2 transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-200"
                    : "text-gray-600 hover:bg-blue-50 hover:text-blue-600 hover:translate-x-1"
                }`
              }
              onClick={() => setIsOpen(false)}
            >
              <span className="text-base">{icon}</span>
              <span className="font-medium">{label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-3 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-300 transition-all duration-300"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <FaTimes className="text-lg" /> : <FaBars className="text-lg" />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-screen w-65 bg-gradient-to-b from-white to-gray-50 text-gray-800 flex flex-col justify-between shadow-2xl border-r border-gray-100 transform transition-transform duration-300 z-40
        ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        {/* Header */}
        <div className="flex-1 overflow-y-auto">
          <div className="flex items-center gap-3 p-6 border-b border-gray-200 bg-gradient-to-r from-white to-blue-50">
            <img src={logo} alt="Logo Avisena" className="w-10 h-10 drop-shadow-sm" />
            <div>
              <h1 className="text-xl font-bold text-gray-800">RSU Avisena</h1>
              <p className="text-xs text-gray-500 mt-1">Human Resource System</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-1">
            {menuSections.map(renderMenuSection)}
          </nav>
        </div>

        {/* Footer - Logout */}
        <div className="p-6 border-t border-gray-200 bg-white">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm rounded-xl bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold shadow-lg shadow-red-200 hover:shadow-xl hover:shadow-red-300 hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-[1.02]"
          >
            <FaSignOutAlt className="text-base" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}

export default Sidebar;