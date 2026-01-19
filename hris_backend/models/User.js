import pool from '../config/db.js'

export const getAllUsers = async () => {
    const result = await pool.query(
        `SELECT u.id, u.nip, u.email, u.role_id, r.nama_role, u.created_at
         FROM users u
         LEFT JOIN roles r on u.role_id = r.id
         ORDER BY u.id ASC`
    );
    return result.rows;
};

export const getUserById = async (id) => {
    const result = await pool.query(
        `SELECT u.id, u.nip, u.email, u.role_id, r.nama_role, u.created_at
         FROM users u
         LEFT JOIN roles r ON u.role_id = r.id
         WHERE u.id = $1`,
        [id]
    );
    return result.rows[0];
};

export const createUser = async (nip ,email, hashedPassword, roleId = 1) => {
    const result = await pool.query(
        'INSERT INTO users (nip ,email, password_hash, role_id) VALUES ($1, $2, $3, $4) RETURNING *',
        [nip, email, hashedPassword, roleId]
    );
    return result.rows[0];
};

export const updateUser = async (id, nip, email, hashedPassword, roleId) => {
    if (hashedPassword) {
        const result = await pool.query(
            'UPDATE users SET nip = $1, email = $2, password_hash = $3, role_id = $4 WHERE id = $5 RETURNING *',
            [nip, email, hashedPassword, roleId, id]
        );
        return result.rows[0];
    } else {
        const result = await pool.query(
            'UPDATE users SET nip = $1, email = $2, role_id = $3 WHERE id = $4 RETURNING *',
            [nip, email, roleId, id]
        );
        return result.rows[0];
    }
};


export const deleteUser = async (id) => {
    const result = await pool.query(
        `DELETE FROM users WHERE id = $1 RETURNING *`,
        [id]
    )
    return result.rows[0]
};

// untuk auth login dan register (findByEmail & createUser)
export const findByEmail = async (email) => {
    const result = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
    );
    return result.rows[0];
};


export const updateKaryawanUserIdByNip = async (nip, userId) => {
  const result = await pool.query(
    `UPDATE karyawan SET user_id = $1 WHERE nip = $2 RETURNING *`,
    [userId, nip]
  );
  return result.rows[0];
};

export const getUserPasswordHashByNip = async (nip) => {
    const result = await pool.query(
        `SELECT id, password_hash, nip
         FROM users
         WHERE nip = $1`,
        [nip]
    );
    return result.rows[0];
};

export const updateUserPasswordByNip = async (nip, newHashedPassword) => {
    const result = await pool.query(
        `UPDATE users
         SET password_hash = $1
         WHERE nip = $2
         RETURNING id, nip, email, role_id`, // return data sensitif minimum
        [newHashedPassword, nip]
    );
    return result.rows[0];
};