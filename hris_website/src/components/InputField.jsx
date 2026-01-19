// src/components/InputField.jsx

import React, { useState } from 'react';

// Ikon bisa diletakkan di sini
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

// 1. Terima 'className' dari props
function InputField({ label, type, value, onChange, placeholder, error, icon, className }) {
    
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const togglePasswordVisibility = () => {
        setIsPasswordVisible(prevState => !prevState);
    };

    const inputType = type === 'password' && isPasswordVisible ? 'text' : type;

    return (
        // Kita hapus div pembungkus yang tidak perlu agar margin bisa diatur dari parent
        <div className="mb-4 relative"> 
            <label className="block text-sm font-medium text-gray-300 mb-2">
                {label}
            </label>
            <input
                type={inputType}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                // 2. Terapkan 'className' yang diterima langsung ke input ini
                className={`${className} ${type === 'password' ? 'pr-10' : ''}`}
            />
            {/* Logika untuk ikon mata tetap sama, tetapi kita pastikan posisinya benar */}
            {type === 'password' && (
                <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className="absolute inset-y-0 right-0 top-7 pr-3 flex items-center text-gray-400 hover:text-white"
                >
                    {isPasswordVisible ? (
                        <EyeSlashIcon className="w-5 h-5" />
                    ) : (
                        <EyeIcon className="w-5 h-5" />
                    )}
                </button>
            )}
             {error && <p className="text-xs text-red-500 italic mt-1">{error}</p>}
        </div>
    );
}

export default InputField;