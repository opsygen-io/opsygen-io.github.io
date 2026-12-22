const environmentProfiles = [
  { id: "development", label: "Development", description: "Non-production validation and testing." },
  { id: "production", label: "Production", description: "Managed production service with high availability." },
  { id: "business-critical", label: "Business critical", description: "Higher capacity, resilience, and operational coverage." }
];
const calculatorApps = [
  {
    id: "elastic-observability",
    name: "Managed Elastic Observability & APM",
    shortName: "Observability & APM",
    description: "Logs, metrics, traces, infrastructure, and application performance.",
    icon: "activity",
    defaultProfile: "production",
    profiles: {
      development: { monthly: 650, includedCapacity: 25 },
      production: { monthly: 1500, includedCapacity: 100 },
      "business-critical": { monthly: 2900, includedCapacity: 250 }
    },
    capacity: { label: "Daily data ingestion", unit: "GB/day", min: 10, max: 500, step: 10, default: 100, blockSize: 10, monthlyPerBlock: 45 },
    infrastructure: {
      nodesByProfile: { development: 1, production: 2, "business-critical": 3 },
      tiers: [{ upTo: 25, vmTier: "xs" }, { upTo: 100, vmTier: "s" }, { upTo: 250, vmTier: "m" }, { upTo: 500, vmTier: "l" }]
    },
    license: {
      label: "Elastic license", kind: "elastic",
      options: [
        { id: "basic", label: "Basic", description: "No license allowance added.", monthly: 0, monthlyPerBlock: 0 },
        { id: "enterprise", label: "Enterprise", description: "Illustrative commercial license allowance.", monthly: 250, monthlyPerBlock: 8 }
      ]
    }
  },
  {
    id: "elastic-siem",
    name: "Managed Elastic SIEM & Security Analytics",
    shortName: "SIEM & Security",
    description: "Security event collection, detection, investigation, and monitoring.",
    icon: "shield", defaultProfile: "production",
    profiles: {
      development: { monthly: 800, includedCapacity: 25 },
      production: { monthly: 1900, includedCapacity: 100 },
      "business-critical": { monthly: 3500, includedCapacity: 250 }
    },
    capacity: { label: "Daily security data ingestion", unit: "GB/day", min: 10, max: 500, step: 10, default: 100, blockSize: 10, monthlyPerBlock: 55 },
    infrastructure: {
      nodesByProfile: { development: 1, production: 2, "business-critical": 3 },
      tiers: [{ upTo: 25, vmTier: "xs" }, { upTo: 100, vmTier: "s" }, { upTo: 250, vmTier: "m" }, { upTo: 500, vmTier: "l" }]
    },
    license: {
      label: "Elastic license", kind: "elastic",
      options: [
        { id: "basic", label: "Basic", description: "No license allowance added.", monthly: 0, monthlyPerBlock: 0 },
        { id: "enterprise", label: "Enterprise", description: "Illustrative commercial license allowance.", monthly: 350, monthlyPerBlock: 10 }
      ]
    }
  },
  {
    id: "elastic-search",
    name: "Managed Elastic Search & Vector Database",
    shortName: "Search & Vector DB",
    description: "Enterprise search, semantic retrieval, and AI-powered applications.",
    icon: "database", defaultProfile: "production",
    profiles: {
      development: { monthly: 600, includedCapacity: 4 },
      production: { monthly: 1400, includedCapacity: 16 },
      "business-critical": { monthly: 2700, includedCapacity: 32 }
    },
    capacity: { label: "Allocated compute", unit: "vCPU", min: 4, max: 64, step: 2, default: 16, blockSize: 2, monthlyPerBlock: 120 },
    infrastructure: {
      nodesByProfile: { development: 1, production: 2, "business-critical": 3 },
      tiers: [{ upTo: 4, vmTier: "s" }, { upTo: 8, vmTier: "m" }, { upTo: 16, vmTier: "l" }, { upTo: 32, vmTier: "xl" }, { upTo: 64, vmTier: "xxl" }]
    },
    license: {
      label: "Elastic license", kind: "elastic",
      options: [
        { id: "basic", label: "Basic", description: "No license allowance added.", monthly: 0, monthlyPerBlock: 0 },
        { id: "enterprise", label: "Enterprise", description: "Illustrative commercial license allowance.", monthly: 200, monthlyPerBlock: 30 }
      ]
    }
  },
  {
    id: "apache-airflow", name: "Managed Apache Airflow", shortName: "Apache Airflow",
    description: "Workflow orchestration for data, analytics, and business automation.", icon: "workflow", defaultProfile: "production",
    profiles: {
      development: { monthly: 450, includedCapacity: 5e3 },
      production: { monthly: 1100, includedCapacity: 25e3 },
      "business-critical": { monthly: 2100, includedCapacity: 5e4 }
    },
    capacity: { label: "Scheduled task executions", unit: "tasks/day", min: 5e3, max: 1e5, step: 5e3, default: 25e3, blockSize: 5e3, monthlyPerBlock: 60 },
    infrastructure: {
      nodesByProfile: { development: 1, production: 2, "business-critical": 3 },
      tiers: [{ upTo: 5e3, vmTier: "xs" }, { upTo: 25e3, vmTier: "s" }, { upTo: 5e4, vmTier: "m" }, { upTo: 1e5, vmTier: "l" }]
    },
    license: {
      label: "Application license", kind: "free",
      options: [{ id: "free", label: "Free / open source", description: "Apache Airflow license cost is $0.", monthly: 0, monthlyPerBlock: 0 }]
    }
  }
];
const defaultConfiguration = (app) => ({ profile: app.defaultProfile, capacity: app.capacity.default, license: app.license.options[0].id });
function calculateAppCost(app, configuration) {
  const profile = app.profiles[configuration.profile] ?? app.profiles[app.defaultProfile];
  const license = app.license.options.find((option) => option.id === configuration.license) ?? app.license.options[0];
  const additionalCapacity = Math.max(0, configuration.capacity - profile.includedCapacity);
  const additionalBlocks = Math.ceil(additionalCapacity / app.capacity.blockSize);
  const licenseBlocks = Math.ceil(configuration.capacity / app.capacity.blockSize);
  const operations = profile.monthly;
  const capacity = additionalBlocks * app.capacity.monthlyPerBlock;
  const licensing = license.monthly + licenseBlocks * license.monthlyPerBlock;
  return { operations, capacity, licensing, total: operations + capacity + licensing, includedCapacity: profile.includedCapacity };
}
const formatMoney = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
const formatCapacity = (value) => new Intl.NumberFormat("en-US").format(value);
export { calculateAppCost, calculatorApps, defaultConfiguration, environmentProfiles, formatCapacity, formatMoney };
