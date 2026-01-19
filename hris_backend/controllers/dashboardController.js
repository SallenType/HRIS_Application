// controllers/dashboardController.js
import pool from "../config/db.js";

export const getDashboardStats = async (req, res) => {
  try {
    const karyawanRes = await pool.query(
      "SELECT COUNT(*) FROM karyawan WHERE status_kepegawaian='Aktif'"
    );
    const departemenRes = await pool.query(
      "SELECT COUNT(*) FROM departemen"
    );
    const jabatanRes = await pool.query(
      "SELECT COUNT(*) FROM jabatan"
    );
    const lvJabatanRes = await pool.query(
        "SELECT COUNT(*) FROM level_jabatan"
    );
    const usersRes = await pool.query(
        "SELECT COUNT(*) FROM users"
    );
    const rolesRes = await pool.query(
        "SELECT COUNT(*) FROM roles"
    );
    const absensiRes = await pool.query(
        "SELECT COUNT(*) FROM absensi"
    );
    const cutiRes = await pool.query(
        "SELECT COUNT(*) FROM pengajuan_cuti"
    );
    const lemburRes = await pool.query(
        "SELECT COUNT(*) FROM pengajuan_lembur"
    );

    res.status(200).json({
      karyawanAktif: parseInt(karyawanRes.rows[0].count),
      totalDepartemen: parseInt(departemenRes.rows[0].count),
      totalJabatan: parseInt(jabatanRes.rows[0].count),
      totalLvJabatan: parseInt(lvJabatanRes.rows[0].count),
      totalUser: parseInt(usersRes.rows[0].count),
      totalRole: parseInt(rolesRes.rows[0].count),
      totalAbsensi: parseInt(absensiRes.rows[0].count),
      totalCuti: parseInt(cutiRes.rows[0].count),
      totalLembur: parseInt(lemburRes.rows[0].count),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

export const getAbsensiBulanan = async (year, month) => {
  const result = await pool.query(`
    SELECT 
        tanggal,
        COUNT(*) AS total
    FROM absensi
    WHERE EXTRACT(YEAR FROM tanggal) = $1
      AND EXTRACT(MONTH FROM tanggal) = $2
    GROUP BY tanggal
    ORDER BY tanggal ASC
  `, [parseInt(year), parseInt(month)]); // pastikan angka
  return result.rows;
};



export const absensiBulanan = async (req, res) => {
    try{
      const {month} =req.query;
      if(!month) return res.status(400).json({message: "Bulan wajib diisi dalam format YYYY-MM"});
      const [year, monthNum] = month.split('-');

      const data = await getAbsensiBulanan(year, monthNum);

      res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
  };