// Page text and links only. All prices and sizes come from calculatorPrices.json.
export const cloudProviders = [
  { id: "azure", label: "Microsoft Azure", shortLabel: "Azure", regionLabel: "East US" },
  { id: "aws", label: "Amazon Web Services", shortLabel: "AWS", regionLabel: "US East (N. Virginia)" }
];
export const environmentProfiles = [
  { id: "development", label: "Development", description: "Non-production validation and testing." },
  { id: "production", label: "Production", description: "Managed production service." },
  { id: "business_critical", label: "Business critical", description: "Higher capacity and operational coverage." }
];
export const licenceOptions = [
  { id: "own", label: "Bring your own", description: "You already have an Elastic licence. Nothing is added to the total." },
  { id: "buy", label: "Buy from us", description: "The Elastic licence is added to the total." }
];
export const appDetails = {
  elastic_observability_apm: {
    name: "Managed Elastic Observability & APM", shortName: "Observability & APM", icon: "activity",
    description: "Logs, metrics, traces, infrastructure, and application performance.",
    marketplace: { azure: "https://marketplace.microsoft.com/en-us/product/ivedhainc1735947675752.ivedha-msp-elastic-platform", aws: "" }
  },
  elastic_siem: {
    name: "Managed Elastic SIEM & Security Analytics", shortName: "SIEM & Security", icon: "shield",
    description: "Security event collection, detection, investigation, and monitoring.",
    marketplace: { azure: "", aws: "" }
  },
  elastic_search_vector: {
    name: "Managed Elastic Search & Vector Database", shortName: "Search & Vector DB", icon: "database",
    description: "Enterprise search, semantic retrieval, and AI-powered applications.",
    marketplace: { azure: "", aws: "" }
  },
  apache_airflow: {
    name: "Managed Apache Airflow", shortName: "Apache Airflow", icon: "workflow",
    description: "Workflow orchestration for data, analytics, and business automation.",
    marketplace: { azure: "", aws: "" }
  }
};
