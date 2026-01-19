import pool from '../config/db.js';

export const getAllLevels = async () =>{
    const result = await pool.query(
        'SELECT id, nama_level FROM level_jabatan ORDER BY id ASC'
    );
    return result.rows;
};

export const getLevelById = async (id) => {
    const result = await pool.query(
        'SELECT id, nama_level FROM level_jabatan WHERE id = $1',
        [id]
    );
    return result.rows[0];
};



export const createLevel = async (nama_level) => {
    const result = await pool.query(
        'INSERT INTO level_jabatan (nama_level) VALUES ($1) RETURNING *',
        [nama_level]
    );
    return result.rows[0];
};

export const updateLevel = async (id, nama_level) => {
    const result = await pool.query(
        'UPDATE level_jabatan SET nama_level = $1 WHERE id = $2 RETURNING *',
        [nama_level, id]
    );
    return result.rows[0];
};

export const deleteLevel = async (id) => {
    const result = await pool.query(
        'DELETE FROM level_jabatan WHERE id = $1 RETURNING *',
        [id]
    );
    return result.rows[0];
};
