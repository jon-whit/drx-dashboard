"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { ProviderFillCount } from "@/lib/types";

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

const COLORS = [
  "#3b82f6",
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#6366f1",
];

const PAGE_SIZE = 10;

interface FillsByProviderChartProps {
  data: ProviderFillCount[];
}

export default function FillsByProviderChart({
  data,
}: FillsByProviderChartProps) {
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(data.length / PAGE_SIZE));
  const pagedData = data.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Prescriptions Filled by Provider
        </h2>
        <p className="text-gray-500 text-center py-8">
          No data available for the selected date range.
        </p>
      </div>
    );
  }

  const chartData = pagedData.map((d) => ({
    name: d.doctorName,
    fills: d.fillCount,
    npi: d.npi,
  }));

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Prescriptions Filled by Provider
        </h2>
        <span className="text-sm text-gray-500">
          {data.length} providers
        </span>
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
          <YAxis allowDecimals={false} />
          <Tooltip
            formatter={(value) => [String(value), "Prescriptions Filled"]}
            labelFormatter={(label) => `Dr. ${label}`}
          />
          <Bar dataKey="fills" radius={[4, 4, 0, 0]}>
            {chartData.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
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
                Prescriptions Filled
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
                  {row.fillCount.toLocaleString()}
                </td>
              </tr>
            ))}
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
            {Math.min((page + 1) * PAGE_SIZE, data.length)} of {data.length}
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
