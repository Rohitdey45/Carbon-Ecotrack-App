import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { calculateFootprint, carbonInputSchema, generateInsights } from "@/lib/ecotrack/carbon";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json(
      { error: "Request body must be JSON." },
      { status: 415, headers: noStoreHeaders() },
    );
  }

  try {
    const payload = await request.json();
    const input = carbonInputSchema.parse(payload);
    const result = calculateFootprint(input);

    return NextResponse.json(
      {
        result,
        insights: generateInsights(input, result),
      },
      { headers: noStoreHeaders() },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Calculator input is outside the supported range.",
          issues: error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400, headers: noStoreHeaders() },
      );
    }

    return NextResponse.json(
      { error: "Unable to process footprint request." },
      { status: 400, headers: noStoreHeaders() },
    );
  }
}

function noStoreHeaders() {
  return {
    "Cache-Control": "no-store",
  };
}
