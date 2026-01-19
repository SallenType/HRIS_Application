import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { findByEmail, createUser, getUserPasswordHashByNip, updateUserPasswordByNip } from "../models/User.js";

export const register = async (req, res) => {
  try {
    const { nip, email, password, role_id } = req.body;

    const trimmedPassword = password.trim();
    const existingUser = await findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: "Email sudah terdaftar" });
    }

    const hashedPassword = await bcrypt.hash(trimmedPassword, 10);
    const newUser = await createUser(nip, email, hashedPassword, role_id);

    res.status(201).json({
      message: "Registrasi berhasil",
      user: {
        id: newUser.id,
        nip: newUser.nip,
        email: newUser.email,
        role_id: newUser.role_id,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, isMobile } = req.body; // tambahkan flag dari mobile

    const trimmedEmail = email ? email.trim() : '';
    const trimmedPassword = password ? password.trim() : '';

    if (!trimmedEmail || !trimmedPassword) {
      return res.status(400).json({ message: "Email dan password wajib diisi" });
    }

    const user = await findByEmail(trimmedEmail);
    if (!user) {
      return res.status(400).json({ message: "Email atau password salah" });
    }

    const isMatch = await bcrypt.compare(trimmedPassword, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: "Email atau password salah" });
    }

    // Ambil role
    const roleResult = await pool.query(
      "SELECT nama_role FROM roles WHERE id = $1",
      [user.role_id]
    );
    const roleName = roleResult.rows[0]?.nama_role || "Unknown";

    const karyawanResult = await pool.query(
      "SELECT nama_lengkap, foto_profil FROM karyawan WHERE nip = $1",
      [user.nip]
    );
    const { nama_lengkap, foto_profil } = karyawanResult.rows[0] || {};

    // 🚫 Web: blokir karyawan
    if (!isMobile && roleName.toLowerCase() === "karyawan") {
      return res.status(403).json({
        message:
          "Akses ditolak! Karyawan hanya dapat login melalui aplikasi mobile.",
      });
    }

    // 🧠 Bedakan durasi token
    const tokenPayload = {
      id: user.id,
      nip: user.nip,
      email: user.email,
      nama: nama_lengkap,
      role_id: user.role_id,
      role_name: roleName,
    };

    const tokenOptions = isMobile
      ? {} // 🔥 token permanen (tidak kadaluarsa)
      : { expiresIn: "1d" }; // 🧭 untuk web tetap 1 hari

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, tokenOptions);

    res.json({
      message: "Login berhasil",
      token,
      role: roleName,
      nip: user.nip,
      email: user.email,
      nama: nama_lengkap,
      foto_profil,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const changePassword = async (req, res) => {
    try {
        const nip = req.user?.nip; 
        const currentPassword = req.body.currentPassword ? req.body.currentPassword.trim() : '';
        const newPassword = req.body.newPassword ? req.body.newPassword.trim() : '';

        if (!nip) {
            return res.status(403).json({ message: "Akses ditolak: NIP tidak ditemukan di token." });
        }
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: "Password lama dan baru wajib diisi." });
        }

        const userData = await getUserPasswordHashByNip(nip);
        
        if (!userData) {
            return res.status(404).json({ message: "Data pengguna tidak ditemukan." });
        }

        const isMatch = await bcrypt.compare(currentPassword, userData.password_hash);

        if (!isMatch) {
            return res.status(401).json({ message: "Password lama salah. Gagal mengganti password." });
        }
        
        const isSameAsOld = await bcrypt.compare(newPassword, userData.password_hash);
        if (isSameAsOld) {
             return res.status(400).json({ message: "Password baru tidak boleh sama dengan password lama." });
        }

        const newHashedPassword = await bcrypt.hash(newPassword, 10);

        const updatedUser = await updateUserPasswordByNip(nip, newHashedPassword);

        return res.status(200).json({ 
            message: "✅ Password berhasil diperbarui.",
            user: { nip: updatedUser.nip, email: updatedUser.email }
        });

    } catch (err) {
        console.error("Error change password:", err);
        return res.status(500).json({ error: "Gagal memproses permintaan ganti password: " + err.message });
    }
};