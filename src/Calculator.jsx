import { useState } from "react";
import { Activity, ArrowUpRight, Check, Cloud, Database, Info, RotateCcw, Server, ShieldCheck, SlidersHorizontal, Workflow } from "lucide-react";
import prices from "./calculatorPrices.json";
import { estimate, formatMoney } from "./calculatorCost";
import { appDetails, cloudProviders, environmentProfiles, licenceOptions } from "./calculatorMetadata";

const icons = { activity: Activity, shield: ShieldCheck, database: Database, workflow: Workflow };
const initial = { appId: prices.apps[0].id, profileId: "production", cloud: "azure", licence: "own" };

function estimateEmail({ app, profileLabel, provider, cost, lines }) {
  const { profile } = cost;
  return [
    "OPSYGEN MANAGED ENVIRONMENT ESTIMATE",
    "",
    app.name.toUpperCase(),
    `Cloud: ${provider.label}, ${provider.regionLabel}`,
    `Profile: ${profileLabel}`,
    profile.size && `Size: ${profile.size}`,
    profile.machine_learning,
    profile.elastic_erus && `Elastic resource units (ERUs): ${profile.elastic_erus}`,
    "",
    "MONTHLY COST (USD)",
    ...lines.map((line) => `${line.label}: ${line.value}`),
    `${cost.totalLabel}: from ${formatMoney(cost.total)}`,
    "",
    prices.note,
    "",
    "—",
    "Prepared via opsygen.io/#/calculator"
  ].filter((line) => line !== undefined && line !== false).join("\n");
}

export default function Calculator() {
  const [selection, setSelection] = useState(initial);
  const select = (patch) => setSelection((current) => ({ ...current, ...patch }));
  const { appId, profileId, cloud, licence } = selection;

  const app = appDetails[appId];
  const provider = cloudProviders.find((item) => item.id === cloud);
  const environment = environmentProfiles.find((item) => item.id === profileId);
  const licenceOption = licenceOptions.find((item) => item.id === licence);
  const cost = estimate(prices, selection);
  const { profile } = cost;
  const marketplaceUrl = app.marketplace[cloud];

  const lines = [
    { label: "Cloud infrastructure", value: `from ${formatMoney(cost.infrastructure)}` },
    { label: cost.plan ? `Management fee, ${cost.plan} plan` : "Management fee", value: cost.managementFee === null ? "Contact us" : formatMoney(cost.managementFee) },
    cost.needsLicence && { label: "Elastic licence", value: licence === "buy" ? formatMoney(cost.licenceCost) : "Your own" }
  ].filter(Boolean);
  const mailto = `mailto:Opsygen%20%3Cinfo@opsygen.io%3E?subject=${encodeURIComponent("Managed environment estimate request")}&body=${encodeURIComponent(estimateEmail({ app, profileLabel: environment.label, provider, cost, lines }))}`;

  return <>
    <section className="sub-hero calculator-hero">
      <div className="container">
        <span className="section-kicker">MANAGED ENVIRONMENT ESTIMATOR</span>
        <h1>Shape the environment.<br/><span>See the operating cost.</span></h1>
        <p>Choose a cloud, an application, and a profile to see a starting monthly price.</p>
        <div className="calculator-hero-note"><SlidersHorizontal size={16}/> Infrastructure, management fee, and licence shown separately</div>
      </div>
    </section>

    <section className="section calculator-section">
      <div className="container">
        <div className="calculator-cloud-selector">
          <div className="calculator-cloud-title">
            <Cloud size={21}/>
            <div><h2>Cloud provider</h2><p>Choose the cloud for this estimate.</p></div>
          </div>
          <div className="calculator-provider-options" role="group" aria-label="Cloud provider">
            {cloudProviders.map((item) => {
              const active = cloud === item.id;
              return <button key={item.id} type="button" aria-pressed={active} className={`calculator-provider-card ${item.id} ${active ? "active" : ""}`} onClick={() => select({ cloud: item.id })}>
                <span className="calculator-provider-top"><Cloud size={22}/><span className="calculator-provider-check">{active && <Check size={13}/>}</span></span>
                <strong>{item.shortLabel}</strong>
                <span className="calculator-provider-region">{item.regionLabel}<small>{prices.regions[item.id]}</small></span>
              </button>;
            })}
          </div>
        </div>

        <div className="calculator-layout">
          <div className="calculator-workspace">
            <div className="calculator-step-heading">
              <div><span>01</span><h2>Select application</h2></div>
              <button type="button" className="text-button calculator-reset" onClick={() => setSelection(initial)}><RotateCcw size={14}/>Reset</button>
            </div>
            <div className="calculator-app-grid" role="radiogroup" aria-label="Application">
              {prices.apps.map(({ id }) => {
                const item = appDetails[id];
                const Icon = icons[item.icon];
                const active = id === appId;
                return <label key={id} className={`calculator-app-option ${active ? "selected" : ""}`}>
                  <input type="radio" name="calculator-application" checked={active} onChange={() => select({ appId: id })}/>
                  <span className="calculator-app-check">{active && <Check size={13}/>}</span>
                  <Icon size={21}/>
                  <strong>{item.shortName}</strong>
                  <small>{item.description}</small>
                </label>;
              })}
            </div>

            <div className="calculator-step-heading configuration-heading">
              <div><span>02</span><h2>Configure service</h2></div>
            </div>
            <article className="calculator-config">
              <div className="calculator-config-head">
                <div><Server size={20}/><h3>{app.shortName}</h3></div>
              </div>
              <div className="calculator-control">
                <label id="calculator-profile">Environment profile</label>
                <div className="calculator-segments profile-segments" role="group" aria-labelledby="calculator-profile">
                  {environmentProfiles.map((item) => <button key={item.id} type="button" aria-pressed={profileId === item.id} className={profileId === item.id ? "active" : ""} onClick={() => select({ profileId: item.id })}>{item.label}</button>)}
                </div>
                <p>{environment.description}</p>
              </div>
              <div className="starting-infrastructure">
                <div className="starting-infrastructure-head">
                  <span>Cloud infrastructure</span>
                  <strong><small>from</small> {formatMoney(cost.infrastructure)}<span>/month</span></strong>
                </div>
                {profile.size && <p>{profile.size}</p>}
                <div className="starting-infrastructure-tags">
                  {profile.elastic_erus && <span>{profile.elastic_erus} Elastic {profile.elastic_erus === 1 ? "ERU" : "ERUs"}</span>}
                  {profile.machine_learning && <span>{profile.machine_learning}</span>}
                  <span>{provider.shortLabel} · {prices.regions[cloud]}</span>
                </div>
                <p className="calculator-need-more">Need more? <a href="#/contact">Contact us</a></p>
              </div>
              {cost.needsLicence && <div className="calculator-control">
                <label id="calculator-licence">Elastic licence</label>
                <div className="calculator-segments license-segments" role="group" aria-labelledby="calculator-licence">
                  {licenceOptions.map((item) => <button key={item.id} type="button" aria-pressed={licence === item.id} className={licence === item.id ? "active" : ""} onClick={() => select({ licence: item.id })}>
                    {item.label}<span>{item.id === "buy" ? `+${formatMoney(profile.elastic_licence_usd_month)}/mo` : "+$0"}</span>
                  </button>)}
                </div>
                <p>{licenceOption.description}</p>
              </div>}
            </article>
          </div>

          <aside className="calculator-summary" aria-live="polite">
            <span className="section-kicker">PLANNING ESTIMATE</span>
            <h2>{app.shortName}<small>{provider.shortLabel} · {environment.label}</small></h2>
            <div className="calculator-price-prefix">from</div>
            <div className="calculator-total"><strong>{formatMoney(cost.total)}</strong><span>USD / month</span></div>
            <div className="calculator-total-label">{cost.totalLabel}</div>
            <div className="calculator-summary-breakdown">
              {lines.map((line) => <div key={line.label}><span>{line.label}</span><b>{line.value}</b></div>)}
            </div>
            <a className="button button-primary" href={mailto}>Request detailed estimate <ArrowUpRight size={17}/></a>
            {marketplaceUrl
              ? <a className="button button-ghost" href={marketplaceUrl} target="_blank" rel="noreferrer">Get it now <ArrowUpRight size={17}/></a>
              : <p className="calculator-marketplace-note">{provider.shortLabel} Marketplace link not available yet.</p>}
          </aside>
        </div>

        <div className="starting-price-note">
          <Info size={16}/>
          <p><strong>Starting price, not a fixed quote.</strong> {prices.note}</p>
        </div>
      </div>
    </section>
  </>;
}
