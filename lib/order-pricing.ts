import { db, productsTable, bookOfferingsTable, quotesTable, type Product, type BookOffering, type Quote } from "@workspace/db";
import { inArray } from "drizzle-orm";
import { z } from "zod";

// Server-side order pricing (FH-02). The client sends only IDs + quantities;
// names and prices come from products / book_offerings / quotes.
export const orderItemSchema = z
  .object({
    productId: z.number().int().positive().nullable().optional(),
    bookingId: z.number().int().positive().nullable().optional(),
    quoteId: z.number().int().positive().nullable().optional(),
    quantity: z.number().int().positive(),
  })
  .refine((i) => [i.productId, i.bookingId, i.quoteId].filter((id) => id != null).length === 1, {
    message: "Each item needs exactly one of productId, bookingId, quoteId",
  });

export type OrderItemInput = z.infer<typeof orderItemSchema>;

export type PricedItem = {
  productId: number | null;
  bookingId: number | null;
  quoteId: number | null;
  name: string;
  quantity: number;
  priceEur: number;
};

const ids = (list: Array<number | null | undefined>) => [...new Set(list.filter((v): v is number => v != null))];

// Returns priced items, or an error string for the first invalid item.
export async function priceOrderItems(items: OrderItemInput[]): Promise<PricedItem[] | string> {
  const productIds = ids(items.map((i) => i.productId));
  const bookingIds = ids(items.map((i) => i.bookingId));
  const quoteIds = ids(items.map((i) => i.quoteId));

  // inArray() rejects empty lists, so skip the query when there is nothing to fetch.
  const [products, offerings, quotes] = await Promise.all([
    productIds.length ? db.select().from(productsTable).where(inArray(productsTable.id, productIds)) : ([] as Product[]),
    bookingIds.length ? db.select().from(bookOfferingsTable).where(inArray(bookOfferingsTable.id, bookingIds)) : ([] as BookOffering[]),
    quoteIds.length ? db.select().from(quotesTable).where(inArray(quotesTable.id, quoteIds)) : ([] as Quote[]),
  ]);

  const priced: PricedItem[] = [];
  for (const item of items) {
    if (item.productId != null) {
      const p = products.find((r) => r.id === item.productId);
      if (!p) return `Product ${item.productId} not found`;
      // stock null = unlimited
      if (p.stock != null && item.quantity > p.stock) return `Not enough stock for "${p.name}"`;
      priced.push({ productId: p.id, bookingId: null, quoteId: null, name: p.name, quantity: item.quantity, priceEur: Number(p.priceEur) });
    } else if (item.bookingId != null) {
      const b = offerings.find((r) => r.id === item.bookingId);
      if (!b) return `Booking offering ${item.bookingId} not found`;
      priced.push({ productId: null, bookingId: b.id, quoteId: null, name: b.name, quantity: item.quantity, priceEur: Number(b.priceEur) });
    } else {
      const q = quotes.find((r) => r.id === item.quoteId);
      if (!q) return `Quote ${item.quoteId} not found`;
      priced.push({
        productId: null,
        bookingId: null,
        quoteId: q.id,
        name: `${q.serviceType.toUpperCase()} - ${q.songCount} Song(s)`,
        quantity: item.quantity,
        priceEur: Number(q.estimatedPrice),
      });
    }
  }
  return priced;
}
