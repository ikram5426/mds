import { getPhoto, photoType } from "@/lib/store";

// Serves photos uploaded from the admin page (from Netlify Blobs on Netlify, data/uploads locally).
export async function GET(_req: Request, ctx: RouteContext<"/media/[file]">) {
  const { file } = await ctx.params;
  const data = await getPhoto(file);
  if (!data) return new Response("Not found", { status: 404 });
  const forever = "public, max-age=31536000, immutable";
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": photoType(file),
      // File names are random and never reused, so browsers and Netlify's CDN can keep them forever.
      "Cache-Control": forever,
      "Netlify-CDN-Cache-Control": forever,
    },
  });
}
