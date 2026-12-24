const startingPriceModel = {
  currency: "USD",
  period: "month",
  regions: { azure: "eastus", aws: "us-east-1" },
  price_label: "from",
  note: "Starting price for cloud infrastructure. Elastic licence, managed service, support and taxes are not included. Your cost depends on data volume and can be much higher.",
  apps: [
    {
      id: "elastic-observability",
      name: "Observability",
      profiles: [
        { profile: "development", from_usd: { azure: 1230, aws: 1080 }, size: "10 GB/day, 30 days searchable, 180 days in snapshots", elastic_erus: 1 },
        { profile: "production", from_usd: { azure: 2660, aws: 2440 }, size: "100 GB/day, 30 days searchable, 180 days in snapshots", elastic_erus: 2 },
        { profile: "business_critical", from_usd: { azure: 7130, aws: 6910 }, size: "500 GB/day, 30 days searchable, 180 days in snapshots", elastic_erus: 4 }
      ]
    },
    {
      id: "elastic-siem",
      name: "SIEM",
      profiles: [
        { profile: "development", from_usd: { azure: 1110, aws: 990 }, size: "10 GB/day, 30 days searchable, 180 days in snapshots", machine_learning: "Basic machine learning for testing", elastic_erus: 1 },
        { profile: "production", from_usd: { azure: 3810, aws: 3400 }, size: "90 GB/day, 30 days searchable, 180 days in snapshots", machine_learning: "Machine learning included", elastic_erus: 2 },
        { profile: "business_critical", from_usd: { azure: 8970, aws: 8260 }, size: "500 GB/day, 30 days searchable, 180 days in snapshots", machine_learning: "Machine learning included", elastic_erus: 5 }
      ]
    },
    {
      id: "elastic-search",
      name: "Search",
      profiles: [
        { profile: "development", from_usd: { azure: 1140, aws: 1010 }, size: "5 GB index, data is not deleted", elastic_erus: 1 },
        { profile: "production", from_usd: { azure: 1900, aws: 1640 }, size: "20 GB index, data is not deleted", elastic_erus: 2 },
        { profile: "business_critical", from_usd: { azure: 2700, aws: 2350 }, size: "50 GB index, data is not deleted", elastic_erus: 3 }
      ]
    },
    {
      id: "apache-airflow",
      name: "Airflow",
      profiles: [
        { profile: "development", from_usd: { azure: 1070, aws: 930 } },
        { profile: "production", from_usd: { azure: 1220, aws: 1080 } },
        { profile: "business_critical", from_usd: { azure: 1430, aws: 1320 } }
      ]
    }
  ]
};
function getStartingProfile(appId, profile) {
  const app = startingPriceModel.apps.find((item) => item.id === appId);
  const profileId = profile.replace(/-/g, "_");
  return app?.profiles.find((item) => item.profile === profileId) ?? app?.profiles[0];
}
export {
  getStartingProfile,
  startingPriceModel
};
