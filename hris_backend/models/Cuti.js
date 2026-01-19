import pool from '../config/db.js';

export const getAllCuti = async () => {
    const result = await pool.query(`
        SELECT pc.id, pc.nip, k.nama_lengkap, pc.tanggal_pengajuan, pc.tanggal_mulai, pc.tanggal_selesai,
        pc.alasan, pc.status, pc.approved_by
        FROM pengajuan_cuti pc
        LEFT JOIN karyawan k ON pc.nip = k.nip
        ORDER BY pc.tanggal_pengajuan DESC
        `);
        return result.rows;
}

export const getCutiById = async (id) => {
    const result = await pool.query(`
        SELECT pc.id, pc.nip, k.nama_lengkap, pc.tanggal_pengajuan, pc.tanggal_mulai, pc.tanggal_selesai,
        pc.alasan, pc.status, pc.approved_by
        FROM pengajuan_cuti pc
        LEFT JOIN karyawan k ON pc.nip = k.nip
        WHERE pc.id = $1
        `, [id]);
        return result.rows[0];
}

export const createCuti = async (nip, tanggal_pengajuan, tanggal_mulai, tanggal_selesai, alasan) => {
    const result = await pool.query(`
        INSERT INTO pengajuan_cuti (nip, tanggal_pengajuan, tanggal_mulai, tanggal_selesai, alasan)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `, [nip, tanggal_pengajuan, tanggal_mulai, tanggal_selesai, alasan]);
        return result.rows[0];
}

export const updateCuti = async (id, tanggal_mulai, tanggal_selesai, alasan, status, approved_by) => {
    const result = await pool.query(`
        UPDATE pengajuan_cuti
        SET tanggal_mulai = $1, tanggal_selesai = $2,
        alasan = $3, status = $4, approved_by = $5
        WHERE id = $6
        RETURNING *
        `, [tanggal_mulai, tanggal_selesai, alasan, status, approved_by, id]);
        return result.rows[0];
}

export const deleteCuti = async (id) => {
    const result = await pool.query(`
        DELETE FROM pengajuan_cuti
        WHERE id = $1
        RETURNING *
        `, [id]);
        return result.rows[0];
}