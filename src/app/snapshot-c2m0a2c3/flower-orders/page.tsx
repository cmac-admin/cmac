"use client";

import Script from "next/script";
import { useState } from "react";
import { fetchFlowerSummaries } from "@/lib/flower-order-google";
import {
  FLOWER_ORDER_SHEETS,
  localDate,
  parseHistory,
  PRODUCTS,
  saveDailySnapshot,
  type OrderSnapshot,
  type SchoolSummary,
} from "@/lib/flower-order-summary";

const CLIENT_ID = "488028593288-7quf3t80apmnkmofjk9tedng987hinsl.apps.googleusercontent.com";
const SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly";
const HISTORY_KEY = "cmac-flower-order-snapshots-v1";

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string }) => void;
            error_callback: () => void;
          }) => { requestAccessToken: () => void };
        };
      };
    };
  }
}

function total(schools: SchoolSummary[]): SchoolSummary {
  const result: SchoolSummary = {
    school: "All Schools",
    items: { "Single Rose": 0, "Half Dozen Roses": 0, "Dozen Roses": 0, "Seasonal Flower Bouquet": 0, "Balloon with Candy": 0 },
    candy: {},
    orders: 0,
    needsReview: 0,
  };
  for (const school of schools) {
    for (const product of PRODUCTS) result.items[product] += school.items[product];
    for (const [candy, count] of Object.entries(school.candy)) result.candy[candy] = (result.candy[candy] ?? 0) + count;
    result.orders += school.orders;
    result.needsReview += school.needsReview;
  }
  return result;
}

function dateLabel(date: string): string {
  const [year, month, day] = date.split("-");
  return `${Number(month)}/${Number(day)}/${year}`;
}

function difference(current: number, previous: number | undefined): string {
  if (previous === undefined) return "";
  const change = current - previous;
  return ` (${change > 0 ? "+" : ""}${change})`;
}

function SummaryCard({ summary, previous }: { summary: SchoolSummary; previous?: SchoolSummary }) {
  const candyNames = Array.from(new Set([...Object.keys(summary.candy), ...Object.keys(previous?.candy ?? {})])).sort();
  const show = FLOWER_ORDER_SHEETS.find((sheet) => sheet.school === summary.school)?.show;
  return (
    <article className="content-card">
      <h2>{summary.school}</h2>
      <p>{summary.orders} orders{summary.needsReview > 0 && ` · ${summary.needsReview} need review`}</p>
      <ul className="snapshot-item-list">
        {PRODUCTS.map((product) => (
          <li key={product}><span>{product}</span><strong>{summary.items[product]}{difference(summary.items[product], previous?.items[product])}</strong></li>
        ))}
      </ul>
      <h3>Candy choices</h3>
      {candyNames.length === 0 ? <p>No candy choices counted.</p> : (
        <ul className="snapshot-item-list">
          {candyNames.map((name) => (
            <li key={name}><span>{name}</span><strong>{summary.candy[name] ?? 0}{difference(summary.candy[name] ?? 0, previous ? previous.candy[name] ?? 0 : undefined)}</strong></li>
          ))}
        </ul>
      )}
      {show && (
        <div className="flower-show-details">
          <h3>Winter concert</h3>
          <p><strong>Date:</strong> {dateLabel(show.date)}<br />
            <strong>Time:</strong> {show.time}<br />
            <strong>Location:</strong> {show.location}
          </p>
        </div>
      )}
    </article>
  );
}

export default function FlowerOrdersPage() {
  const [scriptReady, setScriptReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<OrderSnapshot[]>([]);
  const [selectedDate, setSelectedDate] = useState("");

  async function refresh(accessToken: string) {
    setLoading(true);
    setError("");
    try {
      const schools = await fetchFlowerSummaries(accessToken);
      const now = new Date();
      const snapshot = { date: localDate(now), capturedAt: now.toISOString(), schools };
      let existing: OrderSnapshot[];
      try {
        existing = parseHistory(window.localStorage.getItem(HISTORY_KEY));
      } catch {
        setHistory([snapshot]);
        setSelectedDate(snapshot.date);
        throw new Error("The current totals loaded, but saved history could not be read. It was not overwritten.");
      }
      const updated = saveDailySnapshot(existing, snapshot);
      setHistory(updated);
      setSelectedDate(snapshot.date);
      try {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      } catch {
        throw new Error("The current totals loaded, but this browser could not save the dated snapshot.");
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load flower orders.");
    } finally {
      setLoading(false);
    }
  }

  function signIn() {
    const oauth = window.google?.accounts.oauth2;
    if (!oauth) {
      setError("Google sign-in is unavailable. Check your connection and try again.");
      return;
    }
    setError("");
    setLoading(true);
    const client = oauth.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPE,
      callback: (response) => {
        if (response.error || !response.access_token) {
          setLoading(false);
          setError("Google sign-in was not completed. Check the consent screen and try again.");
          return;
        }
        setToken(response.access_token);
        void refresh(response.access_token);
      },
      error_callback: () => {
        setLoading(false);
        setError("Google sign-in could not be opened or was closed. Allow pop-ups and try again.");
      },
    });
    client.requestAccessToken();
  }

  const selectedIndex = history.findIndex((entry) => entry.date === selectedDate);
  const selected = history[selectedIndex];
  const previous = history[selectedIndex + 1];
  const previousTotal = previous ? total(previous.schools) : undefined;

  return (
    <main className="subpage">
      <Script src="https://accounts.google.com/gsi/client" onReady={() => setScriptReady(true)} onError={() => setError("Google sign-in could not load. Check your connection and try again.")} />
      <section className="subpage-hero">
        <p className="subpage-kicker">Board Snapshot</p>
        <h1>Flower Order Summary</h1>
        <p>Sign in with a Google account that can view all five response sheets. Only timestamps and order, quantity, and candy responses are read; customer information and raw responses are not saved or displayed.</p>
      </section>
      <section className="content-card">
        <p>Google asks for read-only access to spreadsheets available to your account, not just these order columns. Dated aggregate totals are saved only in this browser on this device. Clearing browser data removes the history.</p>
        <p>Each check saves or replaces that day&apos;s totals. Earlier dates appear only if they were checked on this device.</p>
        <div className="flower-summary-actions">
          <a href="/snapshot-c2m0a2c3/">Back to Snapshot</a>
          {!token ? (
            <button type="button" className="order-button" disabled={!scriptReady || loading} onClick={signIn}>Sign in with Google</button>
          ) : (
            <>
              <button type="button" className="order-button" disabled={loading} onClick={() => void refresh(token)}>Check for new orders</button>
              <button type="button" className="order-button" disabled={loading} onClick={() => { setToken(null); setHistory([]); setSelectedDate(""); setError(""); }}>Sign out of summary</button>
            </>
          )}
        </div>
        {loading && <p role="status">Checking all five sheets...</p>}
        {error && <p className="flower-summary-warning" role="alert">{error}</p>}
      </section>
      {selected && (
        <>
          <section className="content-card">
            <h2>As of {dateLabel(selected.date)}</h2>
            <p>Last checked {new Date(selected.capturedAt).toLocaleString()}. {previous ? `Changes in parentheses are compared with ${dateLabel(previous.date)}.` : "No earlier saved check to compare."}</p>
            <label htmlFor="snapshot-date">View a saved date</label>{" "}
            <select id="snapshot-date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)}>
              {history.map((entry) => <option key={entry.date} value={entry.date}>{dateLabel(entry.date)}</option>)}
            </select>
            <p className="flower-summary-warning">A checked item without a quantity is counted as one. Free-text quantities or candy choices that cannot be interpreted are flagged for review; totals may be inaccurate until those orders are checked in the private response sheets.</p>
            <p>Concert details are for the winter 2026 flower forms and do not update automatically.</p>
            {total(selected.schools).needsReview > 0 && <p className="flower-summary-warning"><strong>{total(selected.schools).needsReview} response(s) need review before purchasing.</strong></p>}
          </section>
          <SummaryCard summary={total(selected.schools)} previous={previousTotal} />
          <div className="flower-summary-grid">
            {selected.schools.map((school) => <SummaryCard key={school.school} summary={school} previous={previous?.schools.find((item) => item.school === school.school)} />)}
          </div>
        </>
      )}
    </main>
  );
}
