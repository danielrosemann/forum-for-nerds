import { createTelemetry } from "./telemetry";
const t = createTelemetry({app:"forum-for-nerds",version:"dev",endpoint:process.env.TELEMETRY_ENDPOINT||"",optIn:process.env.TELEMETRY_OPT_IN==="1"});
export function featureUsed(feature: string) {
  try { if (t.event("feature_used",{feature})) { /* flush via endpoint */ const q=(t as any).queue; if(q.length&&process.env.TELEMETRY_ENDPOINT) fetch(process.env.TELEMETRY_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({events:q.splice(0)})}).catch(()=>{}); } } catch {}
}
