import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = "http://localhost:5000";

// Komponen Halaman Profil
function ProfilePage() {
    // State untuk menyimpan data profil, status loading, dan pesan error
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate(); // Hook untuk navigasi

    // Fungsionalitas pengambilan data tetap sama persis
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    setError('Otentikasi gagal. Silakan login kembali.');
                    setLoading(false);
                    navigate('/login');
                    return;
                }

                const api = axios.create({
                    baseURL: 'http://localhost:5000/api',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                const response = await api.get('/karyawan/me');
                setProfileData(response.data.data);

            } catch (err) {
                if (err.response) {
                    setError(err.response.data.message || 'Gagal mengambil data profil.');
                } else {
                    setError('Tidak dapat terhubung ke server. Pastikan server backend berjalan.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    // Tampilan saat data sedang dimuat
    if (loading) {
        return <div className="flex justify-center items-center h-screen bg-slate-50">Memuat profil...</div>;
    }

    // Tampilan jika terjadi error
    if (error) {
        return <div className="flex justify-center items-center h-screen bg-slate-50 text-red-600">{error}</div>;
    }

    // Tampilan jika tidak ada data
    if (!profileData) {
        return <div className="flex justify-center items-center h-screen bg-slate-50">Tidak ada data profil untuk ditampilkan.</div>;
    }
    
    // ====================================================================
    // BAGIAN TAMPILAN UTAMA (YANG DIUBAH)
    // ====================================================================
    return (
        <div className="bg-slate-100 min-h-screen font-sans">
            <div className="container mx-auto p-4 sm:p-6 lg:p-8">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    
                    {/* Header Profil */}
                    <div className="p-6 md:p-8 bg-white border-b border-slate-200">
                        <div className="flex flex-col sm:flex-row items-center gap-6">
                            <img 
                                className="w-28 h-28 rounded-full ring-4 ring-offset-2 ring-cyan-500 object-cover" // Tambahkan 'object-cover'
                                src={
                                profileData.foto_profil 
                                    ? `${API_BASE_URL}/${profileData.foto_profil}` 
                                    : `https://ui-avatars.com/api/?name=${encodeURIComponent(profileData.nama_lengkap)}&background=0e7490&color=fff&size=128&font-size=0.4`
                                } 
                                alt="Foto Profil" 
                            />
                            <div className="text-center sm:text-left">
                                <h1 className="text-3xl font-bold text-slate-800">{profileData.nama_lengkap}</h1>
                                
                                <p className="flex items-center justify-center sm:justify-start gap-2 text-lg text-cyan-600 font-semibold mt-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a2 2 0 00-2 2v1.5a.5.5 0 01-1 0V4a4 4 0 018 0v1.5a.5.5 0 01-1 0V4a2 2 0 00-2-2z" clipRule="evenodd" /><path d="M4 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V8zm2-1a1 1 0 00-1 1v8a1 1 0 001 1h8a1 1 0 001-1V8a1 1 0 00-1-1H6z" /></svg>
                                    {profileData.nama_jabatan}
                                </p>

                                <p className="flex items-center justify-center sm:justify-start gap-2 text-sm text-slate-500 mt-2">
                                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                                    NIP: {profileData.nip}
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    {/* Informasi Detail */}
                    <div className="p-6 md:p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <InfoItem 
                                label="Departemen" 
                                value={profileData.nama_departemen}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
                            />
                             <InfoItem 
                                label="Email Kontak" 
                                value={profileData.email}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
                            />
                            <InfoItem 
                                label="Nomor Telepon" 
                                value={profileData.handphone}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>}
                            />
                            <InfoItem 
                                label="Atasan Langsung" 
                                value={profileData.nama_atasan}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
                            />
                            <InfoItem 
                                label="Status Kepegawaian" 
                                value={profileData.status_kepegawaian}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}
                            />
                            <InfoItem 
                                label="Tanggal Masuk" 
                                value={new Date(profileData.tanggal_masuk).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                            />

                            <div className="md:col-span-2">
                                <InfoItem 
                                    label="Alamat" 
                                    value={profileData.alamat}
                                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Komponen InfoItem yang diperbarui dengan ikon
const InfoItem = ({ label, value, icon }) => (
    <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-8 h-8 text-cyan-600">
            {icon}
        </div>
        <div>
            <dt className="text-sm font-semibold text-slate-500">{label}</dt>
            <dd className="mt-1 text-base text-slate-800 font-medium">{value || '-'}</dd>
        </div>
    </div>
);

export default ProfilePage;