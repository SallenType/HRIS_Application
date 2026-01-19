// models/Karyawan.js
import pool from '../config/db.js';

export const getKaryawanProfileByNip = async (nip) => {
  const result = await pool.query(`
    SELECT
        k.nip, k.nama_lengkap, k.nik, k.profesi, k.sip, k.masa_berlaku_sip,
        k.handphone, k.email, k.tanggal_lahir, k.jenis_kelamin, k.alamat,
        k.tanggal_masuk, k.status_kepegawaian,
        d.nama_departemen,
        l.nama_level AS nama_jabatan,
        a.nama_lengkap as nama_atasan,
        k.foto_profil -- 💡 TAMBAHKAN INI
    FROM karyawan k
    LEFT JOIN jabatan j ON k.jabatan_id = j.id
    LEFT JOIN departemen d ON j.departemen_id = d.id
    LEFT JOIN level_jabatan l ON j.level_jabatan_id = l.id
    LEFT JOIN karyawan a ON k.atasan_nip = a.nip
    WHERE k.nip = $1
  `, [nip]);
  return result.rows[0];
};

export const getAllKaryawan = async () => {
  const result = await pool.query(`
    SELECT k.*, j.id as jabatan_id, j.departemen_id, l.nama_level, u.email as user_email, a.nama_lengkap as atasan_nama
    -- k.* sudah termasuk foto_profil, jadi ini aman. 
    -- Jika ingin eksplisit:
    -- SELECT k.nip, k.nama_lengkap, ..., k.foto_profil, j.id as ...
    FROM karyawan k
    LEFT JOIN jabatan j ON k.jabatan_id = j.id
    LEFT JOIN level_jabatan l ON j.level_jabatan_id = l.id
    LEFT JOIN users u ON k.user_id = u.id
    LEFT JOIN karyawan a ON k.atasan_nip = a.nip
    ORDER BY k.nip ASC
  `);
  return result.rows;
}

export const getKaryawanByNip = async (nip) => {
  const result = await pool.query(`
    SELECT * FROM karyawan WHERE nip = $1 -- 💡 SELECT * sudah termasuk foto_profil
  `, [nip]);
  return result.rows[0];
};

export const createKaryawan = async (data) => {
  const {
    nip, nama_lengkap, nik, profesi, sip, masa_berlaku_sip,
    handphone, email, tanggal_lahir, jenis_kelamin, alamat,
    tanggal_masuk, status_kepegawaian, gaji_pokok, jabatan_id,
    user_id = null, atasan_nip,
    foto_profil
  } = data;

  const result = await pool.query(`
    INSERT INTO karyawan 
    (nip, nama_lengkap, nik, profesi, sip, masa_berlaku_sip, handphone, email, tanggal_lahir, jenis_kelamin, alamat, tanggal_masuk, status_kepegawaian, gaji_pokok, jabatan_id, user_id, atasan_nip, foto_profil) -- 💡 TAMBAHKAN kolom
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16, $17, $18) -- 💡 TAMBAHKAN $18
    RETURNING *
  `, [
    nip, nama_lengkap, nik, profesi, sip, masa_berlaku_sip, handphone, email, tanggal_lahir,
    jenis_kelamin, alamat, tanggal_masuk, status_kepegawaian, gaji_pokok, jabatan_id = null, user_id,
    atasan_nip || null,
    foto_profil || null
  ]);
  return result.rows[0];
}

export const updateKaryawan = async (nip, data) => {
  const {
    nama_lengkap, nik, profesi, sip, masa_berlaku_sip,
    handphone, email, tanggal_lahir, jenis_kelamin, alamat,
    tanggal_masuk, status_kepegawaian, gaji_pokok, jabatan_id,
    user_id, atasan_nip,
    foto_profil // 💡 TAMBAHKAN INI
  } = data;

  const result = await pool.query(`
    UPDATE karyawan SET
    nama_lengkap=$1, nik=$2, profesi=$3, sip=$4, masa_berlaku_sip=$5,
    handphone=$6, email=$7, tanggal_lahir=$8, jenis_kelamin=$9, alamat=$10,
    tanggal_masuk=$11, status_kepegawaian=$12, gaji_pokok=$13,
    jabatan_id=$14, user_id=$15, atasan_nip=$16,
    foto_profil=$17
    WHERE nip=$18
    RETURNING *
  `, [
    nama_lengkap, nik, profesi, sip, masa_berlaku_sip,
    handphone, email, tanggal_lahir, jenis_kelamin, alamat,
    tanggal_masuk, status_kepegawaian, gaji_pokok, jabatan_id,
    user_id, atasan_nip,
    foto_profil, // 💡 TAMBAHKAN INI
    nip
  ]);
  return result.rows[0];
};

export const deleteKaryawan = async (nip) => {
  // Tidak perlu diubah
  const result = await pool.query(`
    DELETE FROM karyawan WHERE nip = $1 RETURNING *
  `, [nip]);
  return result.rows[0];
};

export const updateMyProfile = async (nip, data) => {
  return pool.query(
    `
    UPDATE karyawan 
    SET 
        nama_lengkap = $1,
        alamat = $2,
        handphone = $3,
        foto_profil = COALESCE($4, foto_profil)
    WHERE nip = $5
    RETURNING *;
    `,
    [
      data.nama_lengkap,
      data.alamat,
      data.handphone,
      data.foto_profil,
      nip
    ]
  ).then(res => res.rows[0]);
};

