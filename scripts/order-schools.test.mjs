import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_ORDER_SCHOOLS, parseOrderSchoolsCsv } from "../src/lib/site-data.ts";

test("JFK keeps its second flower group when an older sheet has no group 2 column", () => {
  const [school] = parseOrderSchoolsCsv(
    "school_name,flowers_url,ornaments_url\nJFK Middle School,https://example.com/group1,https://example.com/ornaments"
  );
  const defaults = DEFAULT_ORDER_SCHOOLS.find((item) => item.name === "JFK Middle School");
  assert.equal(school.flowersUrl, "https://example.com/group1");
  assert.equal(school.flowersGroup2Url, defaults.flowersGroup2Url);
  assert.equal(school.ornamentsUrl, "https://example.com/ornaments");
});

test("a sheet can specify a second flower group independently", () => {
  const [school] = parseOrderSchoolsCsv(
    "school_name,flowers_group_2_url\nJFK Middle School,https://example.com/group2"
  );
  assert.equal(school.flowersGroup2Url, "https://example.com/group2");
});

test("schools without a second group retain a single flower button", () => {
  const [school] = parseOrderSchoolsCsv(
    "school_name,flowers_url\nTerryville Road Elementary,https://example.com/flowers"
  );
  assert.equal(school.flowersGroup2Url, null);
});
