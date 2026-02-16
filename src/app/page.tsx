"use client";

import { useState, useCallback } from "react";
import DateRangePicker from "@/components/DateRangePicker";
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

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        afterDate: startDate,
        beforeDate: endDate,
      });

      const response = await fetch(`/api/prescription-fills?${params}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || `API error: ${response.status}`
        );
      }

      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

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
          {/* Summary Card */}
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-sm text-gray-500">Total Prescriptions Filled</p>
                <p className="text-2xl font-bold text-gray-900">
                  {data.totalFills.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Unique Providers</p>
                <p className="text-2xl font-bold text-gray-900">
                  {data.totalProviders}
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
            <FillsByProviderChart data={data.fillsByProvider} />
            <ProfitByProviderChart data={data.profitByProvider} />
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
