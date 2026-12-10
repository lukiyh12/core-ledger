// Short links: /b/<token>/index.md -> Supabase Edge Function. Keeps the AI-facing link on one clean domain.
const FN = process.env.ONEBRAIN_FN_URL ?? "https://gzrdrojutokkzyxungsx.supabase.co/functions/v1/ledger";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// One-tap save link for chat AIs. It never saves on GET, so link-preview bots can't write;
// the user sees what will be saved and taps once.
function confirmPage(token: string, p: URLSearchParams) {
  const fact = { area: p.get("area") ?? "", key: p.get("key") ?? "", value: p.get("value") ?? "", source: p.get("source") ?? "chat", due: p.get("due") || null, ...(p.get("note") ? { note: p.get("note") } : {}) };
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Save to OneBrain</title><style>
body{margin:0;background:#f6f2e9;color:#1c1a17;font:17px/1.5 system-ui,-apple-system,"Segoe UI","Apple SD Gothic Neo","Malgun Gothic",sans-serif}
main{max-width:460px;margin:0 auto;padding:40px 20px}.b{font-weight:700;margin-bottom:20px}
.c{background:#fffdf8;border:1px solid #ddd5c4;border-radius:14px;padding:18px;margin-bottom:18px}.k{color:#7a7366;font-size:13px}
button{width:100%;font:inherit;font-weight:700;border:0;border-radius:999px;padding:16px;background:#1c1a17;color:#f6f2e9;cursor:pointer}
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

// Many facts in one link: /save-many?source=claude&f=area|key|value|due&f=...
// Shows a checklist; nothing is written until the user taps Save.
function confirmManyPage(p: URLSearchParams) {
  const source = p.get("source") ?? "chat";
  const facts = p.getAll("f").slice(0, 30).map((f) => {
    // area|key|value|due — values may contain "|", so only peel a trailing date (or empty) off the end.
    const parts = f.split("|");
    const area = parts.shift() ?? "", key = parts.shift() ?? "";
    let due: string | null = null;
    const last = (parts[parts.length - 1] ?? "").trim();
    if (parts.length > 1 && (/^\d{4}-\d{2}-\d{2}$/.test(last) || last === "")) { parts.pop(); due = last || null; }
    return { area: area.trim(), key: key.trim(), value: parts.join("|").trim(), due, source };
  }).filter((f) => f.area && f.key && f.value);
  const rows = facts.map((f, i) => `<label class="row"><input type="checkbox" checked data-i="${i}"><span><span class="k">${esc(f.area)} / ${esc(f.key)}${f.due ? " · due " + esc(f.due) : ""}</span><br>${esc(f.value)}</span></label>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Save to OneBrain</title><style>
body{margin:0;background:#f6f2e9;color:#1c1a17;font:16px/1.5 system-ui,-apple-system,"Segoe UI","Apple SD Gothic Neo","Malgun Gothic",sans-serif}
main{max-width:520px;margin:0 auto;padding:32px 20px 60px}.b{font-weight:700;margin-bottom:18px}.k{color:#7a7366;font-size:13px}
.row{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #ddd5c4;align-items:flex-start}.row input{margin-top:5px;width:18px;height:18px}
.opt{display:flex;gap:10px;align-items:center;margin:16px 0;padding:12px;border:1px solid #ddd5c4;border-radius:12px;font-size:14px}
button{width:100%;font:inherit;font-weight:700;border:0;border-radius:999px;padding:15px;background:#1c1a17;color:#f6f2e9;cursor:pointer;margin-top:8px}
#r{margin-top:16px;font-weight:600}</style></head><body><main>
<div class="b">● OneBrain</div>
<p>${esc(source)} wants to save ${facts.length} thing(s). Untick anything that's wrong. · ${esc(source)}가 ${facts.length}개를 저장하려 해요. 틀린 건 체크를 빼 주세요.</p>
${rows || "<p>Nothing to save. · 저장할 게 없어요.</p>"}
<label class="opt" id="sm" style="display:none"><input type="checkbox" checked id="clear"> Remove the example facts · 예시 항목 지우기</label>
<button id="s"${facts.length ? "" : " disabled"}>Save all · 모두 저장</button><div id="r"></div>
<script>
const facts=${JSON.stringify(facts).replace(/</g, "\\u003c")};
const base=location.pathname.replace(/\\/save-many$/,'');
fetch(base+'/facts').then(r=>r.json()).then(j=>{if(j.has_samples)document.getElementById('sm').style.display='flex'}).catch(()=>{});
document.getElementById('s').onclick=async(e)=>{e.target.disabled=true;const el=document.getElementById('r');
const pick=[...document.querySelectorAll('input[data-i]')].filter(c=>c.checked).map(c=>facts[+c.dataset.i]);
try{
if(document.getElementById('sm').style.display!=='none'&&document.getElementById('clear').checked)await fetch(base+'/clear-samples',{method:'POST',headers:{'content-type':'application/json'},body:'{}'});
const r=await fetch(base+'/facts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(pick)}).then(r=>r.json());
const ok=(r.results||[]).filter(x=>x.ok).length,c=(r.results||[]).filter(x=>x.result==='conflict').length;
el.textContent='✅ Saved '+ok+(c?' · '+c+' need your pick on OneBrain':'')+'. You can close this tab. · 저장됐어요.';e.target.style.display='none';
}catch(_){el.textContent='❌ Not saved. Try again. · 다시 눌러 주세요.';e.target.disabled=false}};
</script></main></body></html>`;
}

async function proxy(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const url = new URL(req.url);
  if (req.method === "GET" && path.length === 2 && path[1] === "save-many") {
    return new Response(confirmManyPage(url.searchParams), {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
    });
  }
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
