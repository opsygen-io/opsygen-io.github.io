import { HOURS_PER_MONTH } from "./vmMetadata";
const both = (azure, aws) => ({ azure, aws });
const applicationTopology = {
  "elastic-observability": [
    { id: "os-disk", label: "Operating system disks", category: "storage", description: "One OS disk attached to each Elastic node.", quantity: { kind: "per-node", value: 1 }, storage: { fixedGB: 128 }, implementations: both({ service: "Azure Managed Disks", sku: "Premium SSD", billingUnit: "GB-month" }, { service: "Amazon EBS", sku: "gp3", billingUnit: "GB-month" }), costStatus: "pending", note: "Disk performance tier and verified regional price required." },
    { id: "data-disk", label: "Elastic data disks", category: "storage", description: "Capacity-derived storage distributed across data nodes.", quantity: { kind: "per-node", value: 1 }, storage: { retentionDays: 30, distributedAcrossNodes: true }, implementations: both({ service: "Azure Managed Disks", sku: "Premium SSD", billingUnit: "GB-month" }, { service: "Amazon EBS", sku: "gp3", billingUnit: "GB-month" }), costStatus: "pending", note: "Planning size uses 30 days of raw ingestion; replication, compression, watermarks, and headroom are not yet modelled." },
    { id: "load-balancer", label: "Service load balancing", category: "networking", description: "Production entry point for Elastic API and UI traffic.", quantity: { kind: "fixed", value: 1 }, profiles: ["production", "business-critical"], implementations: both({ service: "Azure Load Balancer", sku: "Standard", billingUnit: "rule-hour + GB" }, { service: "Elastic Load Balancing", sku: "Application Load Balancer", billingUnit: "LCU-hour" }), costStatus: "pending", note: "Rules, LCU usage, and processed traffic require workload inputs." },
    { id: "backup", label: "Snapshot backup", category: "backup", description: "Elastic snapshots retained in object storage.", quantity: { kind: "fixed", value: 1 }, implementations: both({ service: "Azure Blob Storage", sku: "Cool / Archive tier TBD", billingUnit: "GB-month + operations" }, { service: "Amazon S3", sku: "Storage tier TBD", billingUnit: "GB-month + requests" }), costStatus: "pending", note: "Snapshot frequency, retention, compression, and storage tier required." },
    { id: "monitoring", label: "Platform monitoring", category: "managed-services", description: "Infrastructure logs, metrics, alerts, and diagnostics.", quantity: { kind: "fixed", value: 1 }, implementations: both({ service: "Azure Monitor", sku: "Log Analytics / Metrics", billingUnit: "GB ingested + retention" }, { service: "Amazon CloudWatch", sku: "Logs / Metrics / Alarms", billingUnit: "GB + metrics + alarms" }), costStatus: "pending", note: "Telemetry volume and retention required." },
    { id: "data-transfer", label: "Data transfer", category: "networking", description: "Internet egress and cross-zone or cross-region traffic.", quantity: { kind: "fixed", value: 1 }, implementations: both({ service: "Azure Bandwidth", sku: "Usage based", billingUnit: "GB" }, { service: "AWS Data Transfer", sku: "Usage based", billingUnit: "GB" }), costStatus: "excluded", note: "No traffic profile supplied; excluded rather than estimated as zero." }
  ],
  "apache-airflow": [
    { id: "os-disk", label: "Operating system disks", category: "storage", description: "One OS disk attached to each Airflow node.", quantity: { kind: "per-node", value: 1 }, storage: { fixedGB: 128 }, implementations: both({ service: "Azure Managed Disks", sku: "Premium SSD", billingUnit: "GB-month" }, { service: "Amazon EBS", sku: "gp3", billingUnit: "GB-month" }), costStatus: "pending", note: "Disk performance tier and verified regional price required." },
    { id: "metadata-database", label: "Airflow metadata database", category: "managed-services", description: "Managed PostgreSQL for DAG, task, and scheduler state.", quantity: { kind: "fixed", value: 1 }, implementations: both({ service: "Azure Database for PostgreSQL", sku: "Flexible Server · tier TBD", billingUnit: "vCore-hour + GB-month" }, { service: "Amazon RDS", sku: "PostgreSQL · instance TBD", billingUnit: "instance-hour + GB-month" }), costStatus: "pending", note: "HA, compute, storage, backup, and deployment tier required." },
    { id: "task-broker", label: "Task broker and result backend", category: "managed-services", description: "Executor-specific queue and result transport.", quantity: { kind: "fixed", value: 1 }, implementations: both({ service: "Azure Service Bus / Cache for Redis", sku: "Executor dependent", billingUnit: "operations / instance-hour" }, { service: "Amazon SQS / ElastiCache", sku: "Executor dependent", billingUnit: "requests / node-hour" }), costStatus: "pending", note: "Executor and broker architecture must be confirmed." },
    { id: "dag-storage", label: "DAG and log storage", category: "storage", description: "Persistent DAG artifacts, task logs, and remote log retention.", quantity: { kind: "fixed", value: 1 }, implementations: both({ service: "Azure Files / Blob Storage", sku: "Tier TBD", billingUnit: "GB-month + operations" }, { service: "Amazon EFS / S3", sku: "Tier TBD", billingUnit: "GB-month + requests" }), costStatus: "pending", note: "Deployment pattern, log volume, and retention required." },
    { id: "load-balancer", label: "Web service load balancing", category: "networking", description: "Production entry point for the Airflow web UI and API.", quantity: { kind: "fixed", value: 1 }, profiles: ["production", "business-critical"], implementations: both({ service: "Azure Load Balancer", sku: "Standard", billingUnit: "rule-hour + GB" }, { service: "Elastic Load Balancing", sku: "Application Load Balancer", billingUnit: "LCU-hour" }), costStatus: "pending", note: "Rules, LCU usage, and processed traffic require workload inputs." },
    { id: "monitoring", label: "Platform monitoring", category: "managed-services", description: "Infrastructure logs, metrics, alerts, and diagnostics.", quantity: { kind: "fixed", value: 1 }, implementations: both({ service: "Azure Monitor", sku: "Log Analytics / Metrics", billingUnit: "GB ingested + retention" }, { service: "Amazon CloudWatch", sku: "Logs / Metrics / Alarms", billingUnit: "GB + metrics + alarms" }), costStatus: "pending", note: "Telemetry volume and retention required." },
    { id: "data-transfer", label: "Data transfer", category: "networking", description: "Internet egress and cross-zone or cross-region traffic.", quantity: { kind: "fixed", value: 1 }, implementations: both({ service: "Azure Bandwidth", sku: "Usage based", billingUnit: "GB" }, { service: "AWS Data Transfer", sku: "Usage based", billingUnit: "GB" }), costStatus: "excluded", note: "No traffic profile supplied; excluded rather than estimated as zero." }
  ]
};
applicationTopology["elastic-siem"] = applicationTopology["elastic-observability"];
applicationTopology["elastic-search"] = applicationTopology["elastic-observability"].map((resource) => resource.id === "data-disk" ? { ...resource, description: "Storage sized from allocated compute until index and retention inputs are supplied.", storage: { fixedGB: 512 }, note: "Temporary 512 GB per-node planning allocation; index volume, retention, replicas, and headroom required." } : resource);
function resolveResourceBill(options) {
  const { app, configuration, provider, vm, nodes, hourly, vmPrice, priceSource } = options;
  const compute = {
    id: "application-vms",
    label: "Application virtual machines",
    category: "compute",
    description: `${vm.vcpu} vCPU and ${vm.memoryGB} GB memory per node; 730 hours per node monthly.`,
    quantity: nodes,
    service: provider === "azure" ? "Azure Virtual Machines" : "Amazon EC2",
    sku: vm.sku,
    billingUnit: "instance-hour",
    monthlyCost: hourly * HOURS_PER_MONTH * nodes,
    costStatus: "separate",
    priceStatus: vmPrice ? priceSource.startsWith("Live") ? "live" : "snapshot" : "fallback",
    priceSource,
    retrievedAt: vmPrice?.retrievedAt,
    note: "Linux on-demand compute; reservations, savings plans, spot, and taxes excluded."
  };
  const dependencies = (applicationTopology[app.id] ?? []).filter((resource) => !resource.profiles || resource.profiles.includes(configuration.profile)).map((resource) => {
    const implementation = resource.implementations[provider];
    const quantity = resource.quantity.kind === "per-node" ? nodes * resource.quantity.value : resource.quantity.value;
    let sizeGB;
    if (resource.storage?.fixedGB) sizeGB = resource.storage.fixedGB;
    if (resource.storage?.retentionDays) {
      const total = configuration.capacity * resource.storage.retentionDays;
      sizeGB = Math.ceil(resource.storage.distributedAcrossNodes ? total / nodes : total);
    }
    return {
      id: resource.id,
      label: resource.label,
      category: resource.category,
      description: resource.description,
      quantity,
      sizeGB,
      ...implementation,
      monthlyCost: resource.costStatus === "included" ? 0 : null,
      costStatus: resource.costStatus,
      priceSource: resource.costStatus === "excluded" ? "Not estimated" : "Pricing input required",
      note: resource.note
    };
  });
  return [compute, ...dependencies];
}
const categoryLabels = {
  compute: "Compute",
  storage: "Storage",
  "managed-services": "Managed services",
  networking: "Networking",
  backup: "Backup"
};
export {
  applicationTopology,
  categoryLabels,
  resolveResourceBill
};
