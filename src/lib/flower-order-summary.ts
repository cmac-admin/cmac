export const FLOWER_ORDER_SHEETS = [
  { school: "Boyle Road Elementary", id: "1tf93jEe7P8bW912zj0v1F6_K8yPko6ce6s7e6m9qr-0", show: { date: "2026-12-09", time: "6:30 PM", location: "JFK Middle School" } },
  { school: "Terryville Road Elementary", id: "1HHnWN-GLAFMXhh7QqkEPQqwZi5xuLyAUvy-GdS_zeu4", show: { date: "2026-12-16", time: "6:30 PM", location: "CHS Auditorium" } },
  { school: "JFK Middle School - Group 1", id: "1m6nO9EXOxaQPSwMB-OX8TgIRHQO4O9ks5rT6nbqBVSw", show: { date: "2026-12-14", time: "7:00 PM", location: "CHS Auditorium" } },
  { school: "JFK Middle School - Group 2", id: "1BZcZFeTs-w9scVMXwVxIZ7gVV8FX93ickzrapu5QIy0", show: { date: "2026-12-17", time: "7:00 PM", location: "CHS Auditorium" } },
  { school: "Comsewogue High School", id: "1Q4FpOPWs8v3hu5Q0gmhngYvNH-jzZI6vdazEZcwDBvQ", show: { date: "2026-12-15", time: "7:00 PM", location: "CHS Auditorium" } },
] as const;

export const PRODUCTS = [
  "Single Rose",
  "Half Dozen Roses",
  "Dozen Roses",
  "Seasonal Flower Bouquet",
  "Balloon with Candy",
] as const;

export type Product = (typeof PRODUCTS)[number];
export type OrderColumns = {
  timestamp: number;
  order: number;
  quantity: number[];
  candy: number | null;
};
export type SchoolSummary = {
  school: string;
  items: Record<Product, number>;
  candy: Record<string, number>;
  orders: number;
  needsReview: number;
};

export type OrderSnapshot = { date: string; capturedAt: string; schools: SchoolSummary[] };

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isSnapshot(value: unknown): value is OrderSnapshot {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  if (typeof entry.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date) ||
      typeof entry.capturedAt !== "string" || Number.isNaN(Date.parse(entry.capturedAt)) ||
      !Array.isArray(entry.schools)) return false;
  return entry.schools.every((school: unknown) => {
    if (!school || typeof school !== "object") return false;
    const item = school as Record<string, unknown>;
    if (typeof item.school !== "string" || !isCount(item.orders) || !isCount(item.needsReview) ||
        !item.items || typeof item.items !== "object" || !item.candy || typeof item.candy !== "object") return false;
    const items = item.items as Record<string, unknown>;
    return PRODUCTS.every((product) => isCount(items[product])) &&
      Object.values(item.candy).every(isCount);
  });
}

export function parseHistory(raw: string | null): OrderSnapshot[] {
  if (raw === null) return [];
  const value: unknown = JSON.parse(raw);
  if (!Array.isArray(value) || !value.every(isSnapshot)) {
    throw new Error("Saved history is invalid and was not overwritten.");
  }
  return value;
}

export function saveDailySnapshot(history: OrderSnapshot[], snapshot: OrderSnapshot): OrderSnapshot[] {
  return [...history.filter((entry) => entry.date !== snapshot.date), snapshot]
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function localDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function productFor(value: string): Product | null {
  const text = value.toLowerCase();
  if (/\bballoons?\b/.test(text)) return "Balloon with Candy";
  if (/\bbouquets?\b/.test(text)) return "Seasonal Flower Bouquet";
  if (/\bhalf[\s-]*dozen\b/.test(text)) return "Half Dozen Roses";
  if (/\bdozen\b/.test(text)) return "Dozen Roses";
  if (/\bsingle\b/.test(text) && /\broses?\b/.test(text)) return "Single Rose";
  return null;
}

export function findOrderColumns(headers: string[]): OrderColumns {
  const timestamps = headers.flatMap((header, index) => /^\s*timestamp\s*$/i.test(header) ? [index] : []);
  const orders = headers.flatMap((header, index) => /^\s*your\s+order\b/i.test(header) ? [index] : []);
  const quantity = headers.flatMap((header, index) =>
    /please indicate number of orders for each item/i.test(header) ? [index] : []
  );
  const candyColumns = headers.flatMap((header, index) =>
    /if you are ordering balloon with a full.size candy/i.test(header) ? [index] : []
  );
  if (timestamps.length !== 1 || orders.length !== 1 || quantity.length === 0 || candyColumns.length > 1) {
    throw new Error("Timestamp, order, quantity, or candy columns could not be identified unambiguously. Check the response sheet headers.");
  }
  return { timestamp: timestamps[0], order: orders[0], quantity, candy: candyColumns[0] ?? null };
}

export function columnName(index: number): string {
  let number = index + 1;
  let result = "";
  while (number > 0) {
    number -= 1;
    result = String.fromCharCode(65 + (number % 26)) + result;
    number = Math.floor(number / 26);
  }
  return result;
}

export function summarizeOrders(
  school: string,
  orderValues: string[],
  quantityColumns: string[][],
  candyValues: string[],
  timestamps: string[] = []
): SchoolSummary {
  const result: SchoolSummary = {
    school,
    items: {
      "Single Rose": 0,
      "Half Dozen Roses": 0,
      "Dozen Roses": 0,
      "Seasonal Flower Bouquet": 0,
      "Balloon with Candy": 0,
    },
    candy: {},
    orders: 0,
    needsReview: 0,
  };
  const rowCount = Math.max(orderValues.length, ...quantityColumns.map((column) => column.length), candyValues.length, timestamps.length);

  for (let index = 0; index < rowCount; index += 1) {
    const order = (orderValues[index] ?? "").trim();
    const quantityText = quantityColumns.map((column) => (column[index] ?? "").trim()).filter(Boolean);
    const candy = (candyValues[index] ?? "").trim();
    if (!order && quantityText.length === 0 && !candy && !timestamps[index]) continue;

    let review = false;
    const selected = new Set<Product>();
    for (const option of order.split(/\s*,\s*/).filter(Boolean)) {
      const product = productFor(option);
      if (product) selected.add(product);
      else review = true;
    }
    if (selected.size === 0) {
      result.needsReview += 1;
      continue;
    }
    result.orders += 1;
    if (quantityText.length === 0 && school !== "Boyle Road Elementary") review = true;

    const quantities = new Map<Product, number>();
    for (const text of quantityText) {
      const segments = text.split(/[,;\n]|\s+and\s+/i).map((part) => part.trim()).filter(Boolean);
      for (const segment of segments) {
        const numbers = segment.match(/\d+/g) ?? [];
        const product = productFor(segment) ?? (selected.size === 1 && /^\s*\d+\s*$/.test(segment) ? [...selected][0] : null);
        const amount = numbers.length === 1 ? Number(numbers[0]) : 0;
        if (!product || !selected.has(product) || !Number.isSafeInteger(amount) || amount < 1 || quantities.has(product)) {
          review = true;
          continue;
        }
        quantities.set(product, amount);
      }
    }

    for (const product of selected) {
      const quantity = quantities.get(product);
      if (quantity === undefined && quantityText.length > 0) review = true;
      result.items[product] += quantity ?? 1;
    }
    if (selected.has("Balloon with Candy")) {
      if (!candy || /^n\/?a$/i.test(candy)) {
        review = true;
      } else {
        const normalizedCandy = candy.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
        const names = new Map([
          ["hershey s chocolate bar", "Hershey's Chocolate Bar"],
          ["sour patch kids", "Sour Patch Kids"],
          ["skittles", "Skittles"],
          ["reeces peanut butter cups", "Reese's Peanut Butter Cups"],
          ["reese s peanut butter cups", "Reese's Peanut Butter Cups"],
        ]);
        const name = names.get(normalizedCandy);
        if (!name) review = true;
        else result.candy[name] = (result.candy[name] ?? 0) + (quantities.get("Balloon with Candy") ?? 1);
      }
    }
    if (review) result.needsReview += 1;
  }
  return result;
}
