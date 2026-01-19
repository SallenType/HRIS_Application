import pool from '../config/db.js'

export const getAllDepartemen = async () => {
    const result = await pool.query(
        'SELECT id, nama_departemen, jenis_departemen FROM departemen ORDER BY id ASC'
    );
    return result.rows;
};

export const getDepartemenById = async (id) => {
    const result = await pool.query(
        'SELECT id, nama_departemen, jenis_departemen FROM departemen WHERE id = $1',
        [id]
    );
    return result.rows[0];
}; 


export const createDepartemen = async (nama_departemen, jenis_departemen) => {
    const result = await pool.query(
        'INSERT INTO departemen (nama_departemen, jenis_departemen) VALUES ($1, $2) RETURNING *',
        [nama_departemen, jenis_departemen]
    );
    return result.rows[0];
};

export const updateDepartemen = async (id, nama_departemen, jenis_departemen) => {
    const result = await pool.query(
        'UPDATE departemen SET nama_departemen = $1, jenis_departemen = $2 WHERE id = $3 RETURNING *',
        [nama_departemen, jenis_departemen, id]
    );
    return result.rows[0];
};

export const deleteDepartemen = async (id) => {
    const result = await pool.query(
        'DELETE FROM departemen WHERE id = $1 RETURNING *',
        [id]
    );
    return result.rows[0];
};
