import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { estimate } from "../src/calculatorCost.js";
import { appDetails, plans } from "../src/calculatorMetadata.js";

const prices = JSON.parse(readFileSync(new URL("../src/calculatorPrices.json", import.meta.url)));
const get = (appId, planId, cloud, licence) => estimate(prices, { appId, planId, cloud, licence });

test("SIEM Professional on Azure adds the three lines", () => {
  assert.equal(get("elastic_siem", "professional", "azure", "buy").total, 3810 + 3000 + 2333);
  assert.equal(get("elastic_siem", "professional", "azure", "own").total, 6810);
});
test("a missing management fee is null, left out of the total, and named in the label", () => {
  for (const [app, cloud] of [["apache_airflow", "azure"], ["apache_airflow", "aws"], ["elastic_siem", "aws"]]) {
    const cost = get(app, "professional", cloud, "own");
    assert.equal(cost.managementFee, null);
    assert.equal(cost.total, cost.infrastructure);
    assert.equal(cost.totalLabel, "Total, without management fee");
  }
});
test("every Elastic plan on Azure has its own minimum fee", () => {
  const fees = (app) => plans.map(({ id }) => get(app, id, "azure", "own").managementFee);
  assert.deepEqual(fees("elastic_observability_apm"), [1000, 2500, 6000]);
  assert.deepEqual(fees("elastic_siem"), [1500, 3000, 7000]);
  assert.deepEqual(fees("elastic_search_vector"), [800, 2000, 5000]);
});
test("Airflow never gets an Elastic licence", () => {
  const cost = get("apache_airflow", "professional", "azure", "buy");
  assert.equal(cost.needsLicence, false);
  assert.equal(cost.licenceCost, 0);
});
test("every application has page text and a price for every plan, cloud and licence", () => {
  assert.deepEqual(prices.apps.map((app) => app.id).sort(), Object.keys(appDetails).sort());
  for (const app of prices.apps) for (const { id } of plans) for (const cloud of ["azure", "aws"]) for (const licence of ["own", "buy"])
    assert.ok(get(app.id, id, cloud, licence).total > 0);
});
