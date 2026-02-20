import { PrescriptionFillsResponse } from "./types";

const DRX_STORE_SLUG = process.env.DRX_STORE_SLUG;
const DRX_API_KEY = process.env.DRX_API_KEY;

function getBaseUrl(): string {
  if (!DRX_STORE_SLUG) {
    throw new Error("DRX_STORE_SLUG environment variable is not set");
  }
  return `https://${DRX_STORE_SLUG}.drxapp.com/external_api/v1`;
}

function getHeaders(): HeadersInit {
  if (!DRX_API_KEY) {
    throw new Error("DRX_API_KEY environment variable is not set");
  }
  return {
    "X-DRX-Key": DRX_API_KEY,
    Accept: "application/json",
  };
}

export interface GetPrescriptionFillsParams {
  afterDate?: string; // ISO8601 - filled after this date
  beforeDate?: string; // ISO8601 - filled before this date
  soldAfter?: string; // ISO8601 - sold after this date
  soldBefore?: string; // ISO8601 - sold before this date
  status?: string;
  limit?: number;
  offset?: number;
  doctorId?: number;
  patientId?: number;
  fillsInProgress?: boolean;
  storeIds?: number[];
}

/**
 * Fetch a page of prescription fills from the DRX API.
 */
export async function getPrescriptionFills(
  params: GetPrescriptionFillsParams = {}
): Promise<PrescriptionFillsResponse> {
  const baseUrl = getBaseUrl();
  const url = new URL(`${baseUrl}/prescription-fills`);

  if (params.limit !== undefined)
    url.searchParams.set("limit", String(params.limit));
  if (params.offset !== undefined)
    url.searchParams.set("offset", String(params.offset));
  if (params.afterDate) url.searchParams.set("afterDate", params.afterDate);
  if (params.beforeDate) url.searchParams.set("beforeDate", params.beforeDate);
  if (params.soldAfter) url.searchParams.set("soldAfter", params.soldAfter);
  if (params.soldBefore) url.searchParams.set("soldBefore", params.soldBefore);
  if (params.status) url.searchParams.set("status", params.status);
  if (params.doctorId !== undefined)
    url.searchParams.set("doctorId", String(params.doctorId));
  if (params.patientId !== undefined)
    url.searchParams.set("patientId", String(params.patientId));
  if (params.fillsInProgress !== undefined)
    url.searchParams.set("fillsInProgress", String(params.fillsInProgress));
  if (params.storeIds && params.storeIds.length > 0) {
    params.storeIds.forEach((id) =>
      url.searchParams.append("storeIds", String(id))
    );
  }

  const response = await fetch(url.toString(), {
    headers: getHeaders(),
  });

  if (!response.ok) {
    throw new Error(
      `DRX API error: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

/**
 * Fetch ALL prescription fills for a date range by paginating sequentially.
 * The DRX API caps responses at 100 records regardless of the requested limit,
 * so we paginate in chunks of 100 using offset.
 * Deduplicates by fill ID to prevent double-counting across page boundaries.
 */
export async function getAllPrescriptionFills(
  params: Omit<GetPrescriptionFillsParams, "limit" | "offset">
): Promise<PrescriptionFillsResponse["fills"]> {
  const pageSize = 1000;
  let offset = 0;
  const seenFillIds = new Set<number>();
  const allFills: PrescriptionFillsResponse["fills"] = [];

  while (true) {
    const response = await getPrescriptionFills({
      ...params,
      limit: pageSize,
      offset,
    });

    for (const fill of response.fills) {
      const fillId = fill.fill?.id;
      if (fillId != null && seenFillIds.has(fillId)) {
        continue;
      }
      if (fillId != null) {
        seenFillIds.add(fillId);
      }
      allFills.push(fill);
    }

    // Stop when we've reached the total or got an empty page
    if (response.fills.length === 0 || offset + response.fills.length >= response.total) {
      break;
    }

    offset += response.fills.length;
  }

  return allFills;
}
