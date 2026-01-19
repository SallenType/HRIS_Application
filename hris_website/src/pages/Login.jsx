import React, { useState } from 'react';
import axios from 'axios'; // 1. Import axios
import Swal from 'sweetalert2'; // 1. Import Swal

import backgroundImage from '../assets/bg_login2.jpg'
import logo from '../assets/logo.png'

const EyeIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const EyeSlashIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.243 4.243l-4.243-4.243" />
    </svg>
);


function Login() {
    // State untuk input form
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    // 2. State baru untuk loading dan pesan error
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const togglePasswordVisibility = () => {
        setIsPasswordVisible(prevState => !prevState);
    }
    
    // 3. Modifikasi fungsi handleSubmit untuk memanggil API
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); // Bersihkan error sebelumnya
        setIsLoading(true); // Mulai loading

        try {
            // Kirim request POST ke backend
            const response = await axios.post('http://localhost:5000/api/auth/login', {
                email: email,
                password: password,
            });
            console.log(response.data);
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('nip', response.data.nip);
            localStorage.setItem('role', response.data.role);
            localStorage.setItem('email', response.data.email);
            
            Swal.fire({
                title: 'Login Berhasil 🎉',
                text: 'Selamat datang kembali di sistem!',
                icon: 'success',
                background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', // gradasi lembut abu-biru
                color: '#2d3748', // teks abu tua
                width: '380px',
                showConfirmButton: false,
                timer: 2000,
                timerProgressBar: true,
                customClass: {
                    popup: 'rounded-2xl shadow-lg backdrop-blur-md border border-gray-200',
                    title: 'text-xl font-semibold text-gray-800',
                    htmlContainer: 'text-gray-600 text-center',
                    timerProgressBar: 'bg-gray-400/40'
                },
                didOpen: () => {
                    const popup = document.querySelector('.swal2-popup');
                    if (popup) {
                        popup.style.transform = 'scale(0.9)';
                        popup.style.opacity = '0';
                        setTimeout(() => {
                            popup.style.transition = 'all 0.3s ease-out';
                            popup.style.transform = 'scale(1)';
                            popup.style.opacity = '1';
                        }, 10);
                    }
                }
            }).then(() => {
                window.location.href = '/';
            });

        } catch (err) {
            // Tangani error dari server
            if (err.response) {
                // Server merespon dengan status error (4xx, 5xx)
                setError(err.response.data.message);
            } else {
                // Error lain (misal, server tidak berjalan)
                setError('Tidak dapat terhubung ke server. Pastikan server backend berjalan.');
            }
        } finally {
            setIsLoading(false); // Selesai loading
        }
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-cover bg-no-repeat"
            style={{ backgroundImage: `url("${backgroundImage}")` }}
        >
            <div className="absolute inset-0 bg-black opacity-20"></div>
            <div className="relative z-10 flex w-full max-w-6xl mx-auto overflow-hidden">
                <div className="hidden md:flex w-1/2 flex-col justify-center text-white p-12">
                    <div className="flex items-center mb-4">
                        <img src={logo} alt="LOGO RSU" className="w-16 h-auto" />
                        <span className="text-2xl font-bold ml-2 tracking-wider">RSU Avisena</span>
                    </div>
                    <h1 className="text-5xl font-extrabold tracking-tight leading-tight mb-4">
                        LOGIN<br />KARYAWAN
                    </h1>
                    <p className="text-lg font-light mb-6">Sistem Informasi Manajemen Karyawan Rumah Sakit.</p>
                    <p className="text-sm text-gray-400">Harap masuk untuk melanjutkan ke dasbor</p>
                </div>

                <div className="w-full md:w-1/2 p-8 md:p-12">
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 text-white">
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-300 mb-2" htmlFor="email">Email</label>
                                <input id="email" type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-2 bg-white/20 border border-gray-400/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-400" />
                            </div>
                            <div className="mb-6 relative">
                                <label className="block text-sm font-medium text-gray-300 mb-2" htmlFor="password">Password</label>
                                <input id="password" type={isPasswordVisible ? 'text' : 'password'} placeholder="••••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-4 py-2 pr-10 bg-white/20 border border-gray-400/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-400" />
                                <button type="button" onClick={togglePasswordVisibility} className="absolute inset-y-0 right-0 top-7 pr-3 flex items-center text-gray-400 hover:text-white">
                                    {isPasswordVisible ? (<EyeSlashIcon className="w-5 h-5" />) : (<EyeIcon className="w-5 h-5" />)}
                                </button>
                            </div>
                            
                            {/* 4. Tampilkan pesan error jika ada */}
                            {error && (
                                <div className="bg-red-500/30 text-red-200 p-3 rounded-lg mb-4 text-center text-sm">
                                    {error}
                                </div>
                            )}

                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 mt-4 disabled:bg-gray-500 disabled:cursor-not-allowed" disabled={isLoading}>
                                {/* 5. Ubah teks tombol saat loading */}
                                {isLoading ? 'MEMPROSES...' : 'LOGIN'}
                            </button>
                        </form>
                        <div className="flex items-center my-6">
                            <div className="flex-grow border-t border-gray-500"></div>
                            <span className="mx-4 text-gray-400">Silahkan Masuk</span>
                            <div className="flex-grow border-t border-gray-500"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login;

