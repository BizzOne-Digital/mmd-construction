import { getPublishedProjects } from "@/lib/content";

export async function GET() {
  const projects = await getPublishedProjects();
  return Response.json({ success: true, data: projects });
}
