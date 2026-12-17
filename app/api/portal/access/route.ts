import { NextResponse, type NextRequest } from "next/server";
import { db, portalAccessTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

// POST /api/portal/access — PUBLIC lead-capture "request access" form (not auth).
const accessSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  studentOf: z.string().nullable().optional(),
});

const REQUEST_RECEIVED = {
  status: "pending",
  message:
    "Thanks! If this email doesn't have access yet, Tom will review your request and get back to you within 48 hours.",
} as const;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = accessSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 });
    }

    const { name, email, studentOf } = parsed.data;

    const [existing] = await db
      .select({ id: portalAccessTable.id })
      .from(portalAccessTable)
      .where(eq(portalAccessTable.email, email))
      .limit(1);
    if (!existing) {
      await db.insert(portalAccessTable).values({
        name,
        email,
        studentOf: studentOf ?? null,
        status: "pending",
      });
    }

    return NextResponse.json(REQUEST_RECEIVED);
  } catch (err) {
    console.error("Error requesting portal access:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
