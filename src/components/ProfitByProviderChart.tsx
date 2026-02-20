"use client";

import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import { ProviderGrossProfit } from "@/lib/types";

/* Custom X-axis tick that renders first name / last name on separate lines */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function MultiLineXTick(props: any) {
  const { x, y, payload } = props;
  const name = String(payload?.value ?? "");
  const spaceIdx = name.indexOf(" ");
  const firstName = spaceIdx > -1 ? name.slice(0, spaceIdx) : name;
  const lastName = spaceIdx > -1 ? name.slice(spaceIdx + 1) : "";

  return (
    <g transform={`translate(${x},${y}) rotate(-30)`}>
      <text
        x={0}
        y={0}
        dy={12}
        textAnchor="end"
        fontSize={11}
        fill="#374151"
      >
        {firstName}
      </text>
      {lastName && (
        <text
          x={0}
          y={0}
          dy={26}
          textAnchor="end"
          fontSize={11}
          fill="#374151"
        >
          {lastName}
        </text>
      )}
    </g>
  );
}

const COLORS_POSITIVE = "#10b981";
const COLORS_NEGATIVE = "#ef4444";

const PAGE_SIZE = 10;

type SortDir = "desc" | "asc";

interface ProfitByProviderChartProps {
  data: ProviderGrossProfit[];
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

export default function ProfitByProviderChart({
  data,
}: ProfitByProviderChartProps) {
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(0);

  const sortedData = useMemo(() => {
    const sorted = [...data].sort((a, b) =>
      sortDir === "desc"
        ? b.grossProfit - a.grossProfit
        : a.grossProfit - b.grossProfit
    );
    return sorted;
  }, [data, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / PAGE_SIZE));
  const pagedData = sortedData.slice(
    page * PAGE_SIZE,
    (page + 1) * PAGE_SIZE
  );

  const toggleSort = () => {
    setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    setPage(0);
  };

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Gross Profit by Provider
        </h2>
        <p className="text-gray-500 text-center py-8">
          No data available for the selected date range.
        </p>
      </div>
    );
  }

  const chartData = pagedData.map((d) => ({
    name: d.doctorName,
    grossProfit: d.grossProfit,
    revenue: d.revenue,
    cost: d.cost,
    npi: d.npi,
  }));

  const totalProfit = data.reduce((sum, d) => sum + d.grossProfit, 0);
  const totalRevenue = data.reduce((sum, d) => sum + d.revenue, 0);
  const totalCost = data.reduce((sum, d) => sum + d.cost, 0);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Gross Profit by Provider
        </h2>
        <span className="text-sm text-gray-500">
          {data.length} providers
        </span>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-3">
          <p className="text-xs text-blue-600 font-medium">Total Revenue</p>
          <p className="text-lg font-semibold text-blue-900">
            {formatCurrency(totalRevenue)}
          </p>
        </div>
        <div className="bg-orange-50 rounded-lg p-3">
          <p className="text-xs text-orange-600 font-medium">Total Cost</p>
          <p className="text-lg font-semibold text-orange-900">
            {formatCurrency(totalCost)}
          </p>
        </div>
        <div
          className={`rounded-lg p-3 ${totalProfit >= 0 ? "bg-green-50" : "bg-red-50"}`}
        >
          <p
            className={`text-xs font-medium ${totalProfit >= 0 ? "text-green-600" : "text-red-600"}`}
          >
            Total Gross Profit
          </p>
          <p
            className={`text-lg font-semibold ${totalProfit >= 0 ? "text-green-900" : "text-red-900"}`}
          >
            {formatCurrency(totalProfit)}
          </p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 20, bottom: 60 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="name"
            height={80}
            tick={MultiLineXTick}
            interval={0}
          />
          <YAxis tickFormatter={(v) => `$${v.toLocaleString()}`} />
          <Tooltip
            formatter={(value, name) => {
              const labels: Record<string, string> = {
                grossProfit: "Gross Profit",
                revenue: "Revenue",
                cost: "Cost",
              };
              return [
                formatCurrency(Number(value)),
                labels[String(name)] || String(name),
              ];
            }}
            labelFormatter={(label) => `Dr. ${label}`}
          />
          <ReferenceLine y={0} stroke="#666" strokeDasharray="3 3" />
          <Bar dataKey="grossProfit" radius={[4, 4, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={
                  entry.grossProfit >= 0 ? COLORS_POSITIVE : COLORS_NEGATIVE
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Table */}
      <div className="mt-6 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 px-3 font-medium text-gray-700">
                #
              </th>
              <th className="text-left py-2 px-3 font-medium text-gray-700">
                Provider
              </th>
              <th className="text-left py-2 px-3 font-medium text-gray-700">
                NPI
              </th>
              <th className="text-right py-2 px-3 font-medium text-gray-700">
                Revenue
              </th>
              <th className="text-right py-2 px-3 font-medium text-gray-700">
                Cost
              </th>
              <th
                className="text-right py-2 px-3 font-medium text-gray-700 cursor-pointer select-none hover:text-blue-600 transition-colors"
                onClick={toggleSort}
              >
                Gross Profit{" "}
                <span className="inline-block ml-0.5">
                  {sortDir === "desc" ? "↓" : "↑"}
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {pagedData.map((row, idx) => (
              <tr
                key={row.doctorId}
                className="border-b border-gray-100 hover:bg-gray-50"
              >
                <td className="py-2 px-3 text-gray-400">
                  {page * PAGE_SIZE + idx + 1}
                </td>
                <td className="py-2 px-3 text-gray-900">{row.doctorName}</td>
                <td className="py-2 px-3 text-gray-600">{row.npi}</td>
                <td className="py-2 px-3 text-right font-mono text-gray-900">
                  {formatCurrency(row.revenue)}
                </td>
                <td className="py-2 px-3 text-right font-mono text-gray-900">
                  {formatCurrency(row.cost)}
                </td>
                <td
                  className={`py-2 px-3 text-right font-mono font-semibold ${
                    row.grossProfit >= 0 ? "text-green-700" : "text-red-700"
                  }`}
                >
                  {formatCurrency(row.grossProfit)}
                </td>
              </tr>
            ))}
            {/* Totals row */}
            <tr className="border-t-2 border-gray-300 font-semibold">
              <td className="py-2 px-3"></td>
              <td className="py-2 px-3 text-gray-900">Total</td>
              <td className="py-2 px-3"></td>
              <td className="py-2 px-3 text-right font-mono text-gray-900">
                {formatCurrency(totalRevenue)}
              </td>
              <td className="py-2 px-3 text-right font-mono text-gray-900">
                {formatCurrency(totalCost)}
              </td>
              <td
                className={`py-2 px-3 text-right font-mono ${
                  totalProfit >= 0 ? "text-green-700" : "text-red-700"
                }`}
              >
                {formatCurrency(totalProfit)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {page + 1} of {totalPages} &middot; Showing{" "}
            {page * PAGE_SIZE + 1}–
            {Math.min((page + 1) * PAGE_SIZE, sortedData.length)} of{" "}
            {sortedData.length}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
