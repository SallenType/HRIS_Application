import axios from 'axios';
import swal from 'sweetalert2';

// Buat instance Axios dengan konfigurasi default
const api = axios.create({
  baseURL: "http://localhost:5000/api", // URL base backend Anda
});

// Gunakan interceptor untuk menambahkan token Authorization secara otomatis ke setiap request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  async  (error) => {
     if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('role');

      await swal.fire({
        icon: 'warning',
        title: 'Sesi Berakhir',
        text: 'Sesi login Anda telah kedaluwarsa. Silakan login kembali.',
        confirmButtonText: 'OK',
        confirmButtonColor: '#3085d6',
        allowOutsideClick: false,
      });

      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;