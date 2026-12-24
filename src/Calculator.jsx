import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Activity, ArrowUpRight, Check, Cloud, Database, Info, Minus, Plus, RotateCcw, Server, ShieldCheck, SlidersHorizontal, Workflow } from "lucide-react";
import { calculatorApps, calculateAppCost, defaultConfiguration, environmentProfiles, formatCapacity, formatMoney } from "./calculatorMetadata";
import { cloudProviders } from "./vmMetadata";
import { getStartingProfile, startingPriceModel } from "./startingPrices";
const icons = { activity: Activity, shield: ShieldCheck, database: Database, workflow: Workflow };
function Calculator() {
  const [selectedAppId, setSelectedAppId] = useState(calculatorApps[0].id);
  const [configuration, setConfiguration] = useState(() => defaultConfiguration(calculatorApps[0]));
  const [provider, setProvider] = useState("azure");
  const app = calculatorApps.find((item) => item.id === selectedAppId) ?? calculatorApps[0];
  const cost = calculateAppCost(app, configuration);
  const profile = environmentProfiles.find((item) => item.id === configuration.profile);
  const license = app.license.options.find((item) => item.id === configuration.license);
  const providerMetadata = cloudProviders.find((item) => item.id === provider);
  const starting = getStartingProfile(app.id, configuration.profile);
  const infrastructure = starting.from_usd[provider];
  const total = cost.total + infrastructure;
  const marketplaceUrl = app.marketplace[provider];
  const selectApp = (nextApp) => {
    if (nextApp.id === selectedAppId) return;
    setSelectedAppId(nextApp.id);
    setConfiguration(defaultConfiguration(nextApp));
  };
  const updateConfiguration = (patch) => setConfiguration((current) => ({ ...current, ...patch }));
  const reset = () => {
    setSelectedAppId(calculatorApps[0].id);
    setConfiguration(defaultConfiguration(calculatorApps[0]));
    setProvider("azure");
  };
  const estimateText = [
    "OPSYGEN MANAGED ENVIRONMENT ESTIMATE",
    "",
    `FROM: ${formatMoney(total)}/month`,
    `FROM ANNUAL: ${formatMoney(total * 12)}/year`,
    "",
    app.name.toUpperCase(),
    `Cloud: ${providerMetadata.label} · ${providerMetadata.regionLabel}`,
    `Profile: ${profile?.label}`,
    `${app.capacity.label}: ${formatCapacity(configuration.capacity)} ${app.capacity.unit}`,
    `${app.license.label}: ${license?.label}`,
    starting.size ? `Starting infrastructure size: ${starting.size}` : "",
    starting.elastic_erus ? `Elastic resource units: ${starting.elastic_erus}` : "",
    starting.machine_learning ? `Machine learning: ${starting.machine_learning}` : "",
    `Managed operations: ${formatMoney(cost.operations)}/month`,
    `Additional capacity: ${formatMoney(cost.capacity)}/month`,
    `License allowance: ${formatMoney(cost.licensing)}/month`,
    `Cloud infrastructure from: ${formatMoney(infrastructure)}/month`,
    `Combined planning estimate from: ${formatMoney(total)}/month`,
    "",
    "PRICING BASIS",
    startingPriceModel.note,
    "- The cloud amount is a starting price for the selected application, profile, and cloud.",
    "- Managed operations, capacity, and licence rows are separate illustrative Opsygen planning values.",
    "- Actual infrastructure cost depends on workload and can be much higher.",
    "- Apache Airflow is open source; its licence allowance is $0.",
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
      /* @__PURE__ */ jsx("p", { children: "Select one application, environment profile, and cloud. See a transparent starting infrastructure price alongside managed operations and licence allowances." }),
      /* @__PURE__ */ jsxs("div", { className: "calculator-hero-note", children: [
        /* @__PURE__ */ jsx(SlidersHorizontal, { size: 16 }),
        " Cloud infrastructure from pricing · Managed values shown separately"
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
            /* @__PURE__ */ jsx("span", { className: "calculator-provider-basis", children: "Starting infrastructure price" })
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
                /* @__PURE__ */ jsx("small", { children: "from " }),
                formatMoney(total),
                /* @__PURE__ */ jsx("span", { children: "/mo" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "calculator-control", children: [
              /* @__PURE__ */ jsx("label", { children: "Environment profile" }),
              /* @__PURE__ */ jsx("div", { className: "calculator-segments profile-segments", children: environmentProfiles.map((item) => /* @__PURE__ */ jsx("button", { className: configuration.profile === item.id ? "active" : "", onClick: () => updateConfiguration({ profile: item.id }), children: item.label }, item.id)) }),
              /* @__PURE__ */ jsxs("p", { children: [
                profile?.description,
                " Managed service includes ",
                formatCapacity(cost.includedCapacity),
                " ",
                app.capacity.unit,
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
            /* @__PURE__ */ jsxs("div", { className: "starting-infrastructure", children: [
              /* @__PURE__ */ jsxs("div", { className: "starting-infrastructure-head", children: [
                /* @__PURE__ */ jsx("span", { children: "Cloud infrastructure" }),
                /* @__PURE__ */ jsxs("strong", { children: [
                  /* @__PURE__ */ jsx("small", { children: "from" }),
                  " ",
                  formatMoney(infrastructure),
                  /* @__PURE__ */ jsx("span", { children: "/month" })
                ] })
              ] }),
              starting.size && /* @__PURE__ */ jsx("p", { children: starting.size }),
              /* @__PURE__ */ jsxs("div", { className: "starting-infrastructure-tags", children: [
                starting.elastic_erus && /* @__PURE__ */ jsxs("span", { children: [
                  starting.elastic_erus,
                  " Elastic ",
                  starting.elastic_erus === 1 ? "ERU" : "ERUs"
                ] }),
                starting.machine_learning && /* @__PURE__ */ jsx("span", { children: starting.machine_learning }),
                /* @__PURE__ */ jsxs("span", { children: [
                  providerMetadata.shortLabel,
                  " · ",
                  providerMetadata.region
                ] })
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
                "Cloud from ",
                /* @__PURE__ */ jsx("b", { children: formatMoney(infrastructure) })
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("aside", { className: "calculator-summary", children: [
          /* @__PURE__ */ jsx("span", { className: "section-kicker", children: "PLANNING ESTIMATE" }),
          /* @__PURE__ */ jsx("h2", { children: "Monthly environment" }),
          /* @__PURE__ */ jsx("div", { className: "calculator-price-prefix", children: "from" }),
          /* @__PURE__ */ jsxs("div", { className: "calculator-total", children: [
            /* @__PURE__ */ jsx("strong", { children: formatMoney(total) }),
            /* @__PURE__ */ jsx("span", { children: "USD / month" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "calculator-total-label", children: "Combined planning estimate" }),
          /* @__PURE__ */ jsxs("div", { className: "calculator-annual", children: [
            "Annual planning total ",
            /* @__PURE__ */ jsxs("b", { children: [
              "from ",
              formatMoney(total * 12)
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "calculator-summary-apps", children: /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsxs("span", { children: [
              app.shortName,
              /* @__PURE__ */ jsxs("small", { children: [
                providerMetadata.shortLabel,
                " · ",
                profile?.label
              ] })
            ] }),
            /* @__PURE__ */ jsxs("b", { children: [
              "from ",
              formatMoney(total)
            ] })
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
              /* @__PURE__ */ jsx("span", { children: "Cloud infrastructure" }),
              /* @__PURE__ */ jsxs("b", { children: [
                "from ",
                formatMoney(infrastructure)
              ] })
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
          /* @__PURE__ */ jsxs("p", { className: "calculator-disclaimer", children: [
            startingPriceModel.note,
            " Managed operations and licence amounts above are separate illustrative planning values."
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "starting-price-note", children: [
        /* @__PURE__ */ jsx(Info, { size: 16 }),
        /* @__PURE__ */ jsxs("p", { children: [
          /* @__PURE__ */ jsx("strong", { children: "Starting price, not a fixed quote." }),
          " Cloud infrastructure is priced from the supplied application/profile baseline. Your cost depends on data volume and can be much higher. Elastic licence, managed service, support, and taxes are not included in the cloud starting price."
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "section calculator-model-section", children: /* @__PURE__ */ jsxs("div", { className: "container calculator-model-grid", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("span", { className: "section-kicker", children: "SIMPLE AND TRACEABLE" }),
        /* @__PURE__ */ jsxs("h2", { children: [
          "One profile.",
          /* @__PURE__ */ jsx("br", {}),
          "One clear starting point."
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "calculator-model-points", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("span", { children: "01" }),
          /* @__PURE__ */ jsxs("p", { children: [
            /* @__PURE__ */ jsx("strong", { children: "Application and profile" }),
            "Starting prices are defined for every application, environment profile, Azure, and AWS."
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("span", { children: "02" }),
          /* @__PURE__ */ jsxs("p", { children: [
            /* @__PURE__ */ jsx("strong", { children: "Workload baseline" }),
            "Elastic entries state searchable retention, snapshot retention or index size, ERUs, and machine-learning inclusion."
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("span", { children: "03" }),
          /* @__PURE__ */ jsxs("p", { children: [
            /* @__PURE__ */ jsx("strong", { children: "No hidden inclusions" }),
            "Cloud starting prices exclude Elastic licences, managed service, support, and taxes. Managed planning values remain separate line items."
          ] })
        ] })
      ] })
    ] }) })
  ] });
}
export {
  Calculator as default
};
