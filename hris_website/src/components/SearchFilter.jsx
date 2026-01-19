import React, { useState } from "react";

function SearchFilter({ onSearch, filters = [] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterValues, setFilterValues] = useState({});

  // Handle search input
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    onSearch({ searchTerm: value, filters: filterValues });
  };

  // Handle filter dropdown
  const handleFilterChange = (key, value) => {
    const updatedFilters = { ...filterValues, [key]: value };
    setFilterValues(updatedFilters);
    onSearch({ searchTerm, filters: updatedFilters });
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      {/* Search */}
      <input
        type="text"
        placeholder="Cari data..."
        value={searchTerm}
        onChange={handleSearchChange}
        className="w-full md:w-1/3 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500 outline-none"
      />
    </div>
  );
}

export default SearchFilter;
