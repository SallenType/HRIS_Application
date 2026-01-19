import  express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';


import authRoutes from './routes/auth.js'
import roleRoutes from './routes/role.js'
import userRoutes from './routes/user.js'
import departemenRoutes from './routes/departemen.js'
import levelRoutes from './routes/level.js'
import jabatanRoutes from './routes/jabatan.js'
import karyawanRoutes from './routes/karyawan.js'
import absenRoutes from './routes/absensi.js'
import cutiRoutes from './routes/cuti.js'
import lemburRoutes from './routes/lembur.js'
import dashboardRoute from './routes/dashboard.js'
import auditRoutes from './routes/audit.js';
import exportRoutes from './routes/export.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const app = express();

//middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.get('/', (req, res) => {
    res.send("HRIS API IS RUNNING");
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

//rooutes
app.use('/api/auth', authRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departemen', departemenRoutes);
app.use('/api/level', levelRoutes);
app.use('/api/jabatan', jabatanRoutes);
app.use('/api/karyawan', karyawanRoutes);
app.use('/api/absensi', absenRoutes);
app.use('/api/cuti', cutiRoutes);
app.use('/api/lembur', lemburRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/export-db', exportRoutes);

//data untuk frontend
app.use('/api/dashboard', dashboardRoute);


//server
const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log(`server running on port ${port}`);
});