import { NextRequest, NextResponse } from "next/server";
import { getAllPrescriptionFills } from "@/lib/drx-client";
import {
  aggregateFillsByProvider,
  aggregateProfitByProvider,
} from "@/lib/aggregations";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const afterDate = searchParams.get("afterDate") || undefined;
    const beforeDate = searchParams.get("beforeDate") || undefined;

    if (!afterDate || !beforeDate) {
      return NextResponse.json(
        { error: "afterDate and beforeDate are required" },
        { status: 400 }
      );
    }

    const fills = await getAllPrescriptionFills({
      afterDate,
      beforeDate,
    });

    const fillsByProvider = aggregateFillsByProvider(fills);
    const profitByProvider = aggregateProfitByProvider(fills);

    return NextResponse.json({
      totalFills: fills.length,
      totalProviders: fillsByProvider.length,
      fillsByProvider,
      profitByProvider,
    });
  } catch (error) {
    console.error("Error fetching prescription fills:", error);

    const message =
      error instanceof Error ? error.message : "Unknown error occurred";

    // If env vars are missing, return a helpful message
    if (message.includes("environment variable")) {
      return NextResponse.json(
        {
          error: message,
          hint: "Set DRX_STORE_SLUG and DRX_API_KEY in your .env.local file",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
