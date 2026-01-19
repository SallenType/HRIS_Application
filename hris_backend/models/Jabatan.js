import pool from '../config/db.js'

export const getAllJabatan = async () => {
  const result = await pool.query(`
    SELECT 
      j.id,
      j.departemen_id,
      j.level_jabatan_id,
      d.nama_departemen,
      l.nama_level
    FROM jabatan j
    JOIN departemen d ON j.departemen_id = d.id
    JOIN level_jabatan l ON j.level_jabatan_id = l.id
    ORDER BY j.id ASC
  `);
  return result.rows;
};


export const getJabatanById = async (id) => {
  const result = await pool.query(`
    SELECT 
      j.id,
      j.departemen_id,
      j.level_jabatan_id,
      d.nama_departemen,
      l.nama_level
    FROM jabatan j
    JOIN departemen d ON j.departemen_id = d.id
    JOIN level_jabatan l ON j.level_jabatan_id = l.id
    WHERE j.id = $1
  `, [id]);
  return result.rows[0];
};


export const createJabatan = async ({departemen_id, level_jabatan_id}) => {
    const result = await pool.query(`
        INSERT INTO jabatan (departemen_id, level_jabatan_id) VALUES ($1, $2) RETURNING *
        `,
    [departemen_id, level_jabatan_id]);
    return result.rows[0];
        
};

export const updateJabatan = async (id, {departemen_id, level_jabatan_id}) => {
    const result = await pool.query(`
        UPDATE jabatan
        SET departemen_id = $1, level_jabatan_id = $2
        WHERE id = $3 RETURNING *
        `, [departemen_id, level_jabatan_id, id]);
        return result.rows[0];
}

export const deleteJabatan = async (id) => {
    const result = await pool.query(`
        DELETE FROM jabatan WHERE id = $1 RETURNING *
        `, [id]);
        return result.rows[0];
}