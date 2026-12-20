const FORBIDDEN = ["password", "api_key", "token", "secret", "prompt", "content", "title", "ip", "hostname", "username", "email", "path", "url"];

function clean(props: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props || {})) {
    if (FORBIDDEN.some((bad) => key.toLowerCase().includes(bad))) continue;
    if (typeof value === "number" || typeof value === "boolean") out[key] = value;
    else if (typeof value === "string" && value.length <= 40 && !value.includes(" ")) out[key] = value;
  }
  return out;
}

export function createTelemetry(opts: { app: string; version: string; endpoint?: string; optIn: boolean }) {
  const queue: unknown[] = [];
  return {
    event(name: string, props: Record<string, unknown> = {}) {
      if (!opts.optIn) return false;
      queue.push({ app: opts.app, version: opts.version, event: name.slice(0, 60), props: clean(props), ts: Math.floor(Date.now() / 1000) });
      return true;
    },
    queue,
  };
}
