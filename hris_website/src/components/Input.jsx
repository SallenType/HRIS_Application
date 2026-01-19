// src/components/ui/input.jsx
import React from "react";

export function Input({ type = "text", className, ...props }) {
  return (
    <input
      type={type}
      className={`w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none ${className || ""}`}
      {...props}
    />
  );
}
