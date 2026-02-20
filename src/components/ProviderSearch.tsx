"use client";

import { useState, useRef, useEffect, useMemo } from "react";

export interface ProviderOption {
  doctorId: number;
  doctorName: string;
  npi: string;
}

interface ProviderSearchProps {
  providers: ProviderOption[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

export default function ProviderSearch({
  providers,
  selectedIds,
  onChange,
}: ProviderSearchProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return providers;
    const q = query.toLowerCase();
    return providers.filter(
      (p) =>
        (p.doctorName ?? "").toLowerCase().includes(q) ||
        (p.npi ?? "").includes(q)
    );
  }, [providers, query]);

  const toggle = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((s) => s !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const selectedProviders = providers.filter((p) =>
    selectedIds.includes(p.doctorId)
  );

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-6">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Filter by Provider
      </label>
      <div ref={wrapperRef} className="relative">
        {/* Selected chips + input */}
        <div
          className="flex flex-wrap items-center gap-1.5 border border-gray-300 rounded-md px-2 py-1.5 cursor-text focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500"
          onClick={() => setOpen(true)}
        >
          {selectedProviders.map((p) => (
            <span
              key={p.doctorId}
              className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-xs font-medium px-2 py-0.5 rounded-full"
            >
              {p.doctorName}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(p.doctorId);
                }}
                className="hover:text-blue-600"
              >
                ×
              </button>
            </span>
          ))}
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={
              selectedIds.length === 0
                ? "Search by name or NPI..."
                : ""
            }
            className="flex-1 min-w-[120px] outline-none text-sm text-gray-900 py-0.5"
          />
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange([]);
                setQuery("");
              }}
              className="text-gray-400 hover:text-gray-600 text-sm px-1"
              title="Clear all"
            >
              Clear
            </button>
          )}
        </div>

        {/* Dropdown */}
        {open && (
          <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                No providers found
              </div>
            ) : (
              filtered.map((p) => {
                const isSelected = selectedIds.includes(p.doctorId);
                return (
                  <button
                    key={p.doctorId}
                    type="button"
                    onClick={() => toggle(p.doctorId)}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center justify-between ${
                      isSelected ? "bg-blue-50" : ""
                    }`}
                  >
                    <span>
                      <span className="text-gray-900">{p.doctorName}</span>
                      <span className="text-gray-400 ml-2 text-xs">
                        NPI: {p.npi}
                      </span>
                    </span>
                    {isSelected && (
                      <span className="text-blue-600 text-xs font-medium">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>
      {selectedIds.length > 0 && (
        <p className="text-xs text-gray-500 mt-1.5">
          Showing results for {selectedIds.length}{" "}
          {selectedIds.length === 1 ? "provider" : "providers"}
        </p>
      )}
    </div>
  );
}
