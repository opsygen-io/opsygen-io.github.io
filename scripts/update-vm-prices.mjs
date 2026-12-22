import { mkdir, readFile, writeFile } from 'node:fs/promises'

const catalog = {
  azure: {
    region: 'eastus', source: 'Microsoft Azure Retail Prices API · Linux consumption',
    skus: ['Standard_D2s_v5', 'Standard_E2s_v5', 'Standard_D4s_v5', 'Standard_E4s_v5', 'Standard_D8s_v5', 'Standard_E8s_v5', 'Standard_D16s_v5', 'Standard_E16s_v5', 'Standard_D32s_v5', 'Standard_E32s_v5', 'Standard_D64s_v5', 'Standard_E64s_v5'],
  },
  aws: {
    region: 'us-east-1', source: 'RunsOn EC2 Pricing API / AWS price list · Linux on-demand',
    skus: ['m6i.large', 'r6i.large', 'm6i.xlarge', 'r6i.xlarge', 'm6i.2xlarge', 'r6i.2xlarge', 'm6i.4xlarge', 'r6i.4xlarge', 'm6i.8xlarge', 'r6i.8xlarge', 'm6i.16xlarge', 'r6i.16xlarge'],
  },
}
async function azureHourly(sku) {
  const filter = `serviceName eq 'Virtual Machines' and armRegionName eq 'eastus' and armSkuName eq '${sku}'`
  const response = await fetch(`https://prices.azure.com/api/retail/prices?$filter=${encodeURIComponent(filter)}`)
  if (!response.ok) throw new Error(`Azure ${sku}: HTTP ${response.status}`)
  const payload = await response.json()
  const item = payload.Items.find(item => item.type === 'Consumption' && item.armSkuName === sku && !item.skuName.toLowerCase().includes('low priority') && !item.skuName.toLowerCase().includes('spot') && !item.productName.includes('Windows') && item.unitOfMeasure === '1 Hour' && item.retailPrice > 0)
  if (!item) throw new Error(`Azure ${sku}: no Linux consumption meter`)
  return item.retailPrice
}
async function awsHourly(sku) {
  const params = new URLSearchParams({ region: 'us-east-1', platform: 'Linux/UNIX' })
  const response = await fetch(`https://go.runs-on.com/api/instances/${encodeURIComponent(sku)}?${params}`)
  if (!response.ok) throw new Error(`AWS ${sku}: HTTP ${response.status}`)
  const payload = await response.json()
  const prices = payload.results.map(item => item.onDemandPrice).filter(price => price > 0)
  if (!prices.length) throw new Error(`AWS ${sku}: no Linux on-demand price`)
  return Math.min(...prices)
}
let previous = { providers: {} }
try { previous = JSON.parse(await readFile('public/vm-prices.json', 'utf8')) } catch {}
const generatedAt = new Date().toISOString()
const output = { generatedAt, currency: 'USD', hoursPerMonth: 730, providers: {} }
for (const [provider, definition] of Object.entries(catalog)) {
  const prices = {}
  for (const sku of definition.skus) {
    try {
      const hourly = provider === 'azure' ? await azureHourly(sku) : await awsHourly(sku)
      prices[sku] = { hourly, source: definition.source, retrievedAt: generatedAt }
      console.log(`${provider} ${sku}: $${hourly}/hour`)
    } catch (error) {
      const fallback = previous.providers?.[provider]?.prices?.[sku]
      if (!fallback) throw error
      prices[sku] = fallback
      console.warn(`${error.message}; retained previous snapshot`)
    }
  }
  output.providers[provider] = { region: definition.region, source: definition.source, prices }
}
await mkdir('public', { recursive: true })
await writeFile('public/vm-prices.json', `${JSON.stringify(output, null, 2)}\n`)
console.log(`Wrote public/vm-prices.json at ${generatedAt}`)
