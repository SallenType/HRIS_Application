import React, { useState, useMemo, useEffect } from "react";

// ===== Ikon ringan (SVG inline) =====
const Icon = {
  Edit: () => (
    <svg viewBox="0 0 576 512" className="w-4 h-4">
      <path fill="currentColor" d="M402.6 83.2l90.2 90.2c3.8 3.8 3.8 10 0 13.8L274.4 405.6l-92.8 10.3c-12.4 1.4-22.9-9.1-21.5-21.5l10.3-92.8L388.8 83.2c3.8-3.8 10-3.8 13.8 0z" />
    </svg>
  ),
  Trash: () => (
    <svg viewBox="0 0 448 512" className="w-4 h-4">
      <path fill="currentColor" d="M432 32H312l-9.4-18.7A24 24 0 0 0 281.1 0H166.8a23.72 23.72 0 0 0-21.4 13.3L136 32H16A16 16 0 0 0 0 48v32h448V48a16 16 0 0 0-16-16zM53.2 467a48 48 0 0 0 47.9 45h245.8a48 48 0 0 0 47.9-45L416 128H32z" />
    </svg>
  ),
  Box: () => (
    <svg viewBox="0 0 576 512" className="w-16 h-16 text-gray-300">
      <path fill="currentColor" d="M572.7 292.3L512 260v100c0 13.3-10.7 24-24 24H88c-13.3 0-24-10.7-24-24V260L3.3 292.3a9.7 9.7 0 0 0-3.3 15.9l128 112a24.1 24.1 0 0 0 15.8 5.8h288a24.1 24.1 0 0 0 15.8-5.8l128-112a9.7 9.7 0 0 0-3.3-15.9z" />
    </svg>
  ),
  Search: () => (
    <svg viewBox="0 0 512 512" className="w-4 h-4 text-gray-400">
      <path fill="currentColor" d="M505 442.7L405.3 343a24 24 0 0 0-17-7h-16.3A208 208 0 1 0 208 416a207.5 207.5 0 0 0 128-44v16.3a24 24 0 0 0 7 17l99.7 99.7a24 24 0 0 0 33.9 0l28.3-28.3a24 24 0 0 0 .1-34zM208 336a128 128 0 1 1 128-128 128.14 128.14 0 0 1-128 128z" />
    </svg>
  ),
  ChevronUp: () => (
    <svg viewBox="0 0 512 512" className="w-3 h-3">
      <path fill="currentColor" d="M256 217.9L383 345c9.4 9.4 24.6 9.4 33.9 0 9.4-9.4 9.3-24.6 0-34L273 167c-9.1-9.1-23.7-9.3-33.1-.7L95 310.9c-4.7 4.7-7 10.9-7 17s2.3 12.3 7 17c9.4 9.4 24.6 9.4 33.9 0l127.1-127z" />
    </svg>
  ),
  ChevronDown: () => (
    <svg viewBox="0 0 512 512" className="w-3 h-3">
      <path fill="currentColor" d="M256 294.1L129 167c-9.4-9.4-24.6-9.4-33.9 0s-9.3 24.6 0 34l143 143c9.1 9.1 23.7 9.3 33.1.7L417 201.1c4.7-4.7 7-10.9 7-17s-2.3-12.3-7-17c-9.4-9.4-24.6-9.4-33.9 0L256 294.1z" />
    </svg>
  ),
  Filter: () => (
    <svg viewBox="0 0 512 512" className="w-4 h-4">
      <path fill="currentColor" d="M3.9 54.9C10.5 40.9 24.5 32 40 32H472c15.5 0 29.5 8.9 36.1 22.9s4.6 30.5-5.2 42.5L320 320.9V448c0 12.1-6.8 23.2-17.7 28.6s-23.8 4.3-33.5-3l-64-48c-8.1-6-12.8-15.5-12.8-25.6V320.9L9 97.3C-.7 85.4-2.8 68.8 3.9 54.9z" />
    </svg>
  ),
};

// Loading Skeleton Component
const TableSkeleton = ({ columns, rowsPerPage, mobileView }) => {
  if (mobileView) {
    return (
      <div className="space-y-3">
        {Array.from({ length: rowsPerPage }).map((_, index) => (
          <div key={index} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm animate-pulse">
            {columns.map((col) => (
              <div key={col.key} className="flex justify-between text-sm mb-3 last:mb-0">
                <div className="h-4 bg-gray-200 rounded w-20"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </div>
            ))}
            <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
              <div className="h-8 w-8 bg-gray-200 rounded-lg"></div>
              <div className="h-8 w-8 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-white border border-gray-200 rounded-xl shadow-sm">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-6 py-4 text-left">
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </th>
            ))}
            <th className="px-6 py-4 text-center w-28">
              <div className="h-4 bg-gray-200 rounded w-16 mx-auto"></div>
            </th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rowsPerPage }).map((_, index) => (
            <tr key={index} className="border-b border-gray-100 last:border-b-0">
              {columns.map((col) => (
                <td key={col.key} className="px-6 py-4">
                  <div className="h-4 bg-gray-200 rounded w-full max-w-[200px]"></div>
                </td>
              ))}
              <td className="px-6 py-4">
                <div className="flex justify-center gap-2">
                  <div className="h-8 w-8 bg-gray-200 rounded-lg"></div>
                  <div className="h-8 w-8 bg-gray-200 rounded-lg"></div>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

function Table({ 
  title = "", 
  columns, 
  data, 
  onEdit, 
  onDelete,
  loading = false,
  error = null,
  onRetry = null
}) {
  const [search, setSearch] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [mobileView, setMobileView] = useState(window.innerWidth < 768);

  // Responsive detection
  useEffect(() => {
    const handleResize = () => setMobileView(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Reset to first page when search or rows per page changes
  useEffect(() => {
    setPage(1);
  }, [search, rowsPerPage]);

  // Sorting
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [data, sortConfig]);

  // Searching
  const filteredData = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return sortedData;
    
    return sortedData.filter((row) =>
      columns.some((col) =>
        String(row[col.key] || "").toLowerCase().includes(q)
      )
    );
  }, [sortedData, search, columns]);

  // Pagination
  const totalPages = Math.ceil(filteredData.length / rowsPerPage) || 1;
  const paginatedData = filteredData.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  // Empty State Component
  const EmptyState = () => (
    <div className="text-center py-16 bg-white border border-gray-200 rounded-xl shadow-sm">
      <div className="flex justify-center mb-4">
        <Icon.Box />
      </div>
      <p className="text-gray-500 text-lg font-medium mb-2">
        {search ? "Data tidak ditemukan" : "Belum ada data"}
      </p>
      <p className="text-gray-400 text-sm mb-6 max-w-sm mx-auto">
        {search ? "Coba ubah kata kunci pencarian atau filter" : "Data akan muncul di sini setelah ditambahkan"}
      </p>
      {search && (
        <button
          onClick={() => setSearch("")}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition-colors"
        >
          Reset Pencarian
        </button>
      )}
    </div>
  );

  // Error State Component
  const ErrorState = () => (
    <div className="text-center py-16 bg-white border border-gray-200 rounded-xl shadow-sm">
      <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg className="w-8 h-8 text-red-500" viewBox="0 0 24 24" fill="none">
          <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1-7v2h2v-2h-2zm0-8v6h2V7h-2z" fill="currentColor"/>
        </svg>
      </div>
      <p className="text-gray-700 font-semibold text-lg mb-2">Terjadi Kesalahan</p>
      <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
        {error || "Gagal memuat data. Silakan coba lagi."}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition-colors"
        >
          Coba Lagi
        </button>
      )}
    </div>
  );

  // Mobile Card
  const MobileCard = ({ row }) => (
    <div className="bg-white border border-gray-200 rounded-xl p-5 mb-4 shadow-sm hover:shadow-md transition-all duration-200">
      <div className="space-y-3">
        {columns.map((col) => (
          <div key={col.key} className="flex justify-between items-start">
            <span className="font-semibold text-gray-600 text-sm">{col.label}</span>
            <span className="text-gray-800 text-right text-sm font-medium break-words max-w-[60%]">
              {col.render ? col.render(row) : row[col.key] || '-'}
            </span>
          </div>
        ))}
      </div>
      {(onEdit || onDelete) && (
        <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
          {onEdit && (
            <button
              onClick={() => onEdit(row)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors font-medium text-sm"
            >
              <Icon.Edit />
              Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(row)}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium text-sm"
            >
              <Icon.Trash />
              Hapus
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 p-1">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          {/* <p className="text-gray-500 text-sm mt-1">
            {loading ? "Memuat data..." : `Menampilkan ${data.length} entri data`}
          </p> */}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          {/* Search */}
          <div className="relative w-full sm:w-72">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <Icon.Search />
            </span>
            <input
              type="text"
              placeholder="Cari data..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white"
            />
          </div>

          {/* Rows Per Page Selector */}
          <div className="flex items-center gap-3 bg-white border border-gray-300 rounded-xl px-3 py-2">
            <span className="text-sm text-gray-600 font-medium">Baris:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => setRowsPerPage(Number(e.target.value))}
              className="text-sm border-0 focus:ring-0 bg-transparent text-gray-700 font-medium"
            >
              {[5, 10, 20, 50].map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <TableSkeleton 
          columns={columns} 
          rowsPerPage={rowsPerPage}
          mobileView={mobileView}
        />
      )}

      {/* Error State */}
      {error && !loading && <ErrorState />}

      {/* Data Table / Card */}
      {!loading && !error && (
        <>
          {mobileView ? (
            paginatedData.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="space-y-4">
                {paginatedData.map((row, i) => (
                  <MobileCard key={i} row={row} />
                ))}
              </div>
            )
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                    <tr>
                      {columns.map((col) => (
                        <th
                          key={col.key}
                          className={`px-6 py-4 text-left font-semibold text-gray-700 uppercase tracking-wider text-xs ${
                            col.sortable !== false ? 'cursor-pointer hover:bg-gray-200 transition-colors' : ''
                          }`}
                          onClick={() =>
                            col.sortable !== false && handleSort(col.key)
                          }
                        >
                          <div className="flex items-center gap-2">
                            <span>{col.label}</span>
                            {col.sortable !== false && (
                              <span className="text-gray-500">
                                {sortConfig.key === col.key ? (
                                  sortConfig.direction === "asc" ? (
                                    <Icon.ChevronUp />
                                  ) : (
                                    <Icon.ChevronDown />
                                  )
                                ) : (
                                  <Icon.Filter />
                                )}
                              </span>
                            )}
                          </div>
                        </th>
                      ))}
                      {(onEdit || onDelete) && (
                        <th className="px-6 py-4 text-center font-semibold text-gray-700 uppercase tracking-wider text-xs w-32">
                          Aksi
                        </th>
                      )}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {paginatedData.length === 0 ? (
                      <tr>
                        <td colSpan={columns.length + (onEdit || onDelete ? 1 : 0)} className="px-6 py-8">
                          <EmptyState />
                        </td>
                      </tr>
                    ) : (
                      paginatedData.map((row, i) => (
                        <tr 
                          key={i} 
                          className="hover:bg-blue-50/50 transition-colors duration-150 group"
                        >
                          {columns.map((col) => (
                            <td 
                              key={col.key} 
                              className="px-6 py-4 text-gray-700 font-medium group-hover:text-gray-900"
                            >
                              <div className="max-w-[200px] truncate" title={col.render ? String(col.render(row)) : String(row[col.key])}>
                                {col.render ? col.render(row) : row[col.key] || '-'}
                              </div>
                            </td>
                          ))}
                          {(onEdit || onDelete) && (
                            <td className="px-6 py-4">
                              <div className="flex justify-center gap-2">
                                {onEdit && (
                                  <button
                                    onClick={() => onEdit(row)}
                                    className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shadow-sm hover:shadow-md"
                                    title="Edit"
                                  >
                                    <Icon.Edit />
                                  </button>
                                )}
                                {onDelete && (
                                  <button
                                    onClick={() => onDelete(row)}
                                    className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors shadow-sm hover:shadow-md"
                                    title="Hapus"
                                  >
                                    <Icon.Trash />
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pagination */}
          {paginatedData.length > 0 && (
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm bg-white p-6 border border-gray-200 rounded-xl shadow-sm">
              <div className="text-gray-600">
                Menampilkan{" "}
                <span className="font-semibold text-gray-800">
                  {(page - 1) * rowsPerPage + 1} - {Math.min(page * rowsPerPage, filteredData.length)}
                </span>{" "}
                dari{" "}
                <span className="font-semibold text-gray-800">{filteredData.length}</span> data
              </div>

              <div className="flex items-center gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className={`px-4 py-2 rounded-lg border font-medium transition-all ${
                    page === 1
                      ? "text-gray-400 border-gray-200 cursor-not-allowed bg-gray-50"
                      : "text-gray-700 border-gray-300 hover:bg-blue-500 hover:text-white hover:border-blue-500 shadow-sm"
                  }`}
                >
                  ← Prev
                </button>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (page <= 3) {
                      pageNum = i + 1;
                    } else if (page >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = page - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`w-10 h-10 rounded-lg font-medium transition-all ${
                          page === pageNum
                            ? "bg-blue-500 text-white shadow-md"
                            : "text-gray-700 hover:bg-blue-50 border border-gray-200"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                  className={`px-4 py-2 rounded-lg border font-medium transition-all ${
                    page === totalPages
                      ? "text-gray-400 border-gray-200 cursor-not-allowed bg-gray-50"
                      : "text-gray-700 border-gray-300 hover:bg-blue-500 hover:text-white hover:border-blue-500 shadow-sm"
                  }`}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Table;