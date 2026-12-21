import { useEffect, useState } from "react";
import { Activity, AlertTriangle, ArrowUpRight, Check, CheckCircle2, Database, FileCheck2, GitBranch, History, LockKeyhole, Play, ShieldCheck, Sparkles } from "lucide-react";
function InternalLink({ to, children, className = "" }) { return <a href={`#${to}`} className={className}>{children}</a>; }
function FinalCta() { return <section className="section final-section"><div className="container final-card"><div className="final-glow"/><h2>Your next platform<br/>starts in the marketplace.</h2><p>Deploy through Azure or AWS. Build around your environment. Operate with Opsygen.</p><div className="marketplace-actions"><a className="button button-primary" href="https://azuremarketplace.microsoft.com/en-us/marketplace/apps?search=iVedha" target="_blank" rel="noreferrer">Try on Azure <ArrowUpRight size={18}/></a><a className="button button-aws" href="https://aws.amazon.com/marketplace/search/results?searchTerms=iVedha" target="_blank" rel="noreferrer">Try on AWS <ArrowUpRight size={18}/></a></div><span>No separate procurement portal. Start within your cloud ecosystem.</span></div></section>; }
function AIOps() {
  const [running,setRunning]=useState(false);
  const [stage,setStage]=useState(-1);
  useEffect(()=>{if(!running)return;const t=setTimeout(()=>{if(stage<2){setStage(stage+1);setRunning(stage+1<2)}else if(stage===3){setStage(4);setRunning(false)}},1100);return()=>clearTimeout(t)},[running,stage]);
  const run=()=>{setStage(0);setRunning(true)};
  const approve=()=>{setStage(3);setRunning(true)};
  const sources=[
    [Activity,'Telemetry','Latency, errors, saturation'],
    [Database,'Configuration','Environment and baseline'],
    [GitBranch,'Service relationships','Dependencies and ownership'],
    [History,'Recent changes','Deployments and configuration'],
    [FileCheck2,'Approved procedures','RB-042 · Controlled rollback'],
  ];
  const steps=[['Correlate evidence','Signals + context'],['Recommend action','Evidence attached'],['Human approval','Operator decides'],['Execute & audit','Approved runbook']];
  const details=[
    ['Correlating operational context','1,842 signals linked across 5 sources. A latency anomaly coincides with the latest payment-api deployment.'],
    ['Recommendation with supporting evidence','94% confidence · Roll back payment-api to release 2026.12.17. Impact is limited to one service; dependencies remain compatible.'],
    ['Human approval required','Production rollback is a controlled action. Procedure RB-042 requires an authorized operator before execution.'],
    ['Executing approved procedure','Pre-checks passed. Rolling back payment-api and recording evidence, approval, and action status in the audit trail.'],
    ['Controlled action completed','Payment-api health is recovering. The recommendation, operator approval, and execution record are attached to incident INC-2048.'],
  ];
  const current=Math.max(0,Math.min(stage,4));
  return <>
    <section className="sub-hero ai-hero"><div className="container"><span className="section-kicker">AI-OPS VISION</span><h1>AI that knows<br/><span>what it is acting on.</span></h1><p>Operational assistance grounded in telemetry, configuration, service relationships, recent changes, and approved procedures.</p><InternalLink to="/contact" className="button button-primary">Discuss AI-Ops readiness <ArrowUpRight size={18}/></InternalLink></div></section>
    <section className="section ai-investigation-section"><div className="container"><div className="center-head"><span className="section-kicker">INTERACTIVE INVESTIGATION</span><h2>Evidence in. Controlled action out.</h2><p>See how operational context becomes a recommendation—and why the operator stays in control.</p></div><div className="ai-flow">
      <aside className="context-panel"><div className="ai-panel-title"><Database/>OPERATIONAL CONTEXT</div><p>Ground every conclusion in your environment.</p><div className="context-source-list">{sources.map(([Icon,title,text])=>{const I=Icon;return <div className={stage>=0?'source-active':''} key={title}><I/><span><strong>{title}</strong><small>{text}</small></span><CheckCircle2/></div>})}</div><div className="context-foot"><span/>CONTEXT ATTACHED TO INC-2048</div></aside>
      <div className="investigation-panel"><div className="incident-top"><div><span className="section-kicker">ILLUSTRATIVE INCIDENT · INC-2048</span><h3>Payment API latency above baseline</h3></div><span className={stage===4?'incident-state resolved':'incident-state'}>{stage===4?'RESOLVED':running?'INVESTIGATING':stage===2?'APPROVAL REQUIRED':'OPEN'}</span></div><div className="incident-signals"><span><AlertTriangle/>p99 latency <b>+38%</b></span><span>Error rate <b>2.4%</b></span><span>Environment <b>Production</b></span></div><div className="ai-step-rail">{steps.map(([title,text],i)=><div className={`${stage>i?'complete':''} ${stage===i?'current':''}`} key={title}><span>{stage>i?<Check size={13}/>:i+1}</span><strong>{title}</strong><small>{text}</small></div>)}</div><div className={`investigation-detail ${running?'thinking':''}`}><div className="detail-label"><Sparkles/>{stage<0?'READY TO INVESTIGATE':steps[Math.min(current,3)][0].toUpperCase()}</div><h4>{stage<0?'Start with the incident, not a guess.':details[current][0]}</h4><p>{stage<0?'Opsygen will correlate telemetry, configuration, service relationships, recent changes, and approved procedures before recommending action.':details[current][1]}</p>{stage<0?<button className="button button-primary" onClick={run}><Play size={16}/>Run investigation</button>:stage===2?<button className="button button-aws" onClick={approve}><ShieldCheck size={16}/>Approve & execute rollback</button>:stage===4?<button className="button button-ghost" onClick={run}>Run again</button>:<div className="detail-status"><span/>{running?'Processing evidence…':stage===1?'Recommendation ready':'Preparing next step…'}</div>}</div><div className="audit-footer"><LockKeyhole/><span>Evidence-backed</span><span>Human-controlled</span><span>Fully auditable</span></div></div>
    </div></div></section>
    <section className="section principle-band"><div className="container"><ShieldCheck/><h2>Autonomy should be earned,<br/>not assumed.</h2><p>The level of automation should reflect the impact of an action and the confidence in the evidence behind it.</p></div></section><FinalCta/>
  </>;
}
export { AIOps as default };
