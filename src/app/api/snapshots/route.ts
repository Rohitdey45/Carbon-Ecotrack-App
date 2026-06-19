import { NextResponse } from "next/server";
import { ZodError, z } from "zod";

import { createSnapshotSummary, snapshotRequestSchema } from "@/lib/ecotrack/snapshot";
import { listSnapshots, saveSnapshot } from "@/lib/ecotrack/snapshot-store";

export const dynamic = "force-dynamic";

const snapshotQuerySchema = z.object({
  email: z.string().trim().email().max(120),
  limit: z.coerce.number().int().min(1).max(12).default(5),
});

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = snapshotQuerySchema.parse({
      email: url.searchParams.get("email"),
      limit: url.searchParams.get("limit") ?? undefined,
    });

    return NextResponse.json(
      {
        snapshots: listSnapshots(query.email, query.limit),
      },
      { headers: noStoreHeaders() },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Snapshot query is invalid.",
          issues: formatZodIssues(error),
        },
        { status: 400, headers: noStoreHeaders() },
      );
    }

    return NextResponse.json(
      { error: "Unable to load progress snapshots." },
      { status: 400, headers: noStoreHeaders() },
    );
  }
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json(
      { error: "Request body must be JSON." },
      { status: 415, headers: noStoreHeaders() },
    );
  }

  try {
    const payload = await request.json();
    const input = snapshotRequestSchema.parse(payload);
    const snapshot = createSnapshotSummary(input);
    const saved = saveSnapshot(input, snapshot);

    return NextResponse.json(
      { snapshot: saved.snapshot, totalSnapshots: saved.totalSnapshots },
      { status: 201, headers: noStoreHeaders() },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Snapshot data is incomplete or outside the supported range.",
          issues: formatZodIssues(error),
        },
        { status: 400, headers: noStoreHeaders() },
      );
    }

    return NextResponse.json(
      { error: "Unable to save progress snapshot." },
      { status: 400, headers: noStoreHeaders() },
    );
  }
}

function noStoreHeaders() {
  return {
    "Cache-Control": "no-store",
  };
}

function formatZodIssues(error: ZodError) {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
}
