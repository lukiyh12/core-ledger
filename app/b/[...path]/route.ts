// Short links: /b/<token>/index.md -> Supabase Edge Function. Keeps the AI-facing link on one clean domain.
const FN = process.env.ONEBRAIN_FN_URL ?? "https://gzrdrojutokkzyxungsx.supabase.co/functions/v1/ledger";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// One-tap save link for chat AIs. It never saves on GET, so link-preview bots can't write;
// the user sees what will be saved and taps once.
function confirmPage(token: string, p: URLSearchParams) {
  const fact = { area: p.get("area") ?? "", key: p.get("key") ?? "", value: p.get("value") ?? "", source: p.get("source") ?? "chat", due: p.get("due") || null };
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Save to OneBrain</title><style>
body{margin:0;background:#0b0f0d;color:#e8f0ec;font:17px/1.5 system-ui,-apple-system,"Segoe UI","Apple SD Gothic Neo",sans-serif}
main{max-width:460px;margin:0 auto;padding:40px 20px}.b{color:#3ecf8e;font-weight:700;margin-bottom:20px}
.c{background:#141a17;border:1px solid #24302a;border-radius:14px;padding:18px;margin-bottom:18px}.k{color:#8a9a92;font-size:13px}
button{width:100%;font:inherit;font-weight:700;border:0;border-radius:12px;padding:16px;background:#3ecf8e;color:#06130c;cursor:pointer}
#r{margin-top:16px;font-weight:600}</style></head><body><main>
<div class="b">● OneBrain</div>
<div class="c"><div class="k">${esc(fact.area)} / ${esc(fact.key)}${fact.due ? " · due " + esc(fact.due) : ""}</div>
<div style="margin-top:6px">${esc(fact.value)}</div><div class="k" style="margin-top:10px">from ${esc(fact.source)}</div></div>
<button id="s">Save · 저장</button><div id="r"></div>
<script>
const fact=${JSON.stringify(fact).replace(/</g, "\\u003c")};
document.getElementById('s').onclick=async(e)=>{e.target.disabled=true;
const r=await fetch(location.pathname.replace(/\\/save$/,'/facts'),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(fact)}).then(r=>r.json()).catch(()=>null);
const x=r&&r.results&&r.results[0];const el=document.getElementById('r');
if(!x||!x.ok){el.textContent='❌ '+(x&&x.error||'Not saved');e.target.disabled=false;return}
el.textContent=x.result==='conflict'?'⚠️ Another AI said something different. Pick one on your OneBrain page. · 다른 AI와 내용이 달라요. OneBrain에서 골라 주세요.':'✅ Saved. You can close this tab. · 저장됐어요.';e.target.style.display='none'};
</script></main></body></html>`;
}

async function proxy(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const url = new URL(req.url);
  if (req.method === "GET" && path.length === 2 && path[1] === "save") {
    return new Response(confirmPage(path[0], url.searchParams), {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
    });
  }
  const res = await fetch(`${FN}/${path.map(encodeURIComponent).join("/")}${url.search}`, {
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
      "x-robots-tag": "noindex",
      "access-control-allow-origin": "*",
    },
  });
}

export const GET = proxy;
export const POST = proxy;
export const dynamic = "force-dynamic";
