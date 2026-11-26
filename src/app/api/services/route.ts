import { getServices } from "@/lib/content";

export async function GET() {
  const services = await getServices();
  return Response.json({ success: true, data: services });
}
