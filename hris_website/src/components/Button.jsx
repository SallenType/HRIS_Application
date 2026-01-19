// src/components/ui/button.jsx
import React from "react";

export function Button({
  children,
  onClick,
  type = "button",
  className = "",
  variant = "primary",
  size = "md",
  disabled = false,
  ...props
}) {
  const base =
    "inline-flex items-center justify-center rounded-2xl font-semibold transition-all duration-200 ease-in-out shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary:
      "bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:scale-105 hover:shadow-md focus:ring-blue-400",
    secondary:
      "bg-gray-200 text-gray-800 hover:bg-gray-300 hover:scale-105 hover:shadow-md focus:ring-gray-400",
    danger:
      "bg-gradient-to-r from-red-500 to-red-600 text-white hover:scale-105 hover:shadow-md focus:ring-red-400",
    success:
      "bg-gradient-to-r from-green-500 to-green-600 text-white hover:scale-105 hover:shadow-md focus:ring-green-400",
    warning:
      "bg-gradient-to-r from-yellow-400 to-yellow-500 text-white hover:scale-105 hover:shadow-md focus:ring-yellow-300",
  };

  const sizes = {
    sm: "text-sm px-3 py-1.5",
    md: "text-base px-4 py-2",
    lg: "text-lg px-6 py-3",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant] || ""} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
