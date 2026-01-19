import React, { useEffect } from "react";

// Ikon 'X' untuk tombol tutup
const CloseIcon = () => (
    <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
    </svg>
);

/**
 * Komponen Modal yang disempurnakan dengan animasi dan gaya modern.
 * @param {object} props
 * @param {boolean} props.isOpen - State untuk menampilkan atau menyembunyikan modal.
 * @param {function} props.onClose - Fungsi yang akan dipanggil saat modal ditutup.
 * @param {string} [props.title] - Judul yang akan ditampilkan di header modal.
 * @param {React.ReactNode} props.children - Konten yang akan ditampilkan di dalam body modal.
 * @param {'sm' | 'md' | 'lg' | 'xl'} [props.size='md'] - Ukuran modal.
 */
function Modal({ isOpen, onClose, title, children, size = 'md' }) {
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        if (isOpen) {
            window.addEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "hidden";
        }

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "auto";
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    // Menentukan ukuran modal berdasarkan prop 'size'
    const sizeClasses = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
    };
    
    // CSS untuk keyframes animasi, disertakan langsung agar komponen mandiri
    const animationStyles = `
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes scaleIn {
            from { transform: scale(0.95); }
            to { transform: scale(1); }
        }
        .modal-backdrop-animate {
            animation: fadeIn 0.2s ease-out forwards;
        }
        .modal-panel-animate {
            animation: fadeIn 0.2s ease-out forwards, scaleIn 0.2s ease-out forwards;
        }
    `;

    return (
        <>
            <style>{animationStyles}</style>
            {/* Latar belakang (Backdrop) dengan transisi */}
            <div 
                className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-50 backdrop-blur-xs modal-backdrop-animate"
                onClick={onClose}
                aria-modal="true"
                role="dialog"
            >
                {/* Panel Modal Utama dengan animasi masuk */}
                <div 
                    className={`relative bg-white rounded-xl shadow-2xl w-full m-4 modal-panel-animate ${sizeClasses[size]}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header Modal */}
                    <div className="flex items-start justify-between p-5 border-b border-gray-200 rounded-t-xl">
                        <h3 className="text-xl font-semibold text-gray-900">{title || "Judul Modal"}</h3>
                        <button
                            type="button"
                            className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center transition-colors"
                            onClick={onClose}
                            aria-label="Tutup modal"
                        >
                            <CloseIcon />
                        </button>
                    </div>
                    {/* Body Modal */}
                    <div className="p-6 space-y-6">
                        {children}
                    </div>
                </div>
            </div>
        </>
    );
}

export default Modal;

