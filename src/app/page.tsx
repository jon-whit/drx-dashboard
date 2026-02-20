"use client";

import { useState, useCallback, useMemo } from "react";
import DateRangePicker from "@/components/DateRangePicker";
import ProviderSearch, {
  ProviderOption,
} from "@/components/ProviderSearch";
import FillsByProviderChart from "@/components/FillsByProviderChart";
import ProfitByProviderChart from "@/components/ProfitByProviderChart";
import { ProviderFillCount, ProviderGrossProfit } from "@/lib/types";

interface DashboardData {
  totalFills: number;
  totalProviders: number;
  fillsByProvider: ProviderFillCount[];
  profitByProvider: ProviderGrossProfit[];
}

function getDefaultDates() {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 30);
  return {
    start: start.toISOString().split("T")[0],
    end: end.toISOString().split("T")[0],
  };
}

export default function Dashboard() {
  const defaults = getDefaultDates();
  const [startDate, setStartDate] = useState(defaults.start);
  const [endDate, setEndDate] = useState(defaults.end);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DashboardData | null>(null);
  const [selectedProviderIds, setSelectedProviderIds] = useState<number[]>([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSelectedProviderIds([]);

    try {
      const params = new URLSearchParams({
        afterDate: startDate,
        beforeDate: endDate,
      });

      const response = await fetch(`/api/prescription-fills?${params}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || `API error: ${response.status}`);
      }

      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  // Build the provider options list for the search from the fills data
  const providerOptions: ProviderOption[] = useMemo(() => {
    if (!data) return [];
    return data.fillsByProvider.map((p) => ({
      doctorId: p.doctorId,
      doctorName: p.doctorName,
      npi: p.npi,
    }));
  }, [data]);

  // Filter data by selected providers (if any are selected)
  const filteredFills = useMemo(() => {
    if (!data) return [];
    if (selectedProviderIds.length === 0) return data.fillsByProvider;
    return data.fillsByProvider.filter((p) =>
      selectedProviderIds.includes(p.doctorId)
    );
  }, [data, selectedProviderIds]);

  const filteredProfit = useMemo(() => {
    if (!data) return [];
    if (selectedProviderIds.length === 0) return data.profitByProvider;
    return data.profitByProvider.filter((p) =>
      selectedProviderIds.includes(p.doctorId)
    );
  }, [data, selectedProviderIds]);

  const displayTotalFills = useMemo(() => {
    return filteredFills.reduce((sum, p) => sum + p.fillCount, 0);
  }, [filteredFills]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          DRX Pharmacy Dashboard
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Prescription fill reports by provider
        </p>
      </div>

      {/* Date Range Picker */}
      <DateRangePicker
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onApply={fetchData}
        loading={loading}
      />

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800 text-sm font-medium">Error</p>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">
            Fetching prescription data...
          </span>
        </div>
      )}

      {/* Dashboard Content */}
      {data && !loading && (
        <>
          {/* Provider Search */}
          <ProviderSearch
            providers={providerOptions}
            selectedIds={selectedProviderIds}
            onChange={setSelectedProviderIds}
          />

          {/* Summary Card */}
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-sm text-gray-500">
                  Total Prescriptions Filled
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {displayTotalFills.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">
                  {selectedProviderIds.length > 0
                    ? "Filtered Providers"
                    : "Unique Providers"}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {selectedProviderIds.length > 0
                    ? filteredFills.length
                    : data.totalProviders}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Date Range</p>
                <p className="text-sm font-medium text-gray-900">
                  {startDate} to {endDate}
                </p>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid gap-6">
            <FillsByProviderChart data={filteredFills} />
            <ProfitByProviderChart data={filteredProfit} />
          </div>
        </>
      )}

      {/* Empty State */}
      {!data && !loading && !error && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500 text-lg">
            Select a date range and click &quot;Apply&quot; to load dashboard
            reports.
          </p>
        </div>
      )}
    </div>
  );
}
