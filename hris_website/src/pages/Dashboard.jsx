import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Users,
  CalendarDays,
  UserCog,
  Building2,
  Briefcase,
  Layers,
  Shield,
  Clock4,
  Coffee,
  Zap,
} from "lucide-react";
import ExportDatabaseButton from "../components/ExportDataButton";
import { ResponsiveLine } from "@nivo/line";

const API_URL = "http://localhost:5000/api/dashboard";

function Dashboard() {
  const [stats, setStats] = useState({
    karyawanAktif: 0,
    totalDepartemen: 0,
    totalJabatan: 0,
    totalLvJabatan: 0,
    totalUser: 0,
    totalRole: 0,
    totalAbsensi: 0,
    totalCuti: 0,
    totalLembur: 0,
  });
  const [loading, setLoading] = useState(true);
  const [selectMonth, setSelectMonth] = useState("2025-01");
  const [chartData, setChartData] = useState([]);

  // Fetch statistik dashboard
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(API_URL, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        setStats(res.data);
      } catch (err) {
        console.error("Error fetching dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Fetch data absensi bulanan
  useEffect(() => {
    const fetchChart = async () => {
      try {
        const res = await axios.get(`${API_URL}/absensi-bulanan?month=${selectMonth}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });

        const formatted = res.data.map((row) => ({
          x: row.tanggal.slice(0, 10), // ambil YYYY-MM-DD saja
          y: Number(row.total),
        }));

        setChartData([
          {
            id: "Absensi",
            data: formatted,
          },
        ]);
      } catch (err) {
        console.error("Error loading chart:", err);
        setChartData([]);
      }
    };
    fetchChart();
  }, [selectMonth]);


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="animate-spin h-10 w-10 rounded-full border-4 border-blue-400 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-500 text-sm">Memuat data dashboard...</p>
        </div>
      </div>
    );
  }

  // Kartu utama
  const mainCards = [
    {
      title: "Karyawan Aktif",
      value: stats.karyawanAktif,
      icon: <Users size={36} />,
      color: "from-blue-500 to-blue-400",
    },
    {
      title: "Total Kehadiran",
      value: stats.totalAbsensi,
      icon: <CalendarDays size={36} />,
      color: "from-teal-400 to-green-400",
    },
    {
      title: "Total User",
      value: stats.totalUser,
      icon: <UserCog size={36} />,
      color: "from-purple-400 to-indigo-400",
    },
  ];

  // Detail section
  const detailSections = [
    {
      name: "Organisasi",
      icon: <Building2 size={22} />,
      items: [
        { label: "Departemen", value: stats.totalDepartemen, icon: <Briefcase size={16} /> },
        { label: "Jabatan", value: stats.totalJabatan, icon: <Layers size={16} /> },
        { label: "Level Jabatan", value: stats.totalLvJabatan, icon: <Zap size={16} /> },
      ],
    },
    {
      name: "User & Sistem",
      icon: <Shield size={22} />,
      items: [
        { label: "Total User", value: stats.totalUser, icon: <UserCog size={16} /> },
        { label: "Total Role", value: stats.totalRole, icon: <Shield size={16} /> },
      ],
    },
    {
      name: "Kehadiran & Lembur",
      icon: <Clock4 size={22} />,
      items: [
        { label: "Total Absensi", value: stats.totalAbsensi, icon: <CalendarDays size={16} /> },
        { label: "Total Cuti", value: stats.totalCuti, icon: <Coffee size={16} /> },
        { label: "Total Lembur", value: stats.totalLembur, icon: <Zap size={16} /> },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br px-6 py-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">
            Dashboard HR System
          </h1>
          <p className="text-gray-600 mt-2 text-sm">
            Menampilkan ringkasan data dan aktivitas sistem HR
          </p>
        </header>

        {/* Kartu utama */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {mainCards.map((card, i) => (
            <div
              key={i}
              className={`p-6 rounded-2xl bg-gradient-to-r ${card.color} text-white shadow-md hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 ease-in-out`}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm opacity-80">{card.title}</p>
                  <p className="text-4xl font-semibold mt-1">{card.value}</p>
                </div>
                <div className="bg-white/20 p-3 rounded-2xl">{card.icon}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Detail Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {detailSections.map((section, index) => (
            <div
              key={index}
              className="backdrop-blur-lg bg-white/80 border border-blue-100 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 p-6"
            >
              <div className="flex items-center mb-5">
                <div className="text-blue-500 mr-3">{section.icon}</div>
                <h2 className="text-lg font-semibold text-gray-700">{section.name}</h2>
              </div>
              <ul className="space-y-3">
                {section.items.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex justify-between items-center border-b border-gray-100 pb-2"
                  >
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                      {item.icon}
                      {item.label}
                    </div>
                    <span className="font-semibold text-gray-800">{item.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Chart Absensi */}
        
        <div className="mt-10 bg-white/80 border border-blue-100 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-700">Grafik Absensi Bulanan</h2>
            <input
              type="month"
              value={selectMonth}
              onChange={(e) => setSelectMonth(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1 text-sm"
            />
          </div>

          {chartData.length === 0 || chartData[0].data.length === 0 ? (
            <p className="text-center text-gray-500">Tidak ada data bulan ini</p>
          ) : (
            <div style={{ height: 300 }}>
              <ResponsiveLine
                data={chartData}
                margin={{ top: 50, right: 50, bottom: 50, left: 60 }}
                xScale={{ type: "point" }}
                yScale={{ type: "linear", min: "auto", max: "auto", stacked: false }}
                axisBottom={{
                  tickRotation: -45,
                  legend: "Tanggal",
                  legendOffset: 36,
                  legendPosition: "middle",
                }}
                axisLeft={{
                  legend: "Total Kehadiran",
                  legendOffset: -40,
                  legendPosition: "middle",
                }}
                colors={{ scheme: "blue_green" }}
                pointSize={8}
                pointColor={{ theme: "background" }}
                pointBorderWidth={2}
                pointBorderColor={{ from: "serieColor" }}
                useMesh={true}
                tooltip={({ point }) => (
                  <div className="bg-white p-2 rounded shadow-md border">
                    <strong>{point.data.x}</strong>: {point.data.y}
                  </div>
                )}
                markers={chartData[0].data.map((d) => ({
                  axis: 'x',
                  value: d.x,
                  lineStyle: { stroke: '#ccc', strokeWidth: 1, strokeDasharray: '4 4' },
                }))}
              />

            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-12 bg-white/90 backdrop-blur-md rounded-2xl p-6 shadow-sm border border-blue-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <h3 className="text-gray-700 font-semibold">Sistem HR Management</h3>
            <p className="text-gray-500 text-sm">
              Mengelola{" "}
              <span className="font-semibold text-blue-600">
                {Object.values(stats).reduce((a, b) => a + b, 0).toLocaleString()}
              </span>{" "}
              data karyawan & sistem HR.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <ExportDatabaseButton />
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Aktif</span>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">Real-time</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default Dashboard;
