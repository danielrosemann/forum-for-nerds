export function featureUsed(feature: string) {
  try {
    if (process.env.TELEMETRY_OPT_IN !== "1" || !process.env.TELEMETRY_ENDPOINT) return;
    fetch(process.env.TELEMETRY_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({events:[{app:"forum-for-nerds",version:"dev",event:"feature_used",props:{feature},ts:Math.floor(Date.now()/1000)}]})}).catch(()=>{});
  } catch {}
}
