import assert from "node:assert/strict";
import test from "node:test";
import { columnName, findOrderColumns, localDate, parseHistory, saveDailySnapshot, summarizeOrders } from "../src/lib/flower-order-summary.ts";

const quantityHeader = "Please indicate number of orders for each item that you checked above. (ex. 2-Single Rose, 1-Balloon with Candy)";

test("finds only the necessary columns, including duplicate quantity questions", () => {
  const columns = findOrderColumns(["Timestamp", "Name", "Your Order ( check all )", quantityHeader, quantityHeader, "If you are ordering Balloon with a Full-Size Candy, please indicate which candy you wish to have it attached.", "Email"]);
  assert.deepEqual(columns, { timestamp: 0, order: 2, quantity: [3, 4], candy: 5 });
  assert.equal(columnName(0), "A");
  assert.equal(columnName(26), "AA");
  assert.throws(() => findOrderColumns(["Name", "Email"]), /columns could not be identified/);
  assert.throws(() => findOrderColumns(["Timestamp", "Your Order", "Your Order", quantityHeader]), /unambiguously/);
});

test("counts products and candy from multiple orders without storing response text", () => {
  const result = summarizeOrders("JFK Middle School - Group 1", [
    "Balloon with full-size candy        $5, Single Rose     $10",
    "Half Dozen roses     $20, Seasonal Flower Bouquet $25",
  ], [["2-Single Rose, 3-Balloon with Candy", "1-Half Dozen Roses, 2-Seasonal Flower Bouquet"]], ["Reeces Peanut Butter Cups", "NA"]);
  assert.deepEqual(result.items, {
    "Single Rose": 2, "Half Dozen Roses": 1, "Dozen Roses": 0,
    "Seasonal Flower Bouquet": 2, "Balloon with Candy": 3,
  });
  assert.deepEqual(result.candy, { "Reese's Peanut Butter Cups": 3 });
  assert.equal(result.orders, 2);
  assert.equal(result.needsReview, 0);
});

test("flags ambiguous, duplicate and missing quantities without exposing input", () => {
  const result = summarizeOrders("Comsewogue High School", [
    "Single Rose $10, Dozen Roses $30",
    "Single Rose $10",
    "Dozen Roses $30",
    "",
  ], [["two roses for private person", "2-Single Rose", "", "private text"], ["", "3-Single Rose", "", ""]], []);
  assert.equal(result.orders, 3);
  assert.equal(result.needsReview, 4);
  assert.equal(result.items["Single Rose"], 3);
  assert.equal(result.items["Dozen Roses"], 2);
  assert.equal(JSON.stringify(result).includes("private"), false);
});

test("treats Boyle's optional blank quantity as one and flags missing candy", () => {
  const result = summarizeOrders("Boyle Road Elementary", ["Single Rose $10", "Balloon with Candy $5"], [["", ""]], ["NA", ""]);
  assert.equal(result.items["Single Rose"], 1);
  assert.equal(result.items["Balloon with Candy"], 1);
  assert.equal(result.needsReview, 1);
  assert.deepEqual(result.candy, {});
});

test("flags submitted rows with no order data using timestamps", () => {
  const result = summarizeOrders("Boyle Road Elementary", [], [[]], [], ["12/3/2026"]);
  assert.equal(result.orders, 0);
  assert.equal(result.needsReview, 1);
});

test("daily snapshots replace the same day and retain earlier actual checks", () => {
  const school = summarizeOrders("Boyle Road Elementary", ["Single Rose $10"], [[""]], [""]);
  const first = { date: "2026-12-03", capturedAt: "2026-12-03T15:00:00.000Z", schools: [school] };
  const next = { date: "2026-12-04", capturedAt: "2026-12-04T15:00:00.000Z", schools: [school] };
  const updated = { ...next, capturedAt: "2026-12-04T16:00:00.000Z" };
  const history = saveDailySnapshot(saveDailySnapshot([first], next), updated);
  assert.deepEqual(history, [updated, first]);
  assert.deepEqual(parseHistory(JSON.stringify(history)), history);
  assert.throws(() => parseHistory('[{"date":"2026-12-03"}]'), /invalid/);
  assert.equal(localDate(new Date(2026, 11, 3, 12)), "2026-12-03");
});
