import { NextResponse } from "next/server";

import { APP_NAME } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  return NextResponse.json({
    app: APP_NAME,
    features: [
      "carbon-footprint-calculator",
      "personalized-dashboard",
      "eco-goals",
      "progress-tracking",
      "awareness-content",
    ],
    ok: true,
    phase: "carbon-awareness",
    timestamp: new Date().toISOString(),
  });
}
