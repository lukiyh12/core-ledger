// Short links: /b/<token>/index.md -> Supabase Edge Function. Keeps the AI-facing link on one clean domain.
const FN = process.env.ONEBRAIN_FN_URL ?? "https://gzrdrojutokkzyxungsx.supabase.co/functions/v1/ledger";

async function proxy(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const search = new URL(req.url).search;
  const res = await fetch(`${FN}/${path.map(encodeURIComponent).join("/")}${search}`, {
    method: req.method,
    headers: { "content-type": req.headers.get("content-type") ?? "application/json" },
    body: req.method === "POST" ? await req.text() : undefined,
    cache: "no-store",
  });
  return new Response(await res.text(), {
    status: res.status,
    headers: {
      "content-type": res.headers.get("content-type") ?? "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
    },
  });
}

export const GET = proxy;
export const POST = proxy;
export const dynamic = "force-dynamic";
