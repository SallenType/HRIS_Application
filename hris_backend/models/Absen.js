import pool from '../config/db.js';

export const getAllAbsen = async () => {
    const result = await pool.query(`
        SELECT a.id, a.nip, k.nama_lengkap, a.tanggal, a.jam_masuk, a.jam_keluar, a.menit_terlambat,
        a.foto_absensi, a.status_absensi, a.similarity_score, a.lokasi_absensi
        FROM absensi a
        LEFT JOIN karyawan k ON a.nip = k.nip
        ORDER BY a.tanggal DESC
        `);
        return result.rows;
}

export const getAbsensiById = async (id) => {
    const result = await pool.query(`
        SELECT a.id, a.nip, k.nama_lengkap,a.tanggal, a.jam_masuk, a.jam_keluar, a.menit_terlambat
        FROM absensi a
        LEFT JOIN karyawan k ON a.nip = k.nip
        WHERE a.id = $1
        `, [id]);
        return result.rows[0];
}

export const createAbsen = async (data) => {
    // Update fungsi ini untuk menerima semua kolom baru
    const { 
        nip, tanggal, jam_masuk, jam_keluar = null, menit_terlambat = null,
        foto_absensi, status_absensi, similarity_score, lokasi_absensi 
    } = data;

    const result = await pool.query(`
        INSERT INTO absensi 
        (nip, tanggal, jam_masuk, jam_keluar, menit_terlambat, foto_absensi, status_absensi, similarity_score, lokasi_absensi)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
    `, [
        nip, tanggal, jam_masuk, jam_keluar, menit_terlambat,
        foto_absensi, status_absensi, similarity_score, lokasi_absensi
    ]);
    return result.rows[0];
};

export const findTodaysClockIn = async (nip) => {
    const result = await pool.query(`
        SELECT * FROM absensi
        WHERE nip = $1 AND tanggal = CURRENT_DATE AND jam_keluar IS NULL
        ORDER BY jam_masuk DESC
        LIMIT 1
    `, [nip]);
    return result.rows[0];
};

export const updateAbsen = async (id, data) => {
    // Sedikit modifikasi untuk lebih fleksibel
    const fields = Object.keys(data);
    const values = Object.values(data);
    
    // Membuat bagian SET dari query secara dinamis
    const setString = fields.map((field, index) => `${field} = $${index + 1}`).join(', ');

    const result = await pool.query(`
        UPDATE absensi
        SET ${setString}
        WHERE id = $${fields.length + 1}
        RETURNING *
    `, [...values, id]);
    return result.rows[0];
};


export const deleteAbsen = async (id) => {
    const result = await pool.query(`
        DELETE FROM absensi
        WHERE id = $1
        RETURNING *
        `, [id]);
        return result.rows[0];
}