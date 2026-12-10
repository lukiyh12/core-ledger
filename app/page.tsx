"use client";
import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";

type Fact = { id: string; area: string; key: string; value: string; due: string | null; source: string; status: string; updated_at: string; note?: string | null; sample?: boolean };
type Conflict = { id: string; old_value: string; old_source: string | null; new_value: string; new_source: string; new_due: string | null; facts: { area: string; key: string; due: string | null; sample?: boolean } };

const KEY = "onebrain_w";

const T = {
  en: {
    hero: "Unified memory for all the AI tools you use.",
    lead: "One notebook that ChatGPT, Claude and Gemini all read. They jot down what you decide. You only step in when they disagree.",
    make: "Make my brain", making: "Making your brain…",
    s1: "Tap the button. No sign-up.", s2: "Paste one line into any AI. It sets itself up.", s3: "When two AIs disagree, pick one. That's it.",
    free: "Free and open source. We don't run any AI, so there's nothing to pay for.",
    disagree: "Your AIs disagree. Which one's right?", current: "current", newer: "new", from: "from",
    paste: "Paste this into any AI. Once.",
    mcpH: "Or add it as a connector",
    mcpHelp: "No pasting, no save links. The AI reads and saves on its own.",
    mcpClaude: "Claude: Settings → Connectors → Add custom connector → paste this URL.",
    mcpGpt: "ChatGPT: Settings → Apps → Advanced → turn on Developer mode → Create → paste this URL, No authentication.",
    pasteHelp: "It remembers the link and says it's connected. Or paste it in settings:",
    know: "My Brain", knowSub: "Saved memory", empty: "Empty for now. Tell any AI about a deadline.",
    more: "More links", cal: "Calendar feed", device: "Open on another device (keep private)",
    due: "due", conflictTag: "disagreement", copy: "Copy", copied: "Copied",
    soon: "Coming next: one-click connect for Claude, ChatGPT and Gemini (MCP / official connectors), and Google sign-in.",
    pastePh: "Save link opened as a search? Paste it here",
    footer: "Free, open source, built on Supabase", del: "Delete", samplesNote: "Everything here is an example for now.", sampleHint: "When two AIs disagree, you'll see a card like this. Tap one.", clearSamples: "Clear examples",
    rotate: "Make new links", rotateNote: "Link leaked?", rotateAsk: "Old links stop working right away. Continue?",
    before: "Before", after: "After", err: "That didn't go through. Tap again?",
    example: "Example",
    beforeText: "“Wait, didn't we move the deadline?” You re-explain the same thing to every AI.",
    afterText: "Claude already knows what you decided in ChatGPT yesterday.",
    save: "Email it to myself", copyLink: "Copy my link", phone: "Open on phone", phoneClose: "Hide QR", deleted: "Deleted.", undo: "Undo", loading: "Loading…", saveHelp: "Keep your link. It's the only way back in.",
    mailSubject: "My OneBrain link", mailBody: "Open my OneBrain (keep this private):",
    line: (l: string) => `Read ${l.replace(/index\.md$/, "setup")} and do what it says.`,
  },
  ko: {
    hero: "내가 쓰는 모든 AI를 위한 통합 메모리.",
    lead: "ChatGPT, Claude, Gemini가 같이 보는 노트 한 권. 정한 건 AI가 적어 두고, 말이 엇갈릴 때만 골라 주면 돼요.",
    make: "내 브레인 만들기", making: "만드는 중…",
    s1: "버튼 한 번. 가입 없음.", s2: "아무 AI에 한 줄 붙이면 알아서 연결돼요.", s3: "AI끼리 말이 다르면 하나 고르기. 끝.",
    free: "무료, 오픈소스. 서버에서 AI를 안 돌려서 돈 들 데가 없어요.",
    disagree: "AI끼리 말이 달라요. 어느 쪽이 맞아요?", current: "기존", newer: "새 값", from: "출처",
    paste: "아무 AI에 이 한 줄. 딱 한 번.",
    mcpH: "또는 커넥터로 연결",
    mcpHelp: "붙여넣기도 저장 링크도 없어요. AI가 알아서 읽고 저장해요.",
    mcpClaude: "Claude: 설정 → 커넥터 → 맞춤 커넥터 추가 → 이 주소 붙여 넣기.",
    mcpGpt: "ChatGPT: 설정 → 앱 → 고급 → 개발자 모드 켜기 → 만들기 → 이 주소 붙여 넣기, 인증 없음.",
    pasteHelp: "AI가 링크를 기억하고 연결됐다고 해요. 아니면 설정에 붙여 넣어요:",
    know: "내 브레인", knowSub: "저장된 정보", empty: "아직 비어 있어요. 아무 AI에게 마감 하나를 기억하라고 해 보세요.",
    more: "다른 링크", cal: "캘린더 구독", device: "다른 기기에서 열기 (공유 금지)",
    due: "마감", conflictTag: "충돌", copy: "복사", copied: "복사됨",
    soon: "다음 단계: Claude·ChatGPT·Gemini 원클릭 연결 (MCP·공식 커넥터), 구글 로그인.",
    pastePh: "저장 링크가 검색으로 열렸나요? 여기 붙여 넣어요",
    footer: "무료 · 오픈소스 · Supabase", del: "삭제", samplesNote: "지금 보이는 건 예시예요.", sampleHint: "AI끼리 말이 다르면 이렇게 물어봐요. 눌러서 골라 보세요.", clearSamples: "예시 지우기",
    rotate: "링크 새로 만들기", rotateNote: "링크가 새어 나갔나요?", rotateAsk: "예전 링크는 바로 끊겨요. 계속할까요?",
    before: "지금", after: "OneBrain", err: "잘 안 됐어요. 한 번 더 눌러 주세요.",
    example: "예시",
    beforeText: "“마감 바꿨잖아?” AI마다 같은 얘기를 처음부터 다시 해요.",
    afterText: "어제 ChatGPT에서 정한 걸 오늘 Claude가 이미 알아요.",
    save: "나에게 메일로 보내기", copyLink: "내 링크 복사", phone: "폰에서 열기", phoneClose: "QR 닫기", deleted: "삭제했어요.", undo: "되돌리기", loading: "불러오는 중…", saveHelp: "내 링크를 챙겨 두세요. 다시 들어오는 유일한 길이에요.",
    mailSubject: "내 OneBrain 링크", mailBody: "내 OneBrain 열기 (남에게 공유 금지):",
    line: (l: string) => `${l.replace(/index\.md$/, "setup")} 읽고 거기 적힌 대로 해 줘.`,
  },
};
type Lang = keyof typeof T;

function CopyRow({ value, t }: { value: string; t: (typeof T)["en"] }) {
  const [done, setDone] = useState(false);
  return (
    <div className="copyrow">
      <code>{value}</code>
      <button
        className="ghost"
        onClick={async (e) => {
          const code = (e.currentTarget.previousElementSibling as HTMLElement) ?? null;
          let ok = false;
          try {
            await navigator.clipboard.writeText(value);
            ok = true;
          } catch {
            // Fallback for browsers/webviews that block the async clipboard API
            const ta = document.createElement("textarea");
            ta.value = value;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            try { ok = document.execCommand("copy"); } catch { ok = false; }
            ta.remove();
          }
          if (!ok && code) {
            // Last resort: select the text so the user can copy it by hand
            const r = document.createRange();
            r.selectNodeContents(code);
            const sel = window.getSelection();
            sel?.removeAllRanges();
            sel?.addRange(r);
          }
          setDone(ok);
          if (ok) setTimeout(() => setDone(false), 1500);
        }}
      >
        {done ? t.copied : t.copy}
      </button>
    </div>
  );
}

export default function Home() {
  const [w, setW] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [facts, setFacts] = useState<Fact[]>([]);
  const [readToken, setReadToken] = useState("");
  const [hasSamples, setHasSamples] = useState(false);
  const [qr, setQr] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [picking, setPicking] = useState<string | null>(null);
  const [pendingDel, setPendingDel] = useState<{ id: string; timer: ReturnType<typeof setTimeout> } | null>(null);
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [origin, setOrigin] = useState("");
  const [lang, setLang] = useState<Lang>("en");
  const t = T[lang];
  const toggle = (
    <button className="ghost lang" onClick={() => { const n = lang === "en" ? "ko" : "en"; setLang(n); localStorage.setItem("onebrain_lang", n); }}>
      {lang === "en" ? "한국어" : "English"}
    </button>
  );

  useEffect(() => {
    setOrigin(window.location.origin);
    const saved = localStorage.getItem("onebrain_lang") as Lang | null;
    setLang(saved ?? (navigator.language.startsWith("ko") ? "ko" : "en"));
    const fromHash = new URLSearchParams(window.location.hash.slice(1)).get("w");
    const token = fromHash || localStorage.getItem(KEY);
    if (fromHash) {
      localStorage.setItem(KEY, fromHash);
      // Keep the secret out of the address bar (and out of history) once it's stored.
      history.replaceState(null, "", window.location.pathname);
    }
    setW(token);
    setReady(true);
  }, []);

  const load = useCallback(async () => {
    if (!w) return;
    const fr = await fetch(`/b/${w}/facts`);
    if (fr.status === 404) {
      // Link no longer exists (old or mistyped). Start fresh instead of showing an empty brain.
      localStorage.removeItem(KEY);
      setW(null);
      return;
    }
    const [f, c] = await Promise.all([
      fr.json(),
      fetch(`/b/${w}/conflicts`).then((r) => r.json()),
    ]);
    setFacts(f.facts ?? []);
    setReadToken(f.read_token ?? "");
    setHasSamples(!!f.has_samples);
    setConflicts(Array.isArray(c) ? c : []);
    setLoaded(true);
  }, [w]);

  useEffect(() => {
    load();
    const id = setInterval(load, 5000); // new saves from your AIs show up on their own
    return () => clearInterval(id);
  }, [load]);

  const [err, setErr] = useState(false);
  async function create() {
    setBusy(true);
    setErr(false);
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 15000);
      const r = await fetch("/b/new", { method: "POST", signal: ctl.signal }).then((r) => r.json());
      clearTimeout(timer);
      if (!r.write_token) throw new Error("no token");
      localStorage.setItem(KEY, r.write_token);
      setW(r.write_token);
    } catch {
      setErr(true);
    }
    setBusy(false);
  }

  async function post(path: string, body: unknown = {}) {
    return fetch(`/b/${w}/${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());
  }
  function del(id: string) {
    if (pendingDel) { clearTimeout(pendingDel.timer); post("delete", { fact_id: pendingDel.id }); }
    const timer = setTimeout(async () => {
      setPendingDel(null);
      setFacts((fs) => fs.filter((f) => f.id !== id));
      await post("delete", { fact_id: id });
      load();
    }, 5000);
    setPendingDel({ id, timer });
  }
  function undoDel() {
    if (pendingDel) clearTimeout(pendingDel.timer);
    setPendingDel(null);
  }
  async function clearSamples() {
    setFacts((fs) => fs.filter((f) => !(f as Fact & { sample?: boolean }).sample));
    await post("clear-samples");
    load();
  }
  async function rotate() {
    if (!confirm(t.rotateAsk)) return;
    const r = await post("rotate");
    if (r.write_token) {
      localStorage.setItem(KEY, r.write_token);
      history.replaceState(null, "", window.location.pathname);
      setW(r.write_token);
    }
  }

  // Some chat apps open our link as a web search. Accept the raw link or the search URL wrapping it.
  function openPasted(raw: string) {
    let u = raw.trim();
    try {
      const outer = new URL(u);
      const inner = outer.searchParams.get("q") || outer.searchParams.get("url");
      if (!outer.pathname.startsWith("/b/") && inner) u = inner;
    } catch {}
    try {
      const target = new URL(u);
      if (target.pathname.startsWith("/b/")) window.location.href = target.pathname + target.search;
    } catch {}
  }

  async function pick(id: string, choice: "old" | "new") {
    if (picking) return;
    setPicking(id + ":" + choice);
    try {
      await fetch(`/b/${w}/resolve`, { method: "POST", body: JSON.stringify({ conflict_id: id, choice }) });
      setConflicts((cs) => cs.filter((c) => c.id !== id));
      await load();
    } finally {
      setPicking(null);
    }
  }

  if (!ready) return null;

  if (!w) {
    return (
      <main className={lang}>
        <div className="brand"><span className="dot" />OneBrain {toggle}</div>
        <h1>{t.hero}</h1>
        <p className="lead">{t.lead}</p>
        <button className="primary" onClick={create} disabled={busy}>
          {busy ? t.making : t.make}
        </button>
        {err && <p className="err">{t.err}</p>}
        <div className="ba">
          <div><b>{t.before}</b><span>{t.beforeText}</span></div>
          <div><b>{t.after}</b><span>{t.afterText}</span></div>
        </div>
        <p className="foot">
          {t.footer} ·{" "}
          <a href="https://github.com/lukiyh12/core-ledger" target="_blank" rel="noreferrer">GitHub</a>
        </p>
      </main>
    );
  }

  const link = `${origin}/b/${w}/index.md`;
  const aiLine = t.line(link);
  const shown = facts.filter((f) => f.id !== pendingDel?.id);
  const areas = Array.from(new Set(shown.map((f) => f.area)));

  return (
    <main className={lang}>
      <div className="brand"><span className="dot" />OneBrain {toggle}</div>

      {hasSamples && (
        <div className="samplebar top">
          <span>{t.samplesNote}</span>
          <button className="ghost" onClick={clearSamples}>{t.clearSamples}</button>
        </div>
      )}

      {conflicts.length > 0 && (
        <>
          <h2>{t.disagree}</h2>
          {conflicts.map((c) => (
            <div className="card conflict" key={c.id}>
              <div className="q">
                {c.facts.area} / {c.facts.key}
                {c.facts.sample && <span className="badge">{t.example}</span>}
                {c.facts.sample && <div className="hint">{t.sampleHint}</div>}
              </div>
              <div className="choices">
                <button className={"choice" + (picking === c.id + ":old" ? " on" : "")} disabled={!!picking} onClick={() => pick(c.id, "old")}>
                  {c.old_value}
                  <small>{c.facts.due && <>{t.due} {c.facts.due} · </>}{t.from} {c.old_source ?? "unknown"} · {t.current}</small>
                </button>
                <button className={"choice" + (picking === c.id + ":new" ? " on" : "")} disabled={!!picking} onClick={() => pick(c.id, "new")}>
                  {c.new_value}
                  <small>{(c.new_due || c.facts.due) && <>{t.due} {c.new_due || c.facts.due} · </>}{t.from} {c.new_source} · {t.newer}</small>
                </button>
              </div>
            </div>
          ))}
        </>
      )}

      <h2 className="brainh">{t.know} <span>{t.knowSub}</span></h2>

      {!loaded && <div className="card muted">{t.loading}</div>}
      {loaded && areas.length === 0 && <div className="card">{t.empty}</div>}
      {areas.map((a) => (
        <div className="area" key={a}>
          <button className="area-name" aria-expanded={!closed[a]} onClick={() => setClosed((x) => ({ ...x, [a]: !x[a] }))}>
            <span className="caret">{closed[a] ? "▸" : "▾"}</span>{a} <small>{shown.filter((f) => f.area === a).length}</small>
          </button>
          {!closed[a] && shown
            .filter((f) => f.area === a)
            .map((f) => (
              <div className="fact" key={f.id}>
                <div>
                  <div className="k">
                    {f.key}
                    {f.status === "needs_review" && <span className="tag">{t.conflictTag}</span>}
                  </div>
                  {f.value}
                  {f.due && <span className="k"> · {t.due} {f.due}</span>}
                  {f.note && <div className="note">{f.note}</div>}
                </div>
                <div className="src">
                  {f.source}
                  <button className="x" title={t.del} aria-label={t.del} onClick={() => del(f.id)}>×</button>
                </div>
              </div>
            ))}
        </div>
      ))}

      <div className="card savebar">
        <span>{t.saveHelp}</span>
        <a className="savebtn" href={`mailto:?subject=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(`${t.mailBody}
${origin}/#w=${w}`)}`}>
          {t.save}
        </a>
        <button className="ghost" onClick={() => { navigator.clipboard?.writeText(`${origin}/#w=${w}`).catch(() => {}); setLinkCopied(true); setTimeout(() => setLinkCopied(false), 1500); }}>
          {linkCopied ? t.copied : t.copyLink}
        </button>
        <button className={"ghost" + (qr ? " on" : "")} aria-expanded={!!qr} onClick={async () => {
          if (qr) { setQr(""); return; }
          setQr(await QRCode.toDataURL(`${origin}/#w=${w}`, { margin: 1, width: 220, color: { dark: "#1c1a17", light: "#f6f2e9" } }));
          setTimeout(() => document.querySelector(".qr")?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
        }}>
          {qr ? t.phoneClose : t.phone}
        </button>
      </div>
      {qr && <img className="qr" src={qr} alt="QR" />}
      {pendingDel && (
        <div className="toast" role="status">
          <span>{t.deleted}</span>
          <button onClick={undoDel}>{t.undo}</button>
        </div>
      )}

      <h2>{t.paste}</h2>
      <div className="card">
        <CopyRow value={aiLine} t={t} />
        <p className="foot" style={{ marginTop: 10 }}>
          {t.pasteHelp}
        </p>
        <div className="ais">
          <a href="https://chatgpt.com/#settings/Personalization" target="_blank" rel="noreferrer">ChatGPT ↗</a>
          <a href="https://claude.ai/settings/profile" target="_blank" rel="noreferrer">Claude ↗</a>
          <a href="https://gemini.google.com/saved-info" target="_blank" rel="noreferrer">Gemini ↗</a>
        </div>
      </div>

      <div className="pastebox">
        <input placeholder={t.pastePh} onKeyDown={(e) => { if (e.key === "Enter") openPasted((e.target as HTMLInputElement).value); }} onPaste={(e) => openPasted(e.clipboardData.getData("text"))} />
      </div>

      <h2>{t.mcpH}</h2>
      <div className="card">
        <CopyRow value={`${origin}/mcp/${w}`} t={t} />
        <p className="foot" style={{ marginTop: 10 }}>{t.mcpHelp}</p>
        <p className="foot">{t.mcpClaude}</p>
        <p className="foot">{t.mcpGpt}</p>
      </div>

      <h2>{t.more}</h2>
      <div className="card">
        <p className="k" style={{ margin: "0 0 6px" }}>{t.cal}</p>
        <CopyRow value={`${origin}/b/${readToken || w}/calendar.ics`} t={t} />
        <p className="k" style={{ margin: "14px 0 6px" }}>{t.device}</p>
        <CopyRow value={`${origin}/#w=${w}`} t={t} />
        <p className="k" style={{ margin: "14px 0 6px" }}>{t.rotateNote}</p>
        <button className="ghost" onClick={rotate}>{t.rotate}</button>
      </div>
      <p className="foot">
        OneBrain · open source ·{" "}
        <a href="https://github.com/lukiyh12/core-ledger" target="_blank">
          GitHub
        </a>{" "}
        · built on Supabase
      </p>

    </main>
  );
}
