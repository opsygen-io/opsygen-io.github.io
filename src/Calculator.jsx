import { useMemo, useState } from "react";
import { Activity, ArrowUpRight, Check, Copy, Database, Minus, Plus, RotateCcw, ShieldCheck, SlidersHorizontal, Workflow } from "lucide-react";
import {
  calculatorApps,
  calculateAppCost,
  defaultConfiguration,
  environmentProfiles,
  formatCapacity,
  formatMoney
} from "./calculatorMetadata";
const icons = {
  activity: Activity,
  shield: ShieldCheck,
  database: Database,
  workflow: Workflow
};
const initialSelection = () => ({
  [calculatorApps[0].id]: defaultConfiguration(calculatorApps[0])
});
function Calculator() {
  const [selected, setSelected] = useState(initialSelection);
  const [copied, setCopied] = useState(false);
  const selectedApps = calculatorApps.filter((app) => selected[app.id]);
  const totals = useMemo(() => selectedApps.reduce((sum, app) => {
    const cost = calculateAppCost(app, selected[app.id]);
    return {
      operations: sum.operations + cost.operations,
      capacity: sum.capacity + cost.capacity,
      licensing: sum.licensing + cost.licensing,
      total: sum.total + cost.total
    };
  }, { operations: 0, capacity: 0, licensing: 0, total: 0 }), [selected, selectedApps.length]);
  const toggleApp = (app) => {
    setCopied(false);
    setSelected((current) => {
      const next = { ...current };
      if (next[app.id]) delete next[app.id];
      else next[app.id] = defaultConfiguration(app);
      return next;
    });
  };
  const updateConfiguration = (app, patch) => {
    setCopied(false);
    setSelected((current) => ({ ...current, [app.id]: { ...current[app.id], ...patch } }));
  };
  const estimateText = [
    "OPSYGEN MANAGED ENVIRONMENT ESTIMATE",
    "",
    `TOTAL: ${formatMoney(totals.total)}/month`,
    `ANNUAL: ${formatMoney(totals.total * 12)}/year`,
    "",
    ...selectedApps.flatMap((app) => {
      const configuration = selected[app.id];
      const profile = environmentProfiles.find((item) => item.id === configuration.profile);
      const license = app.license.options.find((item) => item.id === configuration.license);
      const cost = calculateAppCost(app, configuration);
      return [
        app.name.toUpperCase(),
        `Profile: ${profile?.label}`,
        `${app.capacity.label}: ${formatCapacity(configuration.capacity)} ${app.capacity.unit}`,
        `${app.license.label}: ${license?.label}`,
        `Managed operations: ${formatMoney(cost.operations)}/month`,
        `Additional capacity: ${formatMoney(cost.capacity)}/month`,
        `License allowance: ${formatMoney(cost.licensing)}/month`,
        `Application total: ${formatMoney(cost.total)}/month`,
        ""
      ];
    }),
    "ASSUMPTIONS",
    "- Illustrative USD planning prices; final pricing is confirmed by Opsygen.",
    "- Cloud infrastructure, storage, networking, data transfer, taxes, and marketplace charges are excluded.",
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
        <p>Select your applications, size each service, and compare license options. Every line in the estimate is traceable to the application metadata.</p>
        <div className="calculator-hero-note"><SlidersHorizontal size={16} /> Illustrative USD planning prices · Configure without creating an account</div>
      </div>
    </section>

    <section className="section calculator-section">
      <div className="container calculator-layout">
        <div className="calculator-workspace">
          <div className="calculator-step-heading">
            <div><span>01</span><h2>Select applications</h2></div>
            <button className="text-button calculator-reset" onClick={() => {
    setSelected(initialSelection());
    setCopied(false);
  }}><RotateCcw size={14} />Reset</button>
          </div>
          <div className="calculator-app-grid">
            {calculatorApps.map((app) => {
    const Icon = icons[app.icon];
    const active = Boolean(selected[app.id]);
    return <label className={`calculator-app-option ${active ? "selected" : ""}`} key={app.id}>
                <input type="checkbox" checked={active} onChange={() => toggleApp(app)} />
                <span className="calculator-app-check">{active && <Check size={13} />}</span>
                <Icon size={21} />
                <strong>{app.shortName}</strong>
                <small>{app.description}</small>
                <span className="calculator-license-tag">{app.license.kind === "free" ? "OPEN SOURCE" : "BASIC OR ENTERPRISE"}</span>
              </label>;
  })}
          </div>

          <div className="calculator-step-heading configuration-heading"><div><span>02</span><h2>Configure each service</h2></div><small>{selectedApps.length} selected</small></div>
          {selectedApps.length === 0 ? <div className="calculator-empty"><SlidersHorizontal /><h3>Choose an application to begin.</h3><p>Your configuration and cost breakdown will appear here.</p></div> : <div className="calculator-configurations">
              {selectedApps.map((app) => {
    const Icon = icons[app.icon];
    const configuration = selected[app.id];
    const cost = calculateAppCost(app, configuration);
    const profile = environmentProfiles.find((item) => item.id === configuration.profile);
    const license = app.license.options.find((item) => item.id === configuration.license);
    return <article className="calculator-config" key={app.id}>
                  <div className="calculator-config-head"><div><Icon size={20} /><h3>{app.shortName}</h3></div><strong>{formatMoney(cost.total)}<span>/mo</span></strong></div>
                  <div className="calculator-control">
                    <label>Environment profile</label>
                    <div className="calculator-segments profile-segments">
                      {environmentProfiles.map((item) => <button key={item.id} className={configuration.profile === item.id ? "active" : ""} onClick={() => updateConfiguration(app, { profile: item.id })}>{item.label}</button>)}
                    </div>
                    <p>{profile?.description} Includes {formatCapacity(cost.includedCapacity)} {app.capacity.unit}.</p>
                  </div>
                  <div className="calculator-control">
                    <div className="calculator-capacity-label"><label htmlFor={`capacity-${app.id}`}>{app.capacity.label}</label><output>{formatCapacity(configuration.capacity)} <span>{app.capacity.unit}</span></output></div>
                    <div className="calculator-range-row">
                      <button aria-label={`Decrease ${app.capacity.label}`} disabled={configuration.capacity <= app.capacity.min} onClick={() => updateConfiguration(app, { capacity: Math.max(app.capacity.min, configuration.capacity - app.capacity.step) })}><Minus size={16} /></button>
                      <input id={`capacity-${app.id}`} type="range" min={app.capacity.min} max={app.capacity.max} step={app.capacity.step} value={configuration.capacity} onChange={(event) => updateConfiguration(app, { capacity: Number(event.target.value) })} />
                      <button aria-label={`Increase ${app.capacity.label}`} disabled={configuration.capacity >= app.capacity.max} onClick={() => updateConfiguration(app, { capacity: Math.min(app.capacity.max, configuration.capacity + app.capacity.step) })}><Plus size={16} /></button>
                    </div>
                    <div className="calculator-range-limits"><span>{formatCapacity(app.capacity.min)} {app.capacity.unit}</span><span>{formatCapacity(app.capacity.max)} {app.capacity.unit}</span></div>
                  </div>
                  <div className="calculator-control">
                    <label>{app.license.label}</label>
                    {app.license.kind === "free" ? <div className="calculator-free-license"><Check size={15} />Free / open source<span>$0 license allowance</span></div> : <div className="calculator-segments license-segments">{app.license.options.map((option) => <button key={option.id} className={configuration.license === option.id ? "active" : ""} onClick={() => updateConfiguration(app, { license: option.id })}>{option.label}<span>{option.monthly === 0 && option.monthlyPerBlock === 0 ? "$0" : "Commercial"}</span></button>)}</div>}
                    <p>{license?.description}</p>
                  </div>
                  <div className="calculator-config-breakdown"><span>Operations <b>{formatMoney(cost.operations)}</b></span><span>Extra capacity <b>{formatMoney(cost.capacity)}</b></span><span>License <b>{formatMoney(cost.licensing)}</b></span></div>
                </article>;
  })}
            </div>}
        </div>

        <aside className="calculator-summary">
          <span className="section-kicker">PLANNING ESTIMATE</span>
          <h2>Monthly environment</h2>
          <div className="calculator-total"><strong>{formatMoney(totals.total)}</strong><span>USD / month</span></div>
          <div className="calculator-annual">Annual planning total <b>{formatMoney(totals.total * 12)}</b></div>
          <div className="calculator-summary-apps">
            {selectedApps.length === 0 ? <p>No applications selected.</p> : selectedApps.map((app) => <div key={app.id}><span>{app.shortName}</span><b>{formatMoney(calculateAppCost(app, selected[app.id]).total)}</b></div>)}
          </div>
          <div className="calculator-summary-breakdown">
            <div><span>Managed operations</span><b>{formatMoney(totals.operations)}</b></div>
            <div><span>Additional capacity</span><b>{formatMoney(totals.capacity)}</b></div>
            <div><span>License allowances</span><b>{formatMoney(totals.licensing)}</b></div>
          </div>
          <a className={`button button-primary ${selectedApps.length === 0 ? "disabled" : ""}`} href={selectedApps.length === 0 ? void 0 : mailto} aria-disabled={selectedApps.length === 0}>Request detailed estimate <ArrowUpRight size={17} /></a>
          <button className="button button-ghost" disabled={selectedApps.length === 0} onClick={copyEstimate}>{copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Estimate copied" : "Copy estimate"}</button>
          <p className="calculator-disclaimer">Planning estimates only. Cloud infrastructure, storage, networking, data transfer, taxes, and marketplace charges are excluded. Elastic Enterprise allowances are not Elastic list pricing.</p>
        </aside>
      </div>
    </section>

    <section className="section calculator-model-section">
      <div className="container calculator-model-grid">
        <div><span className="section-kicker">EXTENSIBLE BY DESIGN</span><h2>New application.<br />Same calculation model.</h2></div>
        <div className="calculator-model-points">
          <div><span>01</span><p><strong>Application metadata</strong>Defines capacity units, limits, defaults, and its license model.</p></div>
          <div><span>02</span><p><strong>Profile pricing</strong>Sets managed operations cost and included capacity for each environment profile.</p></div>
          <div><span>03</span><p><strong>Reusable pricing engine</strong>Calculates included usage, overage blocks, licenses, and totals without application-specific logic.</p></div>
        </div>
      </div>
    </section>
  </>;
}
export {
  Calculator as default
};
