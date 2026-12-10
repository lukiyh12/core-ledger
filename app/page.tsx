"use client";
import { useCallback, useEffect, useState } from "react";

type Fact = { id: string; area: string; key: string; value: string; due: string | null; source: string; status: string; updated_at: string };
type Conflict = { id: string; old_value: string; old_source: string | null; new_value: string; new_source: string; new_due: string | null; facts: { area: string; key: string; due: string | null } };

const KEY = "onebrain_w";

const T = {
  en: {
    hero: "Your AIs forget. This doesn't.",
    lead: "One notebook that ChatGPT, Claude and Gemini all read. They jot down what you decide. You only step in when they disagree.",
    make: "Make my brain", making: "Making your brain…",
    s1: "Tap the button. No sign-up.", s2: "Paste one line into any AI. It sets itself up.", s3: "When two AIs disagree, pick one. That's it.",
    free: "Free and open source. We don't run any AI, so there's nothing to pay for.",
    disagree: "Your AIs disagree. Which one's right?", current: "current", newer: "new", from: "from",
    paste: "Paste this into any AI. Once.",
    pasteHelp: "It saves the link to its own memory and says “connected”. Every new chat after that already knows you. No memory feature? It'll tell you where to paste it, or open settings here:",
    know: "What your AIs know", empty: "Empty for now. Tell any AI about a deadline.",
    more: "More links", cal: "Calendar (subscribe in Google or Apple Calendar)", device: "Open this brain on another device (keep it private)",
    due: "due", conflictTag: "disagreement", copy: "Copy", copied: "Copied",
    soon: "Coming next: one-click connect for Claude, ChatGPT and Gemini (MCP / official connectors), and Google sign-in.",
    del: "Delete", samplesNote: "These are examples so you can see how it works.", clearSamples: "Clear examples",
    rotate: "Make new links", rotateNote: "Link leaked? Make new ones. Your AIs will need the new line.", rotateAsk: "Old links stop working right away. Continue?",
    before: "Before", after: "After", err: "That didn't go through. Tap again?",
    example: "The one line you'll paste:",
    beforeText: "“Wait, didn't we move the deadline?” You re-explain the same thing to every AI.",
    afterText: "Claude already knows what you decided in ChatGPT yesterday.",
    save: "Save my brain", saveHelp: "Your brain lives at a private link. Email it to yourself so you never lose it.",
    mailSubject: "My OneBrain link", mailBody: "Open my OneBrain (keep this private):",
    line: (l: string) => `Read ${l.replace(/index\.md$/, "setup")} and do what it says.`,
  },
  ko: {
    hero: "AI는 까먹어요. 얘는 안 까먹어요.",
    lead: "ChatGPT, Claude, Gemini가 같이 보는 노트 한 권. 정한 건 AI가 적어 두고, 말이 엇갈릴 때만 골라 주면 돼요.",
    make: "내 브레인 만들기", making: "만드는 중…",
    s1: "버튼 한 번. 가입 없음.", s2: "아무 AI에 한 줄 붙이면 알아서 연결돼요.", s3: "AI끼리 말이 다르면 하나 고르기. 끝.",
    free: "무료, 오픈소스. 서버에서 AI를 안 돌려서 돈 들 데가 없어요.",
    disagree: "AI끼리 말이 달라요. 어느 쪽이 맞아요?", current: "기존", newer: "새 값", from: "출처",
    paste: "아무 AI에 이 한 줄. 딱 한 번.",
    pasteHelp: "AI가 링크를 자기 기억에 저장하고 \"연결됐어요\"라고 해요. 그다음 새 대화는 이미 알고 시작해요. 기억 기능이 없으면 붙일 곳을 알려 주거나, 여기서 설정을 열어요:",
    know: "AI들이 아는 것", empty: "아직 비어 있어요. 아무 AI에게 마감 하나를 기억하라고 해 보세요.",
    more: "다른 링크", cal: "캘린더 (구글·애플 캘린더에서 구독)", device: "다른 기기에서 이 브레인 열기 (남에게 공유 금지)",
    due: "마감", conflictTag: "충돌", copy: "복사", copied: "복사됨",
    soon: "다음 단계: Claude·ChatGPT·Gemini 원클릭 연결 (MCP·공식 커넥터), 구글 로그인.",
    del: "삭제", samplesNote: "어떻게 쓰는지 보여 주는 예시예요.", clearSamples: "예시 지우기",
    rotate: "링크 새로 만들기", rotateNote: "링크가 새어 나갔으면 새로 만드세요. AI들에는 새 한 줄을 다시 붙여야 해요.", rotateAsk: "예전 링크는 바로 끊겨요. 계속할까요?",
    before: "지금", after: "OneBrain", err: "잘 안 됐어요. 한 번 더 눌러 주세요.",
    example: "붙여 넣을 한 줄은 이렇게 생겼어요:",
    beforeText: "“마감 바꿨잖아?” AI마다 같은 얘기를 처음부터 다시 해요.",
    afterText: "어제 ChatGPT에서 정한 걸 오늘 Claude가 이미 알아요.",
    save: "내 브레인 저장", saveHelp: "브레인은 비밀 링크에 있어요. 내 메일로 보내 두면 잃어버리지 않아요.",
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
    if (fromHash) localStorage.setItem(KEY, fromHash);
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
  async function del(id: string) {
    setFacts((fs) => fs.filter((f) => f.id !== id));
    await post("delete", { fact_id: id });
    load();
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
      setW(r.write_token);
    }
  }

  async function pick(id: string, choice: "old" | "new") {
    setConflicts((cs) => cs.filter((c) => c.id !== id));
    await fetch(`/b/${w}/resolve`, { method: "POST", body: JSON.stringify({ conflict_id: id, choice }) });
    load();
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
        <ol className="steps">
          <li>{t.s1}</li>
          <li>{t.s2}</li>
          <li>{t.s3}</li>
        </ol>
        <p className="k ex">{t.example}</p>
        <code className="sample">{t.line(`${origin}/b/w3f9…/index.md`)}</code>
        <p className="foot">{t.free}</p>
        <p className="foot">{t.soon}</p>
      </main>
    );
  }

  const link = `${origin}/b/${w}/index.md`;
  const aiLine = t.line(link);
  const areas = Array.from(new Set(facts.map((f) => f.area)));

  return (
    <main className={lang}>
      <div className="brand"><span className="dot" />OneBrain {toggle}</div>

      {conflicts.length > 0 && (
        <>
          <h2>{t.disagree}</h2>
          {conflicts.map((c) => (
            <div className="card conflict" key={c.id}>
              <div className="q">
                {c.facts.area} / {c.facts.key}
              </div>
              <div className="choices">
                <button className="choice" onClick={() => pick(c.id, "old")}>
                  {c.old_value}
                  <small>{c.facts.due && <>{t.due} {c.facts.due} · </>}{t.from} {c.old_source ?? "unknown"} · {t.current}</small>
                </button>
                <button className="choice" onClick={() => pick(c.id, "new")}>
                  {c.new_value}
                  <small>{(c.new_due || c.facts.due) && <>{t.due} {c.new_due || c.facts.due} · </>}{t.from} {c.new_source} · {t.newer}</small>
                </button>
              </div>
            </div>
          ))}
        </>
      )}

      <div className="card savebar">
        <span>{t.saveHelp}</span>
        <a className="savebtn" href={`mailto:?subject=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(`${t.mailBody}
${origin}/#w=${w}`)}`}>
          {t.save}
        </a>
      </div>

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

      <h2>{t.know}</h2>
      {hasSamples && (
        <div className="samplebar">
          <span>{t.samplesNote}</span>
          <button className="ghost" onClick={clearSamples}>{t.clearSamples}</button>
        </div>
      )}
      {areas.length === 0 && <div className="card">{t.empty}</div>}
      {areas.map((a) => (
        <div className="area" key={a}>
          <div className="area-name">{a}</div>
          {facts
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
                </div>
                <div className="src">
                  {f.source}
                  <button className="x" title={t.del} aria-label={t.del} onClick={() => del(f.id)}>×</button>
                </div>
              </div>
            ))}
        </div>
      ))}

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
      <p className="foot">{t.soon}</p>
    </main>
  );
}
