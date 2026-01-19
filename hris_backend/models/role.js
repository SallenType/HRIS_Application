import pool from "../config/db.js";

export const getAllRoles = async ()=> {
    const result = await pool.query("SELECT * FROM roles ORDER BY id ASC");
    return result.rows;
};

export const getRoleById = async (id) => {
    const result = await pool.query("SELECT * FROM roles WHERE id = $1", [id])
    return result.rows[0];
};

export const createRole = async (nama_role) => {
    const result = await pool.query(
        "INSERT INTO roles (nama_role) VALUES ($1) RETURNING *",
        [nama_role]
    );
    return result.rows[0];
};

export const updateRole = async (id, nama_role) => {
    const result = await pool.query(
        "UPDATE roles SET nama_role = $1 WHERE id = $2 RETURNING *",
        [nama_role, id]
    )
    return result.rows[0];
};

export const deleteRole = async (id) => {
    const result = await pool.query(
        "DELETE FROM roles WHERE id = $1 RETURNING *",
        [id]
    );
    return result.rows[0]
};