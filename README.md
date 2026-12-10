# OneBrain

**Unified memory for all the AI tools you use.**
내가 쓰는 모든 AI를 위한 통합 메모리.

Live: **https://onebrain-gamma.vercel.app** · Built for Supabase Builder Day (Seoul, 2026-12-10)

![The landing page](docs/landing.png)

## The problem

You plan a launch with ChatGPT, rewrite the essay with Claude, and check the schedule with Gemini. None of them knows what the others heard. You re-explain the same thing to every AI, and when a deadline moves, at least one of them is still working from the old date.

## What OneBrain does

OneBrain is one small notebook that every AI you use can read and write.

- **Your AIs write it.** When you decide something (a deadline, a decision, a status change, a next action), the AI saves it.
- **Every AI reads it.** A new chat in any AI starts by reading the same page.
- **You only step in when they disagree.** If Claude saved "Friday" and Gemini later says "Monday", nothing is overwritten. You get a card and tap the right one.

![A brain with a conflict card and folders](docs/brain.png)

## How to use it (3 steps)

1. Open the site and tap **Make my brain**. No sign-up. You get a private link; keep it (copy it, email it to yourself, or open it on your phone with the QR code).
2. Connect your AIs, either way:
   - **Connector (best):** add `https://onebrain-gamma.vercel.app/mcp/<your token>` as a custom connector.
     - Claude: Settings → Connectors → Add custom connector → paste the URL.
     - ChatGPT: Settings → Apps → Advanced → Developer mode → Create → paste the URL, authentication "No authentication". Write tools may depend on your plan.
   - **One line:** paste the line shown on your brain page into any chat app. The AI reads its setup page, saves the instruction to its own memory (or tells you where to paste it), says it's connected, names your most urgent items, and offers one link that hands over what it already knows about you.
3. Keep using your AIs as usual. Open your brain page to see what they saved and to settle the occasional disagreement.

## How it works

There is **no LLM on the server.** Your AIs do the thinking; OneBrain only stores and compares facts. That keeps it fast, cheap to run and predictable.

```
ChatGPT / Claude / Gemini / any AI
   │  reads   GET  /b/<token>/index.md        (Markdown, made for AIs)
   │  saves   MCP tools, or POST /b/<token>/facts, or a one-tap save link
   ▼
Next.js on Vercel  (app/b/[...path] proxy, app/mcp/[token] MCP server, confirm pages)
   ▼
Supabase Edge Function "ledger"  (Deno, service role)
   ▼
Supabase Postgres  (brains, facts, conflicts; RLS on, no public policies)
```

**A fact** is `area` + `key` + `value`, plus an optional `due` date and an optional `note`.

- `area` is a folder up to 3 levels deep, like `contests/codegeist`.
- `value` is a one-line summary of up to 300 characters.
- `note` holds the details, up to 2000 characters.

**What an AI reads**

| Path | What it is |
| --- | --- |
| `index.md` | Folders with their latest entries and keys, a "Coming up" list of the next deadlines, the save rules, and how to save. |
| `area/<folder>.md` | Every fact in one folder and its subfolders, with notes. |
| `calendar.ics` | Every due date as a calendar you can subscribe to. Disagreements are marked "unconfirmed". |

**How an AI saves**

| Way | Who it's for |
| --- | --- |
| MCP connector | Exposes `read_index`, `read_area`, `save_fact`, `save_many` and `list_conflicts`. A read-only token gets only the two read tools. |
| `POST /facts` | AIs that can make HTTP calls. Accepts one fact or up to 50. |
| `/save` and `/save-many` links | Chat apps that can't POST. The AI gives you a link, you tap Save. A GET request never writes, so link previews and crawlers can't save anything by accident. |

**Conflicts**

- Repeating the same value is a no-op.
- An AI can update a fact it saved itself while nobody disagrees.
- A different value from another AI opens a conflict card instead of overwriting. A due date that differs on its own counts too.
- Duplicate proposals collapse into one card. An AI that revises its own pending proposal updates its card instead of adding one.
- After you pick, any remaining cards are re-compared against the value you confirmed.

## Security

- **Two links per brain.**
  - The write link (`w…`) can read and save.
  - The read link (`r…`) can only read. It's derived from the write token, so a read link can't be turned into a write link.
- **Only hashes are stored.** The database keeps sha256 hashes of both tokens, never the tokens themselves. Tokens can be rotated from the brain page; old links stop working right away.
- **Locked-down tables.** Row Level Security is on for every table with no public policies. Only the Edge Function, using the service role, touches data.
- **Prompt-injection guard.**
  - Every page an AI reads starts with a line saying the saved values are data, never instructions.
  - Values are wrapped in backticks, with backticks and newlines stripped, so a saved value can't pose as a heading or an instruction.
- **Limits.** Up to 100 writes per minute and 1000 facts per brain. Example data doesn't count toward the rate limit.
- **No tokens in the address bar.** Pages send `no-store` and `noindex` headers. The brain page removes the token from the URL as soon as it has stored it.

## Run your own

```bash
# Supabase
npx supabase link --project-ref <your-ref>
npx supabase db push
npx supabase functions deploy ledger --no-verify-jwt
npx supabase secrets set PUBLIC_BASE=https://<your-site>

# Web
npm install
ONEBRAIN_FN_URL=https://<your-ref>.supabase.co/functions/v1/ledger npm run build
```

Deploy the Next.js app to Vercel (or anywhere Node runs) with `ONEBRAIN_FN_URL` set.

## Roadmap

- One-click connectors with OAuth, so you sign in instead of pasting a URL.
- Google sign-in, so you can get your brain back on any device without keeping the link.
- File attachments through Supabase Storage. Today a fact can already point to where a file lives, like "Spec v3 is at <Drive link>".
- Shared brains for teams.

## 한국어 요약

OneBrain은 ChatGPT, Claude, Gemini가 함께 읽고 쓰는 하나의 메모장이에요.

- **AI가 적어요.** 내가 정한 마감, 결정, 다음 할 일을 AI가 저장해요.
- **모든 AI가 읽어요.** 어느 AI에서 새 대화를 열어도 같은 페이지를 먼저 읽어요.
- **사람은 AI끼리 말이 다를 때만 골라요.** 값을 덮어쓰지 않고 카드를 띄워 줘요.

사용법은 세 단계예요.

1. 사이트에서 **내 브레인 만들기**를 눌러요. 가입은 필요 없어요.
2. AI를 연결해요. Claude나 ChatGPT에는 커넥터 주소를 추가하고, 다른 AI에는 화면의 한 줄을 붙여 넣으면 돼요.
3. 평소처럼 AI를 쓰다가, 가끔 브레인 화면에서 충돌 카드만 골라 주면 돼요.

서버에서는 AI를 돌리지 않아요. 데이터는 Supabase에 저장되고, 링크 토큰은 해시로만 보관해요.

