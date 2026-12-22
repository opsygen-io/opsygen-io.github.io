const HOURS_PER_MONTH = 730;
const cloudProviders = [
  { id: "azure", label: "Microsoft Azure", shortLabel: "Azure", region: "eastus", regionLabel: "East US", source: "Azure Retail Prices API" },
  { id: "aws", label: "Amazon Web Services", shortLabel: "AWS", region: "us-east-1", regionLabel: "US East (N. Virginia)", source: "RunsOn EC2 Pricing API / AWS price list" }
];
const vmTiers = [
  { id: "xs", label: "XS", description: "2 vCPU class", vms: { azure: ["Standard_D2s_v5", "Standard_E2s_v5"], aws: ["m6i.large", "r6i.large"] } },
  { id: "s", label: "S", description: "4 vCPU class", vms: { azure: ["Standard_D4s_v5", "Standard_E4s_v5"], aws: ["m6i.xlarge", "r6i.xlarge"] } },
  { id: "m", label: "M", description: "8 vCPU class", vms: { azure: ["Standard_D8s_v5", "Standard_E8s_v5"], aws: ["m6i.2xlarge", "r6i.2xlarge"] } },
  { id: "l", label: "L", description: "16 vCPU class", vms: { azure: ["Standard_D16s_v5", "Standard_E16s_v5"], aws: ["m6i.4xlarge", "r6i.4xlarge"] } },
  { id: "xl", label: "XL", description: "32 vCPU class", vms: { azure: ["Standard_D32s_v5", "Standard_E32s_v5"], aws: ["m6i.8xlarge", "r6i.8xlarge"] } },
  { id: "xxl", label: "XXL", description: "64 vCPU class", vms: { azure: ["Standard_D64s_v5", "Standard_E64s_v5"], aws: ["m6i.16xlarge", "r6i.16xlarge"] } }
];
const vmDefinitions = {
  azure: {
    Standard_D2s_v5: { sku: "Standard_D2s_v5", vcpu: 2, memoryGB: 8, family: "General purpose", fallbackHourly: 0.096 },
    Standard_E2s_v5: { sku: "Standard_E2s_v5", vcpu: 2, memoryGB: 16, family: "Memory optimized", fallbackHourly: 0.126 },
    Standard_D4s_v5: { sku: "Standard_D4s_v5", vcpu: 4, memoryGB: 16, family: "General purpose", fallbackHourly: 0.192 },
    Standard_E4s_v5: { sku: "Standard_E4s_v5", vcpu: 4, memoryGB: 32, family: "Memory optimized", fallbackHourly: 0.252 },
    Standard_D8s_v5: { sku: "Standard_D8s_v5", vcpu: 8, memoryGB: 32, family: "General purpose", fallbackHourly: 0.384 },
    Standard_E8s_v5: { sku: "Standard_E8s_v5", vcpu: 8, memoryGB: 64, family: "Memory optimized", fallbackHourly: 0.504 },
    Standard_D16s_v5: { sku: "Standard_D16s_v5", vcpu: 16, memoryGB: 64, family: "General purpose", fallbackHourly: 0.768 },
    Standard_E16s_v5: { sku: "Standard_E16s_v5", vcpu: 16, memoryGB: 128, family: "Memory optimized", fallbackHourly: 1.008 },
    Standard_D32s_v5: { sku: "Standard_D32s_v5", vcpu: 32, memoryGB: 128, family: "General purpose", fallbackHourly: 1.536 },
    Standard_E32s_v5: { sku: "Standard_E32s_v5", vcpu: 32, memoryGB: 256, family: "Memory optimized", fallbackHourly: 2.016 },
    Standard_D64s_v5: { sku: "Standard_D64s_v5", vcpu: 64, memoryGB: 256, family: "General purpose", fallbackHourly: 3.072 },
    Standard_E64s_v5: { sku: "Standard_E64s_v5", vcpu: 64, memoryGB: 512, family: "Memory optimized", fallbackHourly: 4.032 }
  },
  aws: {
    "m6i.large": { sku: "m6i.large", vcpu: 2, memoryGB: 8, family: "General purpose", fallbackHourly: 0.096 },
    "r6i.large": { sku: "r6i.large", vcpu: 2, memoryGB: 16, family: "Memory optimized", fallbackHourly: 0.126 },
    "m6i.xlarge": { sku: "m6i.xlarge", vcpu: 4, memoryGB: 16, family: "General purpose", fallbackHourly: 0.192 },
    "r6i.xlarge": { sku: "r6i.xlarge", vcpu: 4, memoryGB: 32, family: "Memory optimized", fallbackHourly: 0.252 },
    "m6i.2xlarge": { sku: "m6i.2xlarge", vcpu: 8, memoryGB: 32, family: "General purpose", fallbackHourly: 0.384 },
    "r6i.2xlarge": { sku: "r6i.2xlarge", vcpu: 8, memoryGB: 64, family: "Memory optimized", fallbackHourly: 0.504 },
    "m6i.4xlarge": { sku: "m6i.4xlarge", vcpu: 16, memoryGB: 64, family: "General purpose", fallbackHourly: 0.768 },
    "r6i.4xlarge": { sku: "r6i.4xlarge", vcpu: 16, memoryGB: 128, family: "Memory optimized", fallbackHourly: 1.008 },
    "m6i.8xlarge": { sku: "m6i.8xlarge", vcpu: 32, memoryGB: 128, family: "General purpose", fallbackHourly: 1.536 },
    "r6i.8xlarge": { sku: "r6i.8xlarge", vcpu: 32, memoryGB: 256, family: "Memory optimized", fallbackHourly: 2.016 },
    "m6i.16xlarge": { sku: "m6i.16xlarge", vcpu: 64, memoryGB: 256, family: "General purpose", fallbackHourly: 3.072 },
    "r6i.16xlarge": { sku: "r6i.16xlarge", vcpu: 64, memoryGB: 512, family: "Memory optimized", fallbackHourly: 4.032 }
  }
};
export { HOURS_PER_MONTH, cloudProviders, vmDefinitions, vmTiers };
