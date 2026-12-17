import { NextResponse, type NextRequest } from "next/server";
import { db, inquiriesTable, INQUIRY_TYPES } from "@workspace/db";
import { z } from "zod";
import { notifyNewInquiry } from "@/lib/notifications";

// POST /api/inquiries — public.
const createInquirySchema = z.object({
  name: z.string().trim().min(1).max(200),
  contact: z.string().trim().min(3).max(200),
  type: z.enum(INQUIRY_TYPES),
  message: z.string().trim().min(1).max(5000),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 });
    }
    const [inquiry] = await db
      .insert(inquiriesTable)
      .values({ ...parsed.data, status: "new" })
      .returning();
    await notifyNewInquiry(inquiry);
    return NextResponse.json({ ...inquiry, createdAt: inquiry.createdAt.toISOString() }, { status: 201 });
  } catch (err) {
    console.error("Error creating inquiry:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
