import pool from '../config/db.js';

export const getAllLembur = async () => {
    const result = await pool.query(`
        SELECT pl.id, pl.nip, k.nama_lengkap, pl.tanggal_pengajuan, pl.tanggal_lembur,
        pl.jam_mulai, pl.jam_selesai, pl.kegiatan, pl.tipe_lembur, pl.ditugaskan_oleh,
        pl.status, pl.approved_by
        FROM pengajuan_lembur pl
        LEFT JOIN karyawan k ON pl.nip = k.nip
        ORDER BY pl.tanggal_pengajuan DESC
    `);
    return result.rows;
};

export const getLemburById = async (id) => {
    const result = await pool.query(`
        SELECT pl.id, pl.nip, k.nama_lengkap, pl.tanggal_pengajuan, pl.tanggal_lembur,
        pl.jam_mulai, pl.jam_selesai, pl.kegiatan, pl.tipe_lembur, pl.ditugaskan_oleh,
        pl.status, pl.approved_by
        FROM pengajuan_lembur pl
        LEFT JOIN karyawan k ON pl.nip = k.nip
        WHERE pl.id = $1
    `, [id]);
    return result.rows[0];
};

export const createLembur = async ({
    nip,
    tanggal_pengajuan,
    tanggal_lembur,
    jam_mulai,
    jam_selesai,
    kegiatan,
    tipe_lembur,
    ditugaskan_oleh
}) => {

    const result = await pool.query(`
        INSERT INTO pengajuan_lembur 
        (nip, tanggal_pengajuan, tanggal_lembur, jam_mulai, jam_selesai, kegiatan, tipe_lembur, ditugaskan_oleh)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
    `, [
        nip,
        tanggal_pengajuan,
        tanggal_lembur,
        jam_mulai,
        jam_selesai,
        kegiatan,
        tipe_lembur,
        ditugaskan_oleh || null
    ]);

    return result.rows[0];
};

export const updateLembur = async (id, data) => {
    const fields = [];
    const values = [];
    let index = 1;

    for (const key in data) {
        if (data[key] !== undefined) {
            fields.push(`${key} = $${index}`);
            values.push(data[key]);
            index++;
        }
    }

    values.push(id);

    const result = await pool.query(`
        UPDATE pengajuan_lembur
        SET ${fields.join(', ')}
        WHERE id = $${index}
        RETURNING *
    `, values);

    return result.rows[0];
};


export const deleteLembur = async (id) => {
    const result = await pool.query(`
        DELETE FROM pengajuan_lembur
        WHERE id = $1
        RETURNING *
        `, [id]);
        return result.rows[0];
}