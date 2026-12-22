import { useEffect, useState } from "react";
import { Activity, ArrowUpRight, Check, Cloud, Copy, Database, Minus, Plus, RotateCcw, Server, ShieldCheck, SlidersHorizontal, Workflow } from "lucide-react";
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
  const [copied, setCopied] = useState(false);
  const app = calculatorApps.find((item) => item.id === selectedAppId) ?? calculatorApps[0];
  const cost = calculateAppCost(app, configuration);
  const profile = environmentProfiles.find((item) => item.id === configuration.profile);
  const license = app.license.options.find((item) => item.id === configuration.license);
  const providerMetadata = cloudProviders.find((item) => item.id === provider);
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
    setCopied(false);
    setSelectedAppId(nextApp.id);
    setConfiguration(defaultConfiguration(nextApp));
  };
  const updateConfiguration = (patch) => {
    setCopied(false);
    setConfiguration((current) => ({ ...current, ...patch }));
  };
  const reset = () => {
    setSelectedAppId(calculatorApps[0].id);
    setConfiguration(defaultConfiguration(calculatorApps[0]));
    setProvider("azure");
    setVmChoices({});
    setCopied(false);
  };
  const estimateText = [
    "OPSYGEN MANAGED ENVIRONMENT ESTIMATE",
    "",
    `TOTAL: ${formatMoney(total)}/month`,
    `ANNUAL: ${formatMoney(total * 12)}/year`,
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
    `Environment total: ${formatMoney(total)}/month`,
    "",
    "ASSUMPTIONS",
    "- Managed service prices are illustrative USD planning values; final pricing is confirmed by Opsygen.",
    "- VM compute uses Linux on-demand hourly rates and 730 hours per node per month.",
    "- Storage, networking, data transfer, taxes, reservations, savings plans, and marketplace charges are excluded.",
    "- Elastic Enterprise values are planning allowances, not Elastic list pricing.",
    "- Apache Airflow is open source; its license allowance is $0.",
    "",
    "—",
    "Prepared via opsygen.io/#/calculator"
  ].join("\n");
  const mailto = `mailto:Opsygen%20%3Cinfo@opsygen.io%3E?subject=${encodeURIComponent("Managed environment estimate request")}&body=${encodeURIComponent(estimateText)}`;
  const copyEstimate = async () => {
    try {
      await navigator.clipboard.writeText(estimateText);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = estimateText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    setCopied(true);
  };
  return <>
    <section className="sub-hero calculator-hero">
      <div className="container">
        <span className="section-kicker">MANAGED ENVIRONMENT ESTIMATOR</span>
        <h1>Shape the environment.<br /><span>See the operating cost.</span></h1>
        <p>Select one application and cloud, size the service, and compare VM and license options. Every line in the estimate is traceable to reusable metadata.</p>
        <div className="calculator-hero-note"><SlidersHorizontal size={16} /> Illustrative managed prices · VM rates from identified pricing sources</div>
      </div>
    </section>

    <section className="section calculator-section">
      <div className="container">
        <div className="calculator-cloud-bar">
          <div><Cloud size={20} /><span><strong>Cloud provider</strong><small>{providerMetadata.regionLabel} · Linux on-demand VM compute</small></span></div>
          <div className="calculator-cloud-options">{cloudProviders.map((item) => <button key={item.id} className={`${item.id} ${provider === item.id ? "active" : ""}`} onClick={() => {
    setProvider(item.id);
    setCopied(false);
  }}>{item.shortLabel}<span>{item.region}</span></button>)}</div>
        </div>

        <div className="calculator-layout">
          <div className="calculator-workspace">
            <div className="calculator-step-heading">
              <div><span>01</span><h2>Select application</h2></div>
              <button className="text-button calculator-reset" onClick={reset}><RotateCcw size={14} />Reset</button>
            </div>
            <div className="calculator-app-grid" role="radiogroup" aria-label="Application">
              {calculatorApps.map((item) => {
    const Icon = icons[item.icon];
    const active = item.id === selectedAppId;
    return <label className={`calculator-app-option ${active ? "selected" : ""}`} key={item.id}>
                  <input type="radio" name="calculator-application" checked={active} onChange={() => selectApp(item)} />
                  <span className="calculator-app-check">{active && <Check size={13} />}</span>
                  <Icon size={21} />
                  <strong>{item.shortName}</strong>
                  <small>{item.description}</small>
                  <span className="calculator-license-tag">{item.license.kind === "free" ? "OPEN SOURCE" : "BASIC OR ENTERPRISE"}</span>
                </label>;
  })}
            </div>

            <div className="calculator-step-heading configuration-heading"><div><span>02</span><h2>Configure service</h2></div><small>{app.shortName}</small></div>
            <article className="calculator-config">
              <div className="calculator-config-head"><div><Server size={20} /><h3>{app.shortName}</h3></div><strong>{formatMoney(total)}<span>/mo</span></strong></div>
              <div className="calculator-control">
                <label>Environment profile</label>
                <div className="calculator-segments profile-segments">
                  {environmentProfiles.map((item) => <button key={item.id} className={configuration.profile === item.id ? "active" : ""} onClick={() => updateConfiguration({ profile: item.id })}>{item.label}</button>)}
                </div>
                <p>{profile?.description} Includes {formatCapacity(cost.includedCapacity)} {app.capacity.unit} and {nodes} VM {nodes === 1 ? "node" : "nodes"}.</p>
              </div>
              <div className="calculator-control">
                <div className="calculator-capacity-label"><label htmlFor={`capacity-${app.id}`}>{app.capacity.label}</label><output>{formatCapacity(configuration.capacity)} <span>{app.capacity.unit}</span></output></div>
                <div className="calculator-range-row">
                  <button aria-label={`Decrease ${app.capacity.label}`} disabled={configuration.capacity <= app.capacity.min} onClick={() => updateConfiguration({ capacity: Math.max(app.capacity.min, configuration.capacity - app.capacity.step) })}><Minus size={16} /></button>
                  <input id={`capacity-${app.id}`} type="range" min={app.capacity.min} max={app.capacity.max} step={app.capacity.step} value={configuration.capacity} onChange={(event) => updateConfiguration({ capacity: Number(event.target.value) })} />
                  <button aria-label={`Increase ${app.capacity.label}`} disabled={configuration.capacity >= app.capacity.max} onClick={() => updateConfiguration({ capacity: Math.min(app.capacity.max, configuration.capacity + app.capacity.step) })}><Plus size={16} /></button>
                </div>
                <div className="calculator-range-limits"><span>{formatCapacity(app.capacity.min)} {app.capacity.unit}</span><span>{formatCapacity(app.capacity.max)} {app.capacity.unit}</span></div>
              </div>

              <div className="calculator-control calculator-vm-control">
                <div className="calculator-vm-heading"><label htmlFor="calculator-vm">Virtual machine</label><span>{tier.label} · {tier.description}</span></div>
                <div className="calculator-vm-select"><Server size={17} /><select id="calculator-vm" value={vm.sku} onChange={(event) => {
    setVmChoices((current) => ({ ...current, [app.id]: event.target.value }));
    setCopied(false);
  }}>{allowedSkus.map((sku) => {
    const option = vmDefinitions[provider][sku];
    return <option key={sku} value={sku}>{sku} · {option.vcpu} vCPU · {option.memoryGB} GB</option>;
  })}</select></div>
                <div className="calculator-vm-meta"><span><b>{nodes} ×</b> {vm.sku}</span><span>{vm.family}</span><span><b>{formatMoney(infrastructure)}</b>/month</span></div>
                <div className={`calculator-price-source ${livePrice ? "live" : ""}`}><span />{priceSource}</div>
              </div>

              <div className="calculator-control">
                <label>{app.license.label}</label>
                {app.license.kind === "free" ? <div className="calculator-free-license"><Check size={15} />Free / open source<span>$0 license allowance</span></div> : <div className="calculator-segments license-segments">{app.license.options.map((option) => <button key={option.id} className={configuration.license === option.id ? "active" : ""} onClick={() => updateConfiguration({ license: option.id })}>{option.label}<span>{option.monthly === 0 && option.monthlyPerBlock === 0 ? "$0" : "Commercial"}</span></button>)}</div>}
                <p>{license?.description}</p>
              </div>
              <div className="calculator-config-breakdown"><span>Operations <b>{formatMoney(cost.operations)}</b></span><span>Extra capacity <b>{formatMoney(cost.capacity)}</b></span><span>License <b>{formatMoney(cost.licensing)}</b></span><span>Cloud VMs <b>{formatMoney(infrastructure)}</b></span></div>
            </article>
          </div>

          <aside className="calculator-summary">
            <span className="section-kicker">PLANNING ESTIMATE</span>
            <h2>Monthly environment</h2>
            <div className="calculator-total"><strong>{formatMoney(total)}</strong><span>USD / month</span></div>
            <div className="calculator-annual">Annual planning total <b>{formatMoney(total * 12)}</b></div>
            <div className="calculator-summary-apps"><div><span>{app.shortName}<small>{providerMetadata.shortLabel} · {tier.label} · {nodes} {nodes === 1 ? "node" : "nodes"}</small></span><b>{formatMoney(total)}</b></div></div>
            <div className="calculator-summary-breakdown">
              <div><span>Managed operations</span><b>{formatMoney(cost.operations)}</b></div>
              <div><span>Additional capacity</span><b>{formatMoney(cost.capacity)}</b></div>
              <div><span>License allowances</span><b>{formatMoney(cost.licensing)}</b></div>
              <div><span>Cloud VM compute</span><b>{formatMoney(infrastructure)}</b></div>
            </div>
            <a className="button button-primary" href={mailto}>Request detailed estimate <ArrowUpRight size={17} /></a>
            <button className="button button-ghost" onClick={copyEstimate}>{copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Estimate copied" : "Copy estimate"}</button>
            <p className="calculator-disclaimer">Managed prices are planning estimates. VM compute uses Linux on-demand rates and 730 hours per node monthly. Storage, networking, data transfer, taxes, reservations, savings plans, and marketplace charges are excluded.</p>
          </aside>
        </div>
      </div>
    </section>

    <section className="section calculator-model-section">
      <div className="container calculator-model-grid">
        <div><span className="section-kicker">EXTENSIBLE BY DESIGN</span><h2>New application.<br />Same calculation model.</h2></div>
        <div className="calculator-model-points">
          <div><span>01</span><p><strong>Application metadata</strong>Defines capacity units, limits, VM thresholds, node counts, and license options.</p></div>
          <div><span>02</span><p><strong>Reusable VM t-shirts</strong>Maps each capacity level to approved Azure/AWS general-purpose or memory-optimized SKUs.</p></div>
          <div><span>03</span><p><strong>Separate pricing sources</strong>Combines managed prices with live AWS lookups and refreshable Azure retail snapshots without hard-coding prices into components.</p></div>
        </div>
      </div>
    </section>
  </>;
}
export {
  Calculator as default
};
