import multer from 'multer';
import path from 'path';
import fs from 'fs'; // ⬅️ Tambahkan ini untuk bisa buat folder otomatis
import { fileURLToPath } from 'url';

// Dapatkan __dirname di ES Module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Tentukan lokasi penyimpanan
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // 🧩 Ubah tujuan ke folder uploads/profiles
    const uploadPath = path.join(__dirname, '../uploads/profiles');

    // ✅ Buat folder kalau belum ada
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Buat nama file unik: fieldname-timestamp.extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

// Filter file (hanya izinkan gambar)
const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === 'image/jpeg' ||
    file.mimetype === 'image/png' ||
    file.mimetype === 'image/jpg'
  ) {
    cb(null, true);
  } else {
    cb(new Error('Format file tidak didukung! Hanya .jpg, .jpeg, .png'), false);
  }
};

// Buat instance multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1024 * 1024 * 5, // Batas 5MB
  },
  fileFilter: fileFilter,
});

export default upload;
