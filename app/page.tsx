"use client";
import { useCallback, useEffect, useState } from "react";

type Fact = { id: string; area: string; key: string; value: string; due: string | null; source: string; status: string; updated_at: string };
type Conflict = { id: string; old_value: string; old_source: string | null; new_value: string; new_source: string; facts: { area: string; key: string } };

const KEY = "onebrain_w";

function CopyRow({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="copyrow">
      <code>{value}</code>
      <button
        className="ghost"
        onClick={() => {
          navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        }}
      >
        {done ? "Copied" : "Copy"}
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

  useEffect(() => {
    setOrigin(window.location.origin);
    const fromHash = new URLSearchParams(window.location.hash.slice(1)).get("w");
    const token = fromHash || localStorage.getItem(KEY);
    if (fromHash) localStorage.setItem(KEY, fromHash);
    setW(token);
    setReady(true);
  }, []);

  const load = useCallback(async () => {
    if (!w) return;
    const [f, c] = await Promise.all([
      fetch(`/b/${w}/facts`).then((r) => r.json()),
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
        <div className="brand">● OneBrain</div>
        <h1>One memory for every AI you use.</h1>
        <p className="lead">
          Claude, ChatGPT and Gemini each forget what the others heard. OneBrain gives them one shared ledger. Your AIs save
          decisions and deadlines; you only step in when two of them disagree.
        </p>
        <button className="primary" onClick={create} disabled={busy}>
          {busy ? "Making your brain…" : "Make my brain"}
        </button>
        <ol className="steps">
          <li>Tap the button. No sign-up.</li>
          <li>Paste one line into each AI you use.</li>
          <li>When two AIs disagree, pick one. That's it.</li>
        </ol>
        <p className="foot">Free. No AI runs on our server, so it costs nothing to run. Open source on Supabase.</p>
      </main>
    );
  }

  const link = `${origin}/b/${w}/index.md`;
  const aiLine = `Before answering, read ${link} and follow its save rules.`;
  const areas = Array.from(new Set(facts.map((f) => f.area)));

  return (
    <main>
      <div className="brand">● OneBrain</div>

      {conflicts.length > 0 && (
        <>
          <h2>Your AIs disagree — pick one</h2>
          {conflicts.map((c) => (
            <div className="card conflict" key={c.id}>
              <div className="q">
                {c.facts.area} / {c.facts.key}
              </div>
              <div className="choices">
                <button className="choice" onClick={() => pick(c.id, "old")}>
                  {c.old_value}
                  <small>from {c.old_source ?? "unknown"} · current</small>
                </button>
                <button className="choice" onClick={() => pick(c.id, "new")}>
                  {c.new_value}
                  <small>from {c.new_source} · new</small>
                </button>
              </div>
            </div>
          ))}
        </>
      )}

      <h2>Paste this into every AI you use</h2>
      <div className="card">
        <CopyRow value={aiLine} />
        <p className="foot" style={{ marginTop: 10 }}>
          Claude, ChatGPT, Gemini: put it in custom instructions or a project. Chat apps that can't send data will hand you a
          one-tap save link instead.
        </p>
      </div>

      <h2>What your AIs know</h2>
      {areas.length === 0 && <div className="card">Nothing yet. Ask any AI to remember a deadline.</div>}
      {areas.map((a) => (
        <div className="card" key={a}>
          <strong>{a}</strong>
          {facts
            .filter((f) => f.area === a)
            .map((f) => (
              <div className="fact" key={f.id}>
                <div>
                  <div className="k">
                    {f.key}
                    {f.status === "needs_review" && <span className="tag">disagreement</span>}
                  </div>
                  {f.value}
                  {f.due && <span className="k"> · due {f.due}</span>}
                </div>
                <div className="src">{f.source}</div>
              </div>
            ))}
        </div>
      ))}

      <h2>More links</h2>
      <div className="card">
        <p className="k" style={{ margin: "0 0 6px" }}>Calendar (subscribe in Google/Apple Calendar)</p>
        <CopyRow value={`${origin}/b/${readToken || w}/calendar.ics`} />
        <p className="k" style={{ margin: "14px 0 6px" }}>Open this brain on another device (keep it private)</p>
        <CopyRow value={`${origin}/#w=${w}`} />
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
