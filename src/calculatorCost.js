const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const formatMoney = (value) => money.format(value);

/**
 * Monthly cost lines for one application, plan and cloud.
 * managementFee is null when no fee is published: the page must say so and never show $0.
 */
export function estimate(prices, { appId, planId, cloud, licence }) {
  const app = prices.apps.find((item) => item.id === appId);
  const plan = app?.plans.find((item) => item.plan === planId);
  if (!plan) throw new Error(`No price for ${appId} / ${planId}`);
  const needsLicence = plan.elastic_licence_usd_month !== undefined;
  const infrastructure = plan.from_usd[cloud];
  const managementFee = plan.management_fee_from_usd_month?.[cloud] ?? null;
  const licenceCost = needsLicence && licence === "buy" ? plan.elastic_licence_usd_month : 0;
  return {
    plan,
    needsLicence,
    infrastructure,
    managementFee,
    licenceCost,
    total: infrastructure + (managementFee ?? 0) + licenceCost,
    totalLabel: managementFee === null ? "Total, without management fee" : "Total"
  };
}
