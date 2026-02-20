import {
  PrescriptionFill,
  ProviderFillCount,
  ProviderGrossProfit,
} from "./types";

/**
 * Aggregate prescription fills by provider and count them.
 */
export function aggregateFillsByProvider(
  fills: PrescriptionFill[]
): ProviderFillCount[] {
  const map = new Map<
    number,
    { doctorName: string; npi: string; fillCount: number }
  >();

  for (const fill of fills) {
    const doc = fill.doctor;
    if (!doc) continue;

    const existing = map.get(doc.id);
    if (existing) {
      existing.fillCount++;
    } else {
      map.set(doc.id, {
        doctorName: `${doc.first_name ?? ""} ${doc.last_name ?? ""}`.trim() || "Unknown",
        npi: doc.npi ?? "",
        fillCount: 1,
      });
    }
  }

  return Array.from(map.entries())
    .map(([doctorId, data]) => ({
      doctorId,
      ...data,
    }))
    .sort((a, b) => b.fillCount - a.fillCount);
}

/**
 * Aggregate gross profit by provider.
 */
export function aggregateProfitByProvider(
  fills: PrescriptionFill[]
): ProviderGrossProfit[] {
  const map = new Map<
    number,
    {
      doctorName: string;
      npi: string;
      grossProfit: number;
      revenue: number;
      cost: number;
    }
  >();

  for (const pf of fills) {
    const doc = pf.doctor;
    const fill = pf.fill;
    if (!doc || !fill) continue;

    const existing = map.get(doc.id);
    const revenue = fill.retail_amount ?? 0;
    const cost = fill.cost_amount ?? 0;
    const profit = fill.gross_profit ?? 0;

    if (existing) {
      existing.grossProfit += profit;
      existing.revenue += revenue;
      existing.cost += cost;
    } else {
      map.set(doc.id, {
        doctorName: `${doc.first_name ?? ""} ${doc.last_name ?? ""}`.trim() || "Unknown",
        npi: doc.npi ?? "",
        grossProfit: profit,
        revenue,
        cost,
      });
    }
  }

  return Array.from(map.entries())
    .map(([doctorId, data]) => ({
      doctorId,
      ...data,
      grossProfit: Math.round(data.grossProfit * 100) / 100,
      revenue: Math.round(data.revenue * 100) / 100,
      cost: Math.round(data.cost * 100) / 100,
    }))
    .sort((a, b) => b.grossProfit - a.grossProfit);
}
