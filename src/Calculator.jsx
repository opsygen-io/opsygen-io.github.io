import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Activity, ArrowUpRight, Check, Cloud, Database, Minus, Plus, RotateCcw, Server, ShieldCheck, SlidersHorizontal, Workflow } from "lucide-react";
import {
  calculatorApps,
  calculateAppCost,
  defaultConfiguration,
  environmentProfiles,
  formatCapacity,
  formatMoney
} from "./calculatorMetadata";
import { cloudProviders, HOURS_PER_MONTH, vmDefinitions, vmTiers } from "./vmMetadata";
import { fetchLiveVmPrice, loadVmPriceSnapshot } from "./vmPricing";
import { categoryLabels, resolveResourceBill } from "./topologyMetadata";
import TopologyBOM from "./TopologyBOM";
const icons = {
  activity: Activity,
  shield: ShieldCheck,
  database: Database,
  workflow: Workflow
};
function Calculator() {
  const [selectedAppId, setSelectedAppId] = useState(calculatorApps[0].id);
  const [configuration, setConfiguration] = useState(() => defaultConfiguration(calculatorApps[0]));
  const [provider, setProvider] = useState("azure");
  const [vmChoices, setVmChoices] = useState({});
  const [snapshot, setSnapshot] = useState(null);
  const [livePrices, setLivePrices] = useState({});
  const [pendingPriceKey, setPendingPriceKey] = useState("");
  const app = calculatorApps.find((item) => item.id === selectedAppId) ?? calculatorApps[0];
  const cost = calculateAppCost(app, configuration);
  const profile = environmentProfiles.find((item) => item.id === configuration.profile);
  const license = app.license.options.find((item) => item.id === configuration.license);
  const providerMetadata = cloudProviders.find((item) => item.id === provider);
  const marketplaceUrl = app.marketplace[provider];
  const tierId = app.infrastructure.tiers.find((item) => configuration.capacity <= item.upTo)?.vmTier ?? app.infrastructure.tiers[app.infrastructure.tiers.length - 1].vmTier;
  const tier = vmTiers.find((item) => item.id === tierId) ?? vmTiers[0];
  const allowedSkus = tier.vms[provider];
  const selectedSku = allowedSkus.includes(vmChoices[app.id]) ? vmChoices[app.id] : allowedSkus[0];
  const vm = vmDefinitions[provider][selectedSku];
  const nodes = app.infrastructure.nodesByProfile[configuration.profile] ?? 1;
  const priceKey = `${provider}:${vm.sku}`;
  const livePrice = livePrices[priceKey];
  const snapshotPrice = snapshot?.providers[provider]?.prices?.[vm.sku];
  const priceRecord = livePrice ?? snapshotPrice;
  const hourly = priceRecord?.hourly ?? vm.fallbackHourly;
  const infrastructure = hourly * HOURS_PER_MONTH * nodes;
  const total = cost.total + infrastructure;
  const priceSource = pendingPriceKey === priceKey ? "Checking live price…" : livePrice ? `Live · ${livePrice.source}` : snapshotPrice ? `Snapshot · ${snapshotPrice.source} · ${new Date(snapshotPrice.retrievedAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}` : "Fallback metadata · live source unavailable";
  const resources = resolveResourceBill({ app, configuration, provider, vm, nodes, hourly, vmPrice: priceRecord, priceSource });
  const pendingResources = resources.filter((resource) => resource.costStatus === "pending");
  const excludedResources = resources.filter((resource) => resource.costStatus === "excluded");
  const categoryCost = (category) => resources.filter((resource) => resource.category === category).reduce((sum, resource) => sum + (resource.monthlyCost ?? 0), 0);
  useEffect(() => {
    loadVmPriceSnapshot().then(setSnapshot).catch(() => setSnapshot(null));
  }, []);
  useEffect(() => {
    let active = true;
    setPendingPriceKey(priceKey);
    fetchLiveVmPrice(provider, vm.sku).then((record) => {
      if (active && record) setLivePrices((current) => ({ ...current, [priceKey]: record }));
    }).catch(() => {
    }).finally(() => {
      if (active) setPendingPriceKey("");
    });
    return () => {
      active = false;
    };
  }, [priceKey, provider, vm.sku]);
  const selectApp = (nextApp) => {
    if (nextApp.id === selectedAppId) return;
    setSelectedAppId(nextApp.id);
    setConfiguration(defaultConfiguration(nextApp));
  };
  const updateConfiguration = (patch) => {
    setConfiguration((current) => ({ ...current, ...patch }));
  };
  const reset = () => {
    setSelectedAppId(calculatorApps[0].id);
    setConfiguration(defaultConfiguration(calculatorApps[0]));
    setProvider("azure");
    setVmChoices({});
  };
  const estimateText = [
    "OPSYGEN MANAGED ENVIRONMENT ESTIMATE",
    "",
    `TOTAL OF PRICED RESOURCES: ${formatMoney(total)}/month`,
    `PRICED ANNUAL TOTAL: ${formatMoney(total * 12)}/year`,
    "",
    app.name.toUpperCase(),
    `Cloud: ${providerMetadata.label} · ${providerMetadata.regionLabel}`,
    `Profile: ${profile?.label}`,
    `${app.capacity.label}: ${formatCapacity(configuration.capacity)} ${app.capacity.unit}`,
    `${app.license.label}: ${license?.label}`,
    `VM t-shirt: ${tier.label} · ${tier.description}`,
    `VM: ${nodes} × ${vm.sku} · ${vm.vcpu} vCPU · ${vm.memoryGB} GB memory per node`,
    `VM hourly rate: $${hourly.toFixed(3)} per node · ${HOURS_PER_MONTH} hours/month`,
    `VM price source: ${priceSource}`,
    `Managed operations: ${formatMoney(cost.operations)}/month`,
    `Additional capacity: ${formatMoney(cost.capacity)}/month`,
    `License allowance: ${formatMoney(cost.licensing)}/month`,
    `Cloud VM compute: ${formatMoney(infrastructure)}/month`,
    `Total of priced resources: ${formatMoney(total)}/month`,
    "",
    "INFRASTRUCTURE BILL OF MATERIALS",
    ...resources.map((resource) => `- ${resource.label}: ${resource.quantity} × ${resource.sku}${resource.sizeGB ? ` · ${resource.sizeGB} GB each` : ""} · ${resource.costStatus.toUpperCase()} · ${resource.monthlyCost === null ? resource.costStatus === "excluded" ? "excluded from total" : "price pending" : `${formatMoney(resource.monthlyCost)}/month`} · ${resource.priceSource}`),
    "",
    "ASSUMPTIONS",
    "- Managed service prices are illustrative USD planning values; final pricing is confirmed by Opsygen.",
    "- VM compute uses Linux on-demand hourly rates and 730 hours per node per month.",
    "- Cloud dependencies are listed in the BOM. Pending resources are not included in the total and are never assumed to be free.",
    "- Data transfer, taxes, reservations, savings plans, and marketplace charges are excluded.",
    "- Elastic Enterprise values are planning allowances, not Elastic list pricing.",
    "- Apache Airflow is open source; its license allowance is $0.",
    "",
    "—",
    "Prepared via opsygen.io/#/calculator"
  ].join("\n");
  const mailto = `mailto:Opsygen%20%3Cinfo@opsygen.io%3E?subject=${encodeURIComponent("Managed environment estimate request")}&body=${encodeURIComponent(estimateText)}`;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("section", { className: "sub-hero calculator-hero", children: /* @__PURE__ */ jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsx("span", { className: "section-kicker", children: "MANAGED ENVIRONMENT ESTIMATOR" }),
      /* @__PURE__ */ jsxs("h1", { children: [
        "Shape the environment.",
        /* @__PURE__ */ jsx("br", {}),
        /* @__PURE__ */ jsx("span", { children: "See the operating cost." })
      ] }),
      /* @__PURE__ */ jsx("p", { children: "Select one application and cloud, size the service, and compare VM and license options. Every line in the estimate is traceable to reusable metadata." }),
      /* @__PURE__ */ jsxs("div", { className: "calculator-hero-note", children: [
        /* @__PURE__ */ jsx(SlidersHorizontal, { size: 16 }),
        " Illustrative managed prices · VM rates from identified pricing sources"
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "section calculator-section", children: /* @__PURE__ */ jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsxs("div", { className: "calculator-cloud-selector", children: [
        /* @__PURE__ */ jsxs("div", { className: "calculator-cloud-title", children: [
          /* @__PURE__ */ jsx(Cloud, { size: 21 }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h2", { children: "Cloud provider" }),
            /* @__PURE__ */ jsx("p", { children: "Choose the cloud and pricing region for this estimate." })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "calculator-provider-options", role: "radiogroup", "aria-label": "Cloud provider", children: cloudProviders.map((item) => {
          const active = provider === item.id;
          return /* @__PURE__ */ jsxs("button", { type: "button", role: "radio", "aria-checked": active, className: `calculator-provider-card ${item.id} ${active ? "active" : ""}`, onClick: () => setProvider(item.id), children: [
            /* @__PURE__ */ jsxs("span", { className: "calculator-provider-top", children: [
              /* @__PURE__ */ jsx(Cloud, { size: 22 }),
              /* @__PURE__ */ jsx("span", { className: "calculator-provider-check", children: active && /* @__PURE__ */ jsx(Check, { size: 13 }) })
            ] }),
            /* @__PURE__ */ jsx("strong", { children: item.shortLabel }),
            /* @__PURE__ */ jsxs("span", { className: "calculator-provider-region", children: [
              item.regionLabel,
              /* @__PURE__ */ jsx("small", { children: item.region })
            ] }),
            /* @__PURE__ */ jsx("span", { className: "calculator-provider-basis", children: "Linux · On-demand" })
          ] }, item.id);
        }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "calculator-layout", children: [
        /* @__PURE__ */ jsxs("div", { className: "calculator-workspace", children: [
          /* @__PURE__ */ jsxs("div", { className: "calculator-step-heading", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "01" }),
              /* @__PURE__ */ jsx("h2", { children: "Select application" })
            ] }),
            /* @__PURE__ */ jsxs("button", { className: "text-button calculator-reset", onClick: reset, children: [
              /* @__PURE__ */ jsx(RotateCcw, { size: 14 }),
              "Reset"
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "calculator-app-grid", role: "radiogroup", "aria-label": "Application", children: calculatorApps.map((item) => {
            const Icon = icons[item.icon];
            const active = item.id === selectedAppId;
            return /* @__PURE__ */ jsxs("label", { className: `calculator-app-option ${active ? "selected" : ""}`, children: [
              /* @__PURE__ */ jsx("input", { type: "radio", name: "calculator-application", checked: active, onChange: () => selectApp(item) }),
              /* @__PURE__ */ jsx("span", { className: "calculator-app-check", children: active && /* @__PURE__ */ jsx(Check, { size: 13 }) }),
              /* @__PURE__ */ jsx(Icon, { size: 21 }),
              /* @__PURE__ */ jsx("strong", { children: item.shortName }),
              /* @__PURE__ */ jsx("small", { children: item.description }),
              /* @__PURE__ */ jsx("span", { className: "calculator-license-tag", children: item.license.kind === "free" ? "OPEN SOURCE" : "BASIC OR ENTERPRISE" })
            ] }, item.id);
          }) }),
          /* @__PURE__ */ jsxs("div", { className: "calculator-step-heading configuration-heading", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "02" }),
              /* @__PURE__ */ jsx("h2", { children: "Configure service" })
            ] }),
            /* @__PURE__ */ jsx("small", { children: app.shortName })
          ] }),
          /* @__PURE__ */ jsxs("article", { className: "calculator-config", children: [
            /* @__PURE__ */ jsxs("div", { className: "calculator-config-head", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx(Server, { size: 20 }),
                /* @__PURE__ */ jsx("h3", { children: app.shortName })
              ] }),
              /* @__PURE__ */ jsxs("strong", { children: [
                formatMoney(total),
                /* @__PURE__ */ jsx("span", { children: "/mo" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "calculator-control", children: [
              /* @__PURE__ */ jsx("label", { children: "Environment profile" }),
              /* @__PURE__ */ jsx("div", { className: "calculator-segments profile-segments", children: environmentProfiles.map((item) => /* @__PURE__ */ jsx("button", { className: configuration.profile === item.id ? "active" : "", onClick: () => updateConfiguration({ profile: item.id }), children: item.label }, item.id)) }),
              /* @__PURE__ */ jsxs("p", { children: [
                profile?.description,
                " Includes ",
                formatCapacity(cost.includedCapacity),
                " ",
                app.capacity.unit,
                " and ",
                nodes,
                " VM ",
                nodes === 1 ? "node" : "nodes",
                "."
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "calculator-control", children: [
              /* @__PURE__ */ jsxs("div", { className: "calculator-capacity-label", children: [
                /* @__PURE__ */ jsx("label", { htmlFor: `capacity-${app.id}`, children: app.capacity.label }),
                /* @__PURE__ */ jsxs("output", { children: [
                  formatCapacity(configuration.capacity),
                  " ",
                  /* @__PURE__ */ jsx("span", { children: app.capacity.unit })
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "calculator-range-row", children: [
                /* @__PURE__ */ jsx("button", { "aria-label": `Decrease ${app.capacity.label}`, disabled: configuration.capacity <= app.capacity.min, onClick: () => updateConfiguration({ capacity: Math.max(app.capacity.min, configuration.capacity - app.capacity.step) }), children: /* @__PURE__ */ jsx(Minus, { size: 16 }) }),
                /* @__PURE__ */ jsx("input", { id: `capacity-${app.id}`, type: "range", min: app.capacity.min, max: app.capacity.max, step: app.capacity.step, value: configuration.capacity, onChange: (event) => updateConfiguration({ capacity: Number(event.target.value) }) }),
                /* @__PURE__ */ jsx("button", { "aria-label": `Increase ${app.capacity.label}`, disabled: configuration.capacity >= app.capacity.max, onClick: () => updateConfiguration({ capacity: Math.min(app.capacity.max, configuration.capacity + app.capacity.step) }), children: /* @__PURE__ */ jsx(Plus, { size: 16 }) })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "calculator-range-limits", children: [
                /* @__PURE__ */ jsxs("span", { children: [
                  formatCapacity(app.capacity.min),
                  " ",
                  app.capacity.unit
                ] }),
                /* @__PURE__ */ jsxs("span", { children: [
                  formatCapacity(app.capacity.max),
                  " ",
                  app.capacity.unit
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "calculator-control calculator-vm-control", children: [
              /* @__PURE__ */ jsxs("div", { className: "calculator-vm-heading", children: [
                /* @__PURE__ */ jsx("label", { htmlFor: "calculator-vm", children: "Virtual machine" }),
                /* @__PURE__ */ jsxs("span", { children: [
                  tier.label,
                  " · ",
                  tier.description
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "calculator-vm-select", children: [
                /* @__PURE__ */ jsx(Server, { size: 17 }),
                /* @__PURE__ */ jsx("select", { id: "calculator-vm", value: vm.sku, onChange: (event) => setVmChoices((current) => ({ ...current, [app.id]: event.target.value })), children: allowedSkus.map((sku) => {
                  const option = vmDefinitions[provider][sku];
                  return /* @__PURE__ */ jsxs("option", { value: sku, children: [
                    sku,
                    " · ",
                    option.vcpu,
                    " vCPU · ",
                    option.memoryGB,
                    " GB"
                  ] }, sku);
                }) })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "calculator-vm-meta", children: [
                /* @__PURE__ */ jsxs("span", { children: [
                  /* @__PURE__ */ jsxs("b", { children: [
                    nodes,
                    " ×"
                  ] }),
                  " ",
                  vm.sku
                ] }),
                /* @__PURE__ */ jsx("span", { children: vm.family }),
                /* @__PURE__ */ jsxs("span", { children: [
                  /* @__PURE__ */ jsx("b", { children: formatMoney(infrastructure) }),
                  "/month"
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: `calculator-price-source ${livePrice ? "live" : ""}`, children: [
                /* @__PURE__ */ jsx("span", {}),
                priceSource
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "calculator-control", children: [
              /* @__PURE__ */ jsx("label", { children: app.license.label }),
              app.license.kind === "free" ? /* @__PURE__ */ jsxs("div", { className: "calculator-free-license", children: [
                /* @__PURE__ */ jsx(Check, { size: 15 }),
                "Free / open source",
                /* @__PURE__ */ jsx("span", { children: "$0 license allowance" })
              ] }) : /* @__PURE__ */ jsx("div", { className: "calculator-segments license-segments", children: app.license.options.map((option) => /* @__PURE__ */ jsxs("button", { className: configuration.license === option.id ? "active" : "", onClick: () => updateConfiguration({ license: option.id }), children: [
                option.label,
                /* @__PURE__ */ jsx("span", { children: option.monthly === 0 && option.monthlyPerBlock === 0 ? "$0" : "Commercial" })
              ] }, option.id)) }),
              /* @__PURE__ */ jsx("p", { children: license?.description })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "calculator-config-breakdown", children: [
              /* @__PURE__ */ jsxs("span", { children: [
                "Operations ",
                /* @__PURE__ */ jsx("b", { children: formatMoney(cost.operations) })
              ] }),
              /* @__PURE__ */ jsxs("span", { children: [
                "Extra capacity ",
                /* @__PURE__ */ jsx("b", { children: formatMoney(cost.capacity) })
              ] }),
              /* @__PURE__ */ jsxs("span", { children: [
                "License ",
                /* @__PURE__ */ jsx("b", { children: formatMoney(cost.licensing) })
              ] }),
              /* @__PURE__ */ jsxs("span", { children: [
                "Cloud VMs ",
                /* @__PURE__ */ jsx("b", { children: formatMoney(infrastructure) })
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("aside", { className: "calculator-summary", children: [
          /* @__PURE__ */ jsx("span", { className: "section-kicker", children: "PLANNING ESTIMATE" }),
          /* @__PURE__ */ jsx("h2", { children: "Monthly environment" }),
          /* @__PURE__ */ jsxs("div", { className: "calculator-total", children: [
            /* @__PURE__ */ jsx("strong", { children: formatMoney(total) }),
            /* @__PURE__ */ jsx("span", { children: "USD / month" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "calculator-total-label", children: "Total of priced resources" }),
          /* @__PURE__ */ jsxs("div", { className: "calculator-annual", children: [
            "Priced annual total ",
            /* @__PURE__ */ jsx("b", { children: formatMoney(total * 12) })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "calculator-summary-apps", children: /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsxs("span", { children: [
              app.shortName,
              /* @__PURE__ */ jsxs("small", { children: [
                providerMetadata.shortLabel,
                " · ",
                tier.label,
                " · ",
                nodes,
                " ",
                nodes === 1 ? "node" : "nodes"
              ] })
            ] }),
            /* @__PURE__ */ jsx("b", { children: formatMoney(total) })
          ] }) }),
          /* @__PURE__ */ jsxs("div", { className: "calculator-summary-breakdown", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "Managed operations" }),
              /* @__PURE__ */ jsx("b", { children: formatMoney(cost.operations) })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "Additional capacity" }),
              /* @__PURE__ */ jsx("b", { children: formatMoney(cost.capacity) })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "License allowances" }),
              /* @__PURE__ */ jsx("b", { children: formatMoney(cost.licensing) })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: "Cloud VM compute" }),
              /* @__PURE__ */ jsx("b", { children: formatMoney(infrastructure) })
            ] }),
            ["storage", "managed-services", "networking", "backup"].map((category) => /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { children: categoryLabels[category] }),
              /* @__PURE__ */ jsx("b", { children: resources.some((resource) => resource.category === category && resource.costStatus === "pending") ? "Pending" : formatMoney(categoryCost(category)) })
            ] }, category))
          ] }),
          (pendingResources.length > 0 || excludedResources.length > 0) && /* @__PURE__ */ jsxs("div", { className: "calculator-coverage-note", children: [
            /* @__PURE__ */ jsx("b", { children: "Partial environment estimate" }),
            /* @__PURE__ */ jsxs("span", { children: [
              pendingResources.length,
              " prices pending · ",
              excludedResources.length,
              " excluded"
            ] })
          ] }),
          /* @__PURE__ */ jsxs("a", { className: "button button-primary", href: mailto, children: [
            "Request detailed estimate ",
            /* @__PURE__ */ jsx(ArrowUpRight, { size: 17 })
          ] }),
          marketplaceUrl ? /* @__PURE__ */ jsxs("a", { className: `button ${provider === "aws" ? "button-aws" : "button-primary"}`, href: marketplaceUrl, target: "_blank", rel: "noreferrer", children: [
            "Get it Now ",
            /* @__PURE__ */ jsx(ArrowUpRight, { size: 17 })
          ] }) : /* @__PURE__ */ jsxs("button", { className: "button button-ghost", disabled: true, title: `Direct ${providerMetadata.shortLabel} marketplace link not configured`, children: [
            "Get it Now ",
            /* @__PURE__ */ jsx(ArrowUpRight, { size: 17 })
          ] }),
          !marketplaceUrl && /* @__PURE__ */ jsxs("p", { className: "calculator-marketplace-note", children: [
            "Direct ",
            providerMetadata.shortLabel,
            " listing link pending."
          ] }),
          /* @__PURE__ */ jsx("p", { className: "calculator-disclaimer", children: "Managed prices are planning estimates. The total includes only priced resources. Pending dependencies, data transfer, taxes, reservations, savings plans, and marketplace charges are not included." })
        ] })
      ] }),
      /* @__PURE__ */ jsx(TopologyBOM, { resources })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "section calculator-model-section", children: /* @__PURE__ */ jsxs("div", { className: "container calculator-model-grid", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("span", { className: "section-kicker", children: "EXTENSIBLE BY DESIGN" }),
        /* @__PURE__ */ jsxs("h2", { children: [
          "New application.",
          /* @__PURE__ */ jsx("br", {}),
          "Same calculation model."
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "calculator-model-points", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("span", { children: "01" }),
          /* @__PURE__ */ jsxs("p", { children: [
            /* @__PURE__ */ jsx("strong", { children: "Application metadata" }),
            "Defines capacity units, limits, VM thresholds, node counts, and license options."
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("span", { children: "02" }),
          /* @__PURE__ */ jsxs("p", { children: [
            /* @__PURE__ */ jsx("strong", { children: "Reusable VM t-shirts" }),
            "Maps each capacity level to approved Azure/AWS general-purpose or memory-optimized SKUs."
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("span", { children: "03" }),
          /* @__PURE__ */ jsxs("p", { children: [
            /* @__PURE__ */ jsx("strong", { children: "Separate pricing sources" }),
            "Combines managed prices with live AWS lookups and refreshable Azure retail snapshots without hard-coding prices into components."
          ] })
        ] })
      ] })
    ] }) })
  ] });
}
export {
  Calculator as default
};
