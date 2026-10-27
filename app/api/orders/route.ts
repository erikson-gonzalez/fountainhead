import { NextResponse, type NextRequest } from "next/server";
import { db, ordersTable } from "@workspace/db";
import { z } from "zod";
import { orderItemSchema, priceOrderItems } from "@/lib/order-pricing";

// POST /api/orders — public. Prices and names are looked up server-side (FH-02);
// client-sent priceEur/name are ignored. Stripe deferred (FH-01), status "pending".
const createOrderSchema = z.object({
  customerEmail: z.string().email(),
  customerName: z.string().min(1),
  items: z.array(orderItemSchema).min(1),
  notes: z.string().nullable().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 });
    }

    const { customerEmail, customerName, notes } = parsed.data;
    const items = await priceOrderItems(parsed.data.items);
    if (typeof items === "string") return NextResponse.json({ error: items }, { status: 400 });

    const totalEur = items.reduce((sum, item) => sum + item.priceEur * item.quantity, 0);

    const [order] = await db
      .insert(ordersTable)
      .values({
        customerEmail,
        customerName,
        items: items as unknown as Record<string, unknown>[],
        totalEur: totalEur.toFixed(2),
        status: "pending",
        notes: notes ?? null,
      })
      .returning();

    return NextResponse.json(
      {
        ...order,
        totalEur: Number(order.totalEur),
        createdAt: order.createdAt.toISOString(),
        notes: order.notes ?? null,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Error creating order:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
