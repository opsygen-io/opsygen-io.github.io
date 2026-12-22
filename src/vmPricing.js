async function loadVmPriceSnapshot() {
  const response = await fetch(`${import.meta.env.BASE_URL}vm-prices.json`);
  if (!response.ok) throw new Error(`VM price snapshot failed: ${response.status}`);
  return response.json();
}
async function fetchLiveVmPrice(provider, sku) {
  if (provider === "aws") {
    const params2 = new URLSearchParams({ region: "us-east-1", platform: "Linux/UNIX" });
    const response2 = await fetch(`https://go.runs-on.com/api/instances/${encodeURIComponent(sku)}?${params2}`);
    if (!response2.ok) throw new Error(`AWS price request failed: ${response2.status}`);
    const payload2 = await response2.json();
    const prices = (payload2.results ?? []).map((item) => item.onDemandPrice).filter((price) => typeof price === "number" && price > 0);
    if (!prices.length) throw new Error(`No Linux on-demand price returned for ${sku}`);
    return { hourly: Math.min(...prices), source: "RunsOn EC2 Pricing API · Linux on-demand", retrievedAt: new Date().toISOString(), live: true };
  }
  const endpoint = import.meta.env.VITE_AZURE_VM_PRICING_ENDPOINT;
  if (!endpoint) return null;
  const params = new URLSearchParams({ sku, region: "eastus" });
  const response = await fetch(`${endpoint}?${params}`);
  if (!response.ok) throw new Error(`Azure price request failed: ${response.status}`);
  const payload = await response.json();
  if (typeof payload.hourly !== "number" || payload.hourly <= 0) throw new Error(`No Azure Linux price returned for ${sku}`);
  return { hourly: payload.hourly, source: "Azure Retail Prices API · Linux consumption", retrievedAt: payload.retrievedAt ?? new Date().toISOString(), live: true };
}
export { fetchLiveVmPrice, loadVmPriceSnapshot };
