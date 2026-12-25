const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const formatMoney = (value) => money.format(value);

/**
 * Monthly cost lines for one application, profile and cloud.
 * managementFee is null when no fee is published: the page must say so and never show $0.
 */
export function estimate(prices, { appId, profileId, cloud, licence }) {
  const app = prices.apps.find((item) => item.id === appId);
  const profile = app?.profiles.find((item) => item.profile === profileId);
  if (!profile) throw new Error(`No price for ${appId} / ${profileId}`);
  const needsLicence = profile.elastic_licence_usd_month !== undefined;
  const infrastructure = profile.from_usd[cloud];
  const managementFee = profile.management_fee_usd_month?.[cloud] ?? null;
  const licenceCost = needsLicence && licence === "buy" ? profile.elastic_licence_usd_month : 0;
  return {
    profile,
    needsLicence,
    infrastructure,
    managementFee,
    plan: managementFee === null ? null : profile.management_fee_usd_month.plan,
    licenceCost,
    total: infrastructure + (managementFee ?? 0) + licenceCost,
    totalLabel: managementFee === null ? "Total, without management fee" : "Total"
  };
}
