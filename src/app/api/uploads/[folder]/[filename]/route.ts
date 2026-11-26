import { connectDB } from "@/lib/db";
import { toBuffer } from "@/lib/buffers";
import { FILENAME_RE, isUploadFolder } from "@/lib/uploads";
import { StoredUpload } from "@/models";

/** Serves public images stored in MongoDB. Private files are never served from here. */
export async function GET(_req: Request, ctx: { params: Promise<{ folder: string; filename: string }> }) {
  const { folder, filename } = await ctx.params;
  if (!isUploadFolder(folder) || !FILENAME_RE.test(filename) || filename.includes("..") || filename.includes("/")) {
    return new Response("Not found", { status: 404 });
  }
  try {
    await connectDB();
    const doc = await StoredUpload.findOne({ folder, filename, visibility: "public" })
      .select("+data mimeType size")
      .lean<{ data: unknown; mimeType: string }>();
    if (!doc) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
    const buf = toBuffer(doc.data);
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Length": String(buf.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("[uploads] read failed", err);
    return new Response("Unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
