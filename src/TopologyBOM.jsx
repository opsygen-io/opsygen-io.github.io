import { jsx, jsxs } from "react/jsx-runtime";
import { AlertCircle, ChevronDown, CircleDollarSign, Layers3 } from "lucide-react";
import { categoryLabels } from "./topologyMetadata";
import { formatMoney } from "./calculatorMetadata";
const categories = ["compute", "storage", "managed-services", "networking", "backup"];
function TopologyBOM({ resources }) {
  const pending = resources.filter((resource) => resource.costStatus === "pending").length;
  const excluded = resources.filter((resource) => resource.costStatus === "excluded").length;
  const subtotal = (category) => resources.filter((resource) => resource.category === category).reduce((sum, resource) => sum + (resource.monthlyCost ?? 0), 0);
  const hasPending = (category) => resources.some((resource) => resource.category === category && resource.costStatus === "pending");
  return /* @__PURE__ */ jsxs("section", { className: "topology-bom", "aria-labelledby": "topology-title", children: [
    /* @__PURE__ */ jsxs("div", { className: "topology-heading", children: [
      /* @__PURE__ */ jsx("div", { className: "topology-heading-icon", children: /* @__PURE__ */ jsx(Layers3, { size: 21 }) }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("span", { className: "section-kicker", children: "COST-AWARE INFRASTRUCTURE" }),
        /* @__PURE__ */ jsx("h2", { id: "topology-title", children: "Bill of materials" }),
        /* @__PURE__ */ jsx("p", { children: "Every dependency has a quantity, cloud implementation, billing unit, and cost status." })
      ] }),
      /* @__PURE__ */ jsx("span", { className: `topology-coverage ${pending ? "partial" : ""}`, children: pending ? `${pending} prices pending` : "All resources priced" })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "topology-category-strip", children: categories.map((category) => /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("span", { children: categoryLabels[category] }),
      /* @__PURE__ */ jsx("b", { children: hasPending(category) ? "Pending" : formatMoney(subtotal(category)) })
    ] }, category)) }),
    /* @__PURE__ */ jsx("div", { className: "topology-table-wrap", children: /* @__PURE__ */ jsxs("table", { className: "topology-table", children: [
      /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
        /* @__PURE__ */ jsx("th", { children: "Resource" }),
        /* @__PURE__ */ jsx("th", { children: "Quantity" }),
        /* @__PURE__ */ jsx("th", { children: "Cloud implementation" }),
        /* @__PURE__ */ jsx("th", { children: "Cost status" }),
        /* @__PURE__ */ jsx("th", { children: "Monthly" })
      ] }) }),
      /* @__PURE__ */ jsx("tbody", { children: resources.map((resource) => /* @__PURE__ */ jsxs("tr", { children: [
        /* @__PURE__ */ jsxs("td", { "data-label": "Resource", children: [
          /* @__PURE__ */ jsx("strong", { children: resource.label }),
          /* @__PURE__ */ jsx("small", { children: resource.description })
        ] }),
        /* @__PURE__ */ jsxs("td", { "data-label": "Quantity", children: [
          /* @__PURE__ */ jsx("b", { children: resource.quantity }),
          resource.sizeGB && /* @__PURE__ */ jsxs("small", { children: [
            resource.sizeGB.toLocaleString(),
            " GB each"
          ] })
        ] }),
        /* @__PURE__ */ jsxs("td", { "data-label": "Implementation", children: [
          /* @__PURE__ */ jsx("span", { children: resource.service }),
          /* @__PURE__ */ jsxs("small", { children: [
            resource.sku,
            " · ",
            resource.billingUnit
          ] })
        ] }),
        /* @__PURE__ */ jsxs("td", { "data-label": "Cost status", children: [
          /* @__PURE__ */ jsx("span", { className: `topology-status ${resource.costStatus}`, children: resource.costStatus }),
          /* @__PURE__ */ jsx("small", { children: resource.priceSource })
        ] }),
        /* @__PURE__ */ jsx("td", { "data-label": "Monthly", className: "topology-cost", children: resource.monthlyCost === null ? "—" : formatMoney(resource.monthlyCost) })
      ] }, resource.id)) })
    ] }) }),
    /* @__PURE__ */ jsxs("details", { className: "topology-assumptions", children: [
      /* @__PURE__ */ jsx("summary", { children: [
        /* @__PURE__ */ jsxs("span", { children: [
          /* @__PURE__ */ jsx(CircleDollarSign, { size: 16 }),
          "Pricing assumptions and resource notes"
        ] }),
        /* @__PURE__ */ jsx(ChevronDown, { size: 16 })
      ] }),
      /* @__PURE__ */ jsx("div", { children: resources.map((resource) => /* @__PURE__ */ jsxs("p", { children: [
        /* @__PURE__ */ jsx("strong", { children: resource.label }),
        /* @__PURE__ */ jsx("span", { children: resource.note })
      ] }, resource.id)) })
    ] }),
    (pending > 0 || excluded > 0) && /* @__PURE__ */ jsxs("p", { className: "topology-warning", children: [
      /* @__PURE__ */ jsx(AlertCircle, { size: 15 }),
      /* @__PURE__ */ jsxs("span", { children: [
        "This is a partial environment estimate. ",
        pending,
        " required ",
        pending === 1 ? "resource needs" : "resources need",
        " pricing; ",
        excluded,
        " usage-based ",
        excluded === 1 ? "item is" : "items are",
        " excluded. Pending costs are never treated as $0."
      ] })
    ] })
  ] });
}
export {
  TopologyBOM as default
};
