import { columnName, findOrderColumns, FLOWER_ORDER_SHEETS, summarizeOrders, type SchoolSummary } from "./flower-order-summary";

type SheetMetadata = { sheets?: { properties?: { title?: string } }[] };
type ValuesResponse = { values?: unknown[][] };
type BatchResponse = { valueRanges?: ValuesResponse[] };

async function googleGet<T>(url: string, token: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Google Sheets returned HTTP ${response.status}. Check the Sheets API, sign-in permissions, and access to this sheet.`);
  }
  return response.json() as Promise<T>;
}

function strings(values: unknown[][] | undefined): string[] {
  return (values ?? []).map((row) => {
    const value = row?.[0];
    if (value === undefined || value === null) return "";
    if (typeof value !== "string" && typeof value !== "number") {
      throw new Error("The response sheet contains an unsupported cell value.");
    }
    return String(value);
  });
}

async function readSchool(sheet: (typeof FLOWER_ORDER_SHEETS)[number], token: string): Promise<SchoolSummary> {
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${sheet.id}`;
  try {
    const metadata = await googleGet<SheetMetadata>(`${base}?fields=sheets.properties.title`, token);
    const titles = (metadata.sheets ?? []).flatMap((entry) => entry.properties?.title ? [entry.properties.title] : []);
    const candidates: { title: string; columns: ReturnType<typeof findOrderColumns> }[] = [];
    for (const title of titles) {
      const tab = `'${title.replace(/'/g, "''")}'`;
      const range = encodeURIComponent(`${tab}!1:1`);
      const row = await googleGet<ValuesResponse>(`${base}/values/${range}`, token);
      const headers = (row.values?.[0] ?? []).map((value) => typeof value === "string" ? value : "");
      try {
        candidates.push({ title, columns: findOrderColumns(headers) });
      } catch {
        // Other tabs may not be form response tabs.
      }
    }
    if (candidates.length !== 1) {
      throw new Error("Could not uniquely identify the form response tab and its order and quantity headers.");
    }
    const { title, columns } = candidates[0];
    if (sheet.school !== "Comsewogue High School" && columns.candy === null) {
      throw new Error("The candy-choice column was not found.");
    }
    const tab = `'${title.replace(/'/g, "''")}'`;
    const indices = [columns.timestamp, columns.order, ...columns.quantity, ...(columns.candy === null ? [] : [columns.candy])];
    const params = new URLSearchParams();
    for (const index of indices) {
      const column = columnName(index);
      params.append("ranges", `${tab}!${column}2:${column}`);
    }
    const data = await googleGet<BatchResponse>(`${base}/values:batchGet?${params}`, token);
    if (!data.valueRanges || data.valueRanges.length !== indices.length) {
      throw new Error("Google Sheets did not return all requested order columns.");
    }
    const columnsData = data.valueRanges.map((range) => strings(range.values));
    const quantity = columnsData.slice(2, 2 + columns.quantity.length);
    const candy = columns.candy === null ? [] : columnsData[columnsData.length - 1];
    return summarizeOrders(sheet.school, columnsData[1], quantity, candy, columnsData[0]);
  } catch (error) {
    throw new Error(`${sheet.school}: ${error instanceof Error ? error.message : "Unable to read the response sheet."}`, { cause: error });
  }
}

export async function fetchFlowerSummaries(token: string): Promise<SchoolSummary[]> {
  return Promise.all(FLOWER_ORDER_SHEETS.map((sheet) => readSchool(sheet, token)));
}
