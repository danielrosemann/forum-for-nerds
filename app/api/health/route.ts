import { featureUsed } from "../../../lib/telemetry-producer";
export async function GET() {
  featureUsed("health_check");
  return Response.json({ ok: true });
}
