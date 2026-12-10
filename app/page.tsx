"use client";
import { useCallback, useEffect, useState } from "react";

type Fact = { id: string; area: string; key: string; value: string; due: string | null; source: string; status: string; updated_at: string };
type Conflict = { id: string; old_value: string; old_source: string | null; new_value: string; new_source: string; facts: { area: string; key: string } };

const KEY = "onebrain_w";

const T = {
  en: {
    hero: "One memory for every AI you use.",
    lead: "A shared notebook your AIs read before they answer. They write down decisions and deadlines. You only step in when two of them disagree.",
    make: "Make my brain", making: "Making your brain…",
    s1: "Tap the button. No sign-up.", s2: "Paste one line into each AI you use.", s3: "When two AIs disagree, pick one. That's it.",
    free: "Free. No AI runs on our server, so it costs nothing to run. Open source on Supabase.",
    disagree: "Your AIs disagree — pick one", current: "current", newer: "new", from: "from",
    paste: "Paste once in each AI's settings",
    pasteHelp: "Do it once. Every new chat already knows you. Open your AI's settings:",
    know: "What your AIs know", empty: "Nothing yet. Ask any AI to remember a deadline.",
    more: "More links", cal: "{t.cal}", device: "{t.device}",
    due: "due", conflictTag: "disagreement", copy: "Copy", copied: "Copied",
    soon: "Coming next: one-click connect for Claude, ChatGPT and Gemini (MCP / official connectors), and Google sign-in.",
    before: "Before", after: "After",
    beforeText: "“Wait, didn't we move the deadline?” You re-explain the same thing to every AI.",
    afterText: "Claude already knows what you decided in ChatGPT yesterday.",
    save: "Save my brain", saveHelp: "Your brain lives at a private link. Email it to yourself so you never lose it.",
    mailSubject: "My OneBrain link", mailBody: "Open my OneBrain (keep this private):",
    line: (l: string) => `My shared memory lives at ${l} — at the start of every new chat, read it first and follow its save rules.`,
  },
  ko: {
    hero: "내가 쓰는 모든 AI가 같은 기억에서 시작해요.",
    lead: "AI들이 답하기 전에 먼저 읽는 공용 노트예요. 결정과 마감은 AI가 적고, 사람은 AI끼리 말이 다를 때만 골라요.",
    make: "내 브레인 만들기", making: "만드는 중…",
    s1: "버튼 한 번. 가입 없음.", s2: "쓰는 AI마다 한 줄 붙여 넣기.", s3: "AI끼리 말이 다르면 하나 고르기. 끝.",
    free: "무료예요. 서버에서 AI를 돌리지 않아 운영비가 들지 않아요. Supabase 기반 오픈소스.",
    disagree: "AI끼리 말이 달라요 — 하나 고르세요", current: "기존", newer: "새 값", from: "출처",
    paste: "AI 설정에 딱 한 번 붙여 넣으세요",
    pasteHelp: "한 번만 하면 새 대화마다 이미 알고 시작해요. AI 설정 열기:",
    know: "AI들이 아는 것", empty: "아직 비어 있어요. 아무 AI에게 마감 하나를 기억하라고 해 보세요.",
    more: "다른 링크", cal: "캘린더 (구글·애플 캘린더에서 구독)", device: "다른 기기에서 이 브레인 열기 (남에게 공유 금지)",
    due: "마감", conflictTag: "충돌", copy: "복사", copied: "복사됨",
    soon: "다음 단계: Claude·ChatGPT·Gemini 원클릭 연결 (MCP·공식 커넥터), 구글 로그인.",
    before: "지금", after: "OneBrain",
    beforeText: "“마감 바꿨잖아?” AI마다 같은 얘기를 처음부터 다시 해요.",
    afterText: "어제 ChatGPT에서 정한 걸 오늘 Claude가 이미 알아요.",
    save: "내 브레인 저장", saveHelp: "브레인은 비밀 링크에 있어요. 내 메일로 보내 두면 잃어버리지 않아요.",
    mailSubject: "내 OneBrain 링크", mailBody: "내 OneBrain 열기 (남에게 공유 금지):",
    line: (l: string) => `내 공용 기억은 ${l} 에 있어. 새 대화를 시작할 때마다 먼저 읽고, 그 안의 저장 규칙을 따라 줘.`,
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
    setConflicts(Array.isArray(c) ? c : []);
  }, [w]);

  useEffect(() => {
    load();
    const id = setInterval(load, 5000); // new saves from your AIs show up on their own
    return () => clearInterval(id);
  }, [load]);

  async function create() {
    setBusy(true);
    const r = await fetch("/b/new", { method: "POST" }).then((r) => r.json());
    if (r.write_token) {
      localStorage.setItem(KEY, r.write_token);
      setW(r.write_token);
    }
    setBusy(false);
  }

  async function pick(id: string, choice: "old" | "new") {
    setConflicts((cs) => cs.filter((c) => c.id !== id));
    await fetch(`/b/${w}/resolve`, { method: "POST", body: JSON.stringify({ conflict_id: id, choice }) });
    load();
  }

  if (!ready) return null;

  if (!w) {
    return (
      <main>
        <div className="brand"><span className="dot" />OneBrain {toggle}</div>
        <h1>{t.hero}</h1>
        <p className="lead">{t.lead}</p>
        <button className="primary" onClick={create} disabled={busy}>
          {busy ? t.making : t.make}
        </button>
        <div className="ba">
          <div><b>{t.before}</b><span>{t.beforeText}</span></div>
          <div><b>{t.after}</b><span>{t.afterText}</span></div>
        </div>
        <ol className="steps">
          <li>{t.s1}</li>
          <li>{t.s2}</li>
          <li>{t.s3}</li>
        </ol>
        <p className="foot">{t.free}</p>
        <p className="foot">{t.soon}</p>
      </main>
    );
  }

  const link = `${origin}/b/${w}/index.md`;
  const aiLine = t.line(link);
  const areas = Array.from(new Set(facts.map((f) => f.area)));

  return (
    <main>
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
                  <small>{t.from} {c.old_source ?? "unknown"} · {t.current}</small>
                </button>
                <button className="choice" onClick={() => pick(c.id, "new")}>
                  {c.new_value}
                  <small>{t.from} {c.new_source} · {t.newer}</small>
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
                <div className="src">{f.source}</div>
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
