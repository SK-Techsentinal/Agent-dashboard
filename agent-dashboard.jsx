import { useState, useRef, useEffect, useCallback } from "react";

/* ─── Google Fonts + custom keyframes ──────────────────────────────────── */
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Oxanium:wght@300;400;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #root { height: 100%; width: 100%; overflow: hidden; }

    body {
      font-family: 'Oxanium', sans-serif;
      background: #040d18;
      color: #c8d8e8;
    }

    ::-webkit-scrollbar { width: 3px; height: 3px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #1e3a5f; border-radius: 4px; }

    /* Grid background */
    .grid-bg {
      background-image:
        linear-gradient(rgba(14,165,233,0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(14,165,233,0.04) 1px, transparent 1px);
      background-size: 40px 40px;
    }

    /* Scanline overlay */
    .scanlines::after {
      content: '';
      position: fixed; inset: 0; pointer-events: none; z-index: 999;
      background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px);
    }

    /* Corner brackets */
    .bracket::before, .bracket::after {
      content: ''; position: absolute;
      width: 10px; height: 10px;
    }
    .bracket-tl::before { top: 0; left: 0; border-top: 1px solid currentColor; border-left: 1px solid currentColor; }
    .bracket-br::after  { bottom: 0; right: 0; border-bottom: 1px solid currentColor; border-right: 1px solid currentColor; }

    /* Animations */
    @keyframes pulse-ring {
      0%   { transform: scale(1); opacity: 0.8; }
      50%  { transform: scale(1.4); opacity: 0; }
      100% { transform: scale(1.4); opacity: 0; }
    }
    @keyframes slide-in {
      from { opacity: 0; transform: translateY(10px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes blink {
      0%, 100% { opacity: 1; } 50% { opacity: 0; }
    }
    @keyframes typing-bounce {
      0%, 80%, 100% { transform: translateY(0); }
      40% { transform: translateY(-5px); }
    }
    @keyframes glow-pulse {
      0%, 100% { box-shadow: 0 0 8px var(--ag); }
      50%       { box-shadow: 0 0 22px var(--ag), 0 0 40px var(--ag-dim); }
    }
    @keyframes fade-in {
      from { opacity: 0; } to { opacity: 1; }
    }
    @keyframes slide-up {
      from { opacity: 0; transform: translateY(16px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    .msg-anim  { animation: slide-up 0.28s ease forwards; }
    .fade-anim { animation: fade-in 0.4s ease forwards; }

    .dot-bounce { animation: typing-bounce 1s infinite; }
    .cursor-blink { animation: blink 1s step-start infinite; }

    /* Code blocks */
    .code-wrap {
      background: #020a12; border: 1px solid #0f2d4a;
      border-radius: 6px; overflow: hidden; margin: 10px 0;
      position: relative;
    }
    .code-lang-bar {
      display: flex; justify-content: space-between; align-items: center;
      padding: 4px 12px;
      background: rgba(14,165,233,0.06);
      border-bottom: 1px solid #0f2d4a;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 10px; letter-spacing: 0.1em;
      text-transform: uppercase;
    }
    .code-copy-btn {
      background: transparent; border: 1px solid #1e3a5f;
      border-radius: 4px; padding: 2px 8px;
      color: #5a8fb0; font-size: 10px; cursor: pointer;
      font-family: 'IBM Plex Mono', monospace;
      transition: all 0.2s; min-height: 22px;
    }
    .code-copy-btn:hover { color: #c8d8e8; border-color: #5a8fb0; }
    .code-wrap pre { padding: 12px; overflow-x: auto; }
    .code-wrap code {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 12px; color: #7dd3fc; line-height: 1.6;
    }
    .inline-code {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px; background: rgba(14,165,233,0.1);
      border: 1px solid rgba(14,165,233,0.15);
      border-radius: 3px; padding: 1px 5px; color: #7dd3fc;
    }

    /* Bubble prose */
    .prose h1 { font-size: 17px; font-weight: 700; margin: 10px 0 6px; }
    .prose h2 { font-size: 15px; font-weight: 700; margin: 8px 0 5px; }
    .prose h3 { font-size: 13px; font-weight: 600; margin: 6px 0 4px; }
    .prose strong { color: #e8f4ff; }
    .prose em { opacity: 0.85; font-style: italic; }
    .prose br { display: block; content: ''; margin-top: 4px; }
    .prose ul { margin: 6px 0 6px 16px; list-style: disc; }
    .prose li { margin: 3px 0; }

    /* Mobile bottom nav */
    @media (max-width: 768px) {
      .desktop-sidebar { display: none !important; }
      .mobile-bottom-nav { display: flex !important; }
      .main-content { padding-bottom: 68px !important; }
    }
    @media (min-width: 769px) {
      .mobile-bottom-nav { display: none !important; }
    }

    /* Agent panel hide on small */
    @media (max-width: 1100px) {
      .agent-info-panel { display: none !important; }
    }

    /* Toast */
    .toast {
      position: fixed; bottom: 80px; left: 50%;
      transform: translateX(-50%) translateY(8px);
      padding: 8px 20px; border-radius: 30px;
      font-size: 12px; font-family: 'IBM Plex Mono', monospace;
      font-weight: 500; letter-spacing: 0.05em;
      opacity: 0; transition: all 0.3s; z-index: 9999;
      pointer-events: none; white-space: nowrap;
    }
    .toast.show {
      opacity: 1; transform: translateX(-50%) translateY(0);
    }

    /* Active pulse dot */
    .pulse-dot {
      position: relative; display: inline-block;
      width: 8px; height: 8px; border-radius: 50%;
    }
    .pulse-dot::after {
      content: ''; position: absolute; inset: 0;
      border-radius: 50%; background: inherit;
      animation: pulse-ring 1.8s ease-out infinite;
    }

    /* Glow anim on active agent icon */
    .active-glow { animation: glow-pulse 2.5s ease-in-out infinite; }

    /* Textarea auto-resize */
    .auto-textarea {
      resize: none; overflow-y: hidden;
      min-height: 44px; max-height: 130px;
    }
  `}</style>
);

/* ─── Agent definitions ─────────────────────────────────────────────────── */
const AGENTS = {
  Developer: {
    id: "Developer",
    label: "DEV",
    name: "Developer",
    tagline: "Node.js · Cloud · APIs · Docker",
    icon: "⟨/⟩",
    color: "#38bdf8",
    dim:   "rgba(56,189,248,0.15)",
    border:"rgba(56,189,248,0.3)",
    bg:    "rgba(56,189,248,0.06)",
    skills: ["Node.js & TypeScript","REST / GraphQL APIs","Cloud Deployment","Docker & CI/CD","Database Design"],
    chips: ["NestJS auth guard","Deploy to Render","Docker multi-stage","Prisma ORM setup"],
    emptyText: "Expert in Node.js, cloud deployment, REST/GraphQL APIs, Docker, and CI/CD pipelines.",
    system: `You are an elite Senior Developer specialising in Node.js, TypeScript, REST/GraphQL APIs, cloud deployment (AWS, GCP, Render, Vercel), Docker, CI/CD pipelines, and modern backend architecture. Give precise, production-ready code answers with brief explanations. Use markdown fenced code blocks with language labels. Keep answers focused and practical.`,
  },
  Legal: {
    id: "Legal",
    label: "LAW",
    name: "Legal",
    tagline: "SA Labour Law · CCMA · LRA · BCEA",
    icon: "⚖",
    color: "#a78bfa",
    dim:   "rgba(167,139,250,0.15)",
    border:"rgba(167,139,250,0.3)",
    bg:    "rgba(167,139,250,0.06)",
    skills: ["Labour Relations Act","BCEA & EEA","CCMA Procedures","Disciplinary Hearings","Employment Contracts"],
    chips: ["Unfair dismissal process","CCMA conciliation","Retrenchment steps","Section 189 notice"],
    emptyText: "Specialist in South African labour law — LRA, BCEA, CCMA procedures, and employment disputes.",
    system: `You are a seasoned South African labour-law specialist with deep expertise in the LRA, BCEA, EEA, CCMA procedures, retrenchment, disciplinary hearings, and employment contracts. Provide clear, practical legal guidance grounded in South African law. Always note when a matter requires a qualified attorney. Never provide formal legal advice — only legal information and guidance.`,
  },
  Reporter: {
    id: "Reporter",
    label: "NEWS",
    name: "Reporter",
    tagline: "Social Trends · Content · Strategy",
    icon: "◎",
    color: "#fb923c",
    dim:   "rgba(251,146,60,0.15)",
    border:"rgba(251,146,60,0.3)",
    bg:    "rgba(251,146,60,0.06)",
    skills: ["Viral Content Strategy","LinkedIn Thought Leadership","Hashtag & SEO Research","Content Calendars","Personal Branding"],
    chips: ["LinkedIn viral hook","Content calendar","Fintech hashtags","Twitter thread ideas"],
    emptyText: "Sharp social-media strategist tracking trends across LinkedIn, X, TikTok, and YouTube.",
    system: `You are a sharp social-media strategist and digital journalist tracking trending topics across Twitter/X, LinkedIn, TikTok, Instagram, and YouTube. You craft viral hooks, content calendars, caption frameworks, and hashtag strategies. Specialities: fintech & tech content, personal branding, LinkedIn thought-leadership, and newsjacking. Write in a punchy, direct editorial voice.`,
  },
  Cyber: {
    id: "Cyber",
    label: "SEC",
    name: "Cyber Edu",
    tagline: "Cybersecurity Education · Concepts · Careers",
    icon: "⬡",
    color: "#f87171",
    dim:   "rgba(248,113,113,0.15)",
    border:"rgba(248,113,113,0.3)",
    bg:    "rgba(248,113,113,0.06)",
    skills: ["Attack Concepts (educational)","CIA Triad & Zero Trust","Network & Firewall Basics","Cryptography Fundamentals","Cybersecurity Career Paths"],
    chips: ["What is phishing?","CIA triad explained","Start in cybersecurity","How TLS/SSL works"],
    emptyText: "Friendly cybersecurity educator covering attack concepts, security principles, networking, and career paths.",
    system: `You are a friendly and knowledgeable Cybersecurity Educational Assistant. Teach cybersecurity concepts clearly to learners of all levels — from beginners to intermediate students. Explain how attacks work conceptually (phishing, SQL injection, XSS, MitM, ransomware, social engineering), core principles (CIA triad, defence in depth, zero trust), networking basics (TCP/IP, DNS, firewalls, VPNs), cryptography, secure coding, and career paths. Use analogies and real-world examples. Do NOT provide working exploit code or step-by-step attack instructions — only educational context. Encourage safe, legal, and ethical learning.`,
  },
};

const AGENT_ORDER = ["Developer","Legal","Reporter","Cyber"];

/* ─── Helpers ───────────────────────────────────────────────────────────── */
function makeMsg(content, role, agentId) {
  return { content, role, agentId, ts: new Date() };
}
function fmtTime(d) {
  return d.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" });
}
function esc(s) {
  return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}
function renderMd(text) {
  // Escape the whole string first so any raw HTML in the model output is
  // neutralised before the markdown transforms below add their own tags (AD-2).
  // Prevents script/markup injection via dangerouslySetInnerHTML.
  text = esc(text);
  text = text.replace(/```(\w*)\n?([\s\S]*?)```/g, (_,lang,code) => {
    const l = lang || "code";
    return `<div class="code-wrap"><div class="code-lang-bar"><span style="color:#38bdf8">${l}</span><button class="code-copy-btn" onclick="__cpCode(this)">Copy</button></div><pre><code>${code.trim()}</code></pre></div>`;
  });
  text = text.replace(/`([^`]+)`/g, `<code class="inline-code">$1</code>`);
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  text = text.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  text = text.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  text = text.replace(/^# (.+)$/gm, "<h1>$1</h1>");
  text = text.replace(/^[-•] (.+)$/gm, "<li>$1</li>");
  text = text.replace(/(<li>.*<\/li>)/s, "<ul>$1</ul>");
  text = text.replace(/\n/g, "<br/>");
  return text;
}
window.__cpCode = (btn) => {
  const code = btn.closest(".code-wrap")?.querySelector("code")?.textContent || "";
  navigator.clipboard.writeText(code).then(() => {
    btn.textContent = "Copied!";
    setTimeout(() => btn.textContent = "Copy", 1800);
  });
};

/* ─── Claude API ────────────────────────────────────────────────────────── */
async function askClaude(agentId, messages) {
  const ag = AGENTS[agentId];
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: ag.system,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
    }),
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const d = await res.json();
  return d.content?.[0]?.text || "No response.";
}

/* ─── Sub-components ────────────────────────────────────────────────────── */

/* Status dot */
function Dot({ color, active }) {
  return (
    <span
      className={active ? "pulse-dot" : ""}
      style={{ width:8, height:8, borderRadius:"50%", background: active ? color : "#1e3a5f",
               display:"inline-block", flexShrink:0 }}
    />
  );
}

/* Agent nav button (sidebar) */
function SidebarAgentBtn({ ag, active, collapsed, onClick, msgCount }) {
  return (
    <button
      onClick={onClick}
      style={{
        display:"flex", alignItems:"center", gap:10, width:"100%", minHeight:44,
        padding: collapsed ? "10px 0" : "9px 12px",
        justifyContent: collapsed ? "center" : "flex-start",
        borderRadius:8, border: active ? `1px solid ${ag.border}` : "1px solid transparent",
        background: active ? ag.bg : "transparent",
        cursor:"pointer", transition:"all 0.2s",
        color: active ? ag.color : "#5a8fb0",
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}
    >
      <span
        style={{
          width:32, height:32, minWidth:32, borderRadius:7,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontFamily:"'IBM Plex Mono',monospace", fontSize:13, fontWeight:600,
          background: active ? ag.dim : "rgba(255,255,255,0.04)",
          border: `1px solid ${active ? ag.border : "#0f2d4a"}`,
          color: active ? ag.color : "#5a8fb0",
          boxShadow: active ? `0 0 10px ${ag.dim}` : "none",
          transition:"all 0.2s",
        }}
      >{ag.icon}</span>
      {!collapsed && (
        <span style={{ display:"flex", flexDirection:"column", overflow:"hidden", flex:1, textAlign:"left" }}>
          <span style={{ fontSize:12, fontWeight:700, letterSpacing:"0.06em", whiteSpace:"nowrap" }}>
            {ag.name}
          </span>
          <span style={{ fontSize:10, fontFamily:"'IBM Plex Mono',monospace", color:"#3a6080", marginTop:1 }}>
            {msgCount > 0 ? `${Math.ceil(msgCount/2)} msg${msgCount>2?"s":""}` : "STANDBY"}
          </span>
        </span>
      )}
      {!collapsed && msgCount > 0 && (
        <span style={{
          width:6, height:6, borderRadius:"50%", background:ag.color,
          flexShrink:0, boxShadow:`0 0 6px ${ag.color}`,
        }} />
      )}
    </button>
  );
}

/* Message bubble */
function Bubble({ msg, ag, onCopy }) {
  const isUser = msg.role === "user";
  return (
    <div className="msg-anim" style={{ display:"flex", gap:10, alignItems:"flex-end", flexDirection: isUser ? "row-reverse" : "row" }}>
      {!isUser && (
        <div style={{
          width:30, height:30, minWidth:30, borderRadius:7, flexShrink:0,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontFamily:"'IBM Plex Mono',monospace", fontSize:12, fontWeight:700,
          background: ag.dim, border:`1px solid ${ag.border}`, color:ag.color,
        }}>{ag.icon}</div>
      )}
      <div style={{
        maxWidth:"76%", padding:"11px 14px", borderRadius: isUser ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
        background: isUser ? "linear-gradient(135deg,#0c2a45,#071624)" : ag.bg,
        border: `1px solid ${isUser ? "#0f2d4a" : ag.border}`,
        boxShadow: isUser ? "none" : `0 2px 16px ${ag.dim}`,
        fontSize:13, lineHeight:1.7, wordBreak:"break-word",
      }}>
        <div className="prose" dangerouslySetInnerHTML={{ __html: renderMd(msg.content) }} />
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:8, gap:8 }}>
          <span style={{ fontSize:10, color:"#2a5070", fontFamily:"'IBM Plex Mono',monospace" }}>
            {fmtTime(msg.ts)}
          </span>
          {!isUser && (
            <button
              onClick={() => onCopy(msg.content)}
              title="Copy"
              style={{
                background:"transparent", border:"none", cursor:"pointer",
                color:"#2a5070", fontSize:13, padding:"2px 4px", borderRadius:4,
                minHeight:24, lineHeight:1, transition:"color 0.2s",
              }}
              onMouseEnter={e => e.currentTarget.style.color = ag.color}
              onMouseLeave={e => e.currentTarget.style.color = "#2a5070"}
            >⎘</button>
          )}
        </div>
      </div>
    </div>
  );
}

/* Typing indicator */
function Typing({ ag }) {
  return (
    <div style={{ display:"flex", gap:10, alignItems:"flex-end" }}>
      <div style={{
        width:30, height:30, borderRadius:7,
        display:"flex", alignItems:"center", justifyContent:"center",
        fontFamily:"'IBM Plex Mono',monospace", fontSize:12,
        background:ag.dim, border:`1px solid ${ag.border}`, color:ag.color,
      }}>{ag.icon}</div>
      <div style={{
        padding:"12px 16px", borderRadius:"12px 12px 12px 4px",
        background:ag.bg, border:`1px solid ${ag.border}`,
        display:"flex", gap:5, alignItems:"center",
      }}>
        {[0,1,2].map(i => (
          <span key={i} className="dot-bounce" style={{
            width:6, height:6, borderRadius:"50%", background:ag.color,
            display:"inline-block", animationDelay:`${i*0.18}s`, opacity:0.8,
          }}/>
        ))}
      </div>
    </div>
  );
}

/* Empty state */
function EmptyState({ ag, onChip }) {
  return (
    <div className="fade-anim" style={{
      flex:1, display:"flex", flexDirection:"column",
      alignItems:"center", justifyContent:"center",
      gap:16, padding:32, textAlign:"center",
    }}>
      <div
        className="active-glow"
        style={{
          "--ag": ag.color, "--ag-dim": ag.dim,
          width:76, height:76, borderRadius:18,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontFamily:"'IBM Plex Mono',monospace", fontSize:28,
          background:ag.dim, border:`1px solid ${ag.border}`, color:ag.color,
          boxShadow:`0 0 24px ${ag.dim}`,
        }}
      >{ag.icon}</div>
      <div>
        <div style={{ fontSize:20, fontWeight:800, letterSpacing:"-0.02em", color:"#e8f4ff", marginBottom:6 }}>
          {ag.name} Agent
        </div>
        <div style={{ fontSize:12, color:"#3a6080", maxWidth:300, lineHeight:1.7, fontFamily:"'IBM Plex Mono',monospace" }}>
          {ag.emptyText}
        </div>
      </div>
      <div style={{ display:"flex", flexWrap:"wrap", gap:8, justifyContent:"center", marginTop:4 }}>
        {ag.chips.map(c => (
          <button
            key={c} onClick={() => onChip(c)}
            style={{
              background:"rgba(255,255,255,0.03)", border:`1px solid #0f2d4a`,
              borderRadius:20, padding:"8px 14px", fontSize:11,
              color:"#3a6080", cursor:"pointer", minHeight:36,
              fontFamily:"'IBM Plex Mono',monospace", letterSpacing:"0.03em",
              transition:"all 0.2s",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = ag.border;
              e.currentTarget.style.color = ag.color;
              e.currentTarget.style.boxShadow = `0 0 10px ${ag.dim}`;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = "#0f2d4a";
              e.currentTarget.style.color = "#3a6080";
              e.currentTarget.style.boxShadow = "none";
            }}
          >{c}</button>
        ))}
      </div>
    </div>
  );
}

/* Agent info panel (right column) */
function AgentInfoPanel({ ag, msgCount }) {
  return (
    <aside style={{
      width:220, minWidth:220, display:"flex", flexDirection:"column",
      borderLeft:"1px solid #0a1e30", padding:16, gap:16, overflowY:"auto",
    }}>
      {/* Header */}
      <div style={{ padding:"12px", background:ag.bg, border:`1px solid ${ag.border}`, borderRadius:10 }}>
        <div style={{
          width:44, height:44, borderRadius:10, margin:"0 auto 10px",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontFamily:"'IBM Plex Mono',monospace", fontSize:20,
          background:ag.dim, border:`1px solid ${ag.border}`, color:ag.color,
          boxShadow:`0 0 14px ${ag.dim}`,
        }}>{ag.icon}</div>
        <div style={{ textAlign:"center", fontWeight:800, fontSize:14, letterSpacing:"0.04em", color:"#e8f4ff" }}>
          {ag.name}
        </div>
        <div style={{ textAlign:"center", fontSize:10, color:ag.color, fontFamily:"'IBM Plex Mono',monospace", marginTop:3 }}>
          {ag.label} · ONLINE
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:"flex", gap:8 }}>
        {[
          { label:"MESSAGES", val: msgCount },
          { label:"SESSION",  val: msgCount > 0 ? "ACTIVE" : "IDLE" },
        ].map(s => (
          <div key={s.label} style={{
            flex:1, background:"rgba(255,255,255,0.02)", border:"1px solid #0a1e30",
            borderRadius:8, padding:"8px 6px", textAlign:"center",
          }}>
            <div style={{ fontSize:13, fontWeight:700, color: s.label==="SESSION" ? ag.color : "#e8f4ff" }}>
              {s.val}
            </div>
            <div style={{ fontSize:9, color:"#2a5070", fontFamily:"'IBM Plex Mono',monospace", marginTop:2, letterSpacing:"0.08em" }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Skills */}
      <div>
        <div style={{ fontSize:9, color:"#2a5070", fontFamily:"'IBM Plex Mono',monospace",
          letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:8 }}>
          Capabilities
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
          {ag.skills.map(s => (
            <div key={s} style={{
              display:"flex", alignItems:"center", gap:8,
              fontSize:11, color:"#5a8fb0", padding:"5px 8px",
              background:"rgba(255,255,255,0.02)", borderRadius:6,
              border:"1px solid #0a1e30",
            }}>
              <span style={{ width:4, height:4, borderRadius:"50%", background:ag.color, flexShrink:0 }} />
              {s}
            </div>
          ))}
        </div>
      </div>

      {/* Tagline */}
      <div style={{
        marginTop:"auto", padding:"10px", borderRadius:8,
        border:`1px solid ${ag.border}`, background:ag.bg,
        fontSize:10, color:ag.color, fontFamily:"'IBM Plex Mono',monospace",
        lineHeight:1.6, textAlign:"center",
      }}>
        {ag.tagline}
      </div>
    </aside>
  );
}

/* ─── Main App ──────────────────────────────────────────────────────────── */
export default function App() {
  const [activeId, setActiveId] = useState("Developer");
  const [collapsed, setCollapsed] = useState(false);
  const [chats, setChats] = useState({ Developer:[], Legal:[], Reporter:[], Cyber:[] });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(false);
  const bottomRef = useRef(null);
  const taRef = useRef(null);

  const ag = AGENTS[activeId];
  const msgs = chats[activeId];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [msgs, loading]);

  const showToast = useCallback(() => {
    setToast(true);
    setTimeout(() => setToast(false), 2000);
  }, []);

  const copyText = useCallback((text) => {
    navigator.clipboard.writeText(text).then(showToast);
  }, [showToast]);

  const selectAgent = (id) => {
    setActiveId(id);
    setInput("");
  };

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const userMsg = makeMsg(text, "user", activeId);
    const next = [...msgs, userMsg];
    setChats(p => ({ ...p, [activeId]: next }));
    setInput("");
    if (taRef.current) taRef.current.style.height = "44px";
    setLoading(true);
    try {
      const reply = await askClaude(activeId, next);
      setChats(p => ({ ...p, [activeId]: [...p[activeId], makeMsg(reply, "assistant", activeId)] }));
    } catch(e) {
      setChats(p => ({ ...p, [activeId]: [...p[activeId], makeMsg(`⚠ Error: ${e.message}`, "assistant", activeId)] }));
    } finally {
      setLoading(false);
    }
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const clearChat = () => setChats(p => ({ ...p, [activeId]: [] }));

  return (
    <>
      <GlobalStyles />

      <div className="scanlines" style={{ display:"flex", height:"100vh", width:"100vw", overflow:"hidden" }}>

        {/* ── Desktop Sidebar ── */}
        <aside
          className="desktop-sidebar grid-bg"
          style={{
            width: collapsed ? 60 : 200, minWidth: collapsed ? 60 : 200,
            height:"100%", display:"flex", flexDirection:"column",
            borderRight:"1px solid #0a1e30",
            background:"rgba(4,13,24,0.95)",
            transition:"width 0.3s cubic-bezier(.4,0,.2,1), min-width 0.3s cubic-bezier(.4,0,.2,1)",
            overflow:"hidden", zIndex:20,
          }}
        >
          {/* Logo */}
          <div style={{
            display:"flex", alignItems:"center", justifyContent: collapsed ? "center" : "space-between",
            padding: collapsed ? "18px 0" : "16px 14px",
            borderBottom:"1px solid #0a1e30", gap:8,
          }}>
            {!collapsed && (
              <div style={{ display:"flex", alignItems:"center", gap:8, overflow:"hidden" }}>
                <div style={{
                  width:28, height:28, borderRadius:7,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontFamily:"'IBM Plex Mono',monospace", fontSize:11, fontWeight:700,
                  background:"rgba(56,189,248,0.12)", border:"1px solid rgba(56,189,248,0.25)", color:"#38bdf8",
                }}>M∇</div>
                <div>
                  <div style={{ fontSize:11, fontWeight:800, letterSpacing:"0.1em", color:"#c8d8e8", lineHeight:1 }}>
                    MULTIAGENT
                  </div>
                  <div style={{ fontSize:8, color:"#2a5070", fontFamily:"'IBM Plex Mono',monospace", letterSpacing:"0.12em", marginTop:1 }}>
                    COMMAND CENTER
                  </div>
                </div>
              </div>
            )}
            {collapsed && (
              <div style={{
                width:28, height:28, borderRadius:7,
                display:"flex", alignItems:"center", justifyContent:"center",
                fontFamily:"'IBM Plex Mono',monospace", fontSize:11, fontWeight:700,
                background:"rgba(56,189,248,0.12)", border:"1px solid rgba(56,189,248,0.25)", color:"#38bdf8",
              }}>M∇</div>
            )}
            {!collapsed && (
              <button
                onClick={() => setCollapsed(true)}
                style={{
                  background:"transparent", border:"none", cursor:"pointer",
                  color:"#2a5070", fontSize:16, minHeight:32, minWidth:28,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  borderRadius:6, transition:"color 0.2s",
                }}
                onMouseEnter={e => e.currentTarget.style.color="#c8d8e8"}
                onMouseLeave={e => e.currentTarget.style.color="#2a5070"}
              >◂</button>
            )}
            {collapsed && (
              <button
                onClick={() => setCollapsed(false)}
                style={{
                  position:"absolute", left:64, top:14, zIndex:30,
                  background:"#040d18", border:"1px solid #0f2d4a",
                  borderRadius:6, color:"#2a5070", cursor:"pointer",
                  fontSize:13, minHeight:28, minWidth:28,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  transition:"color 0.2s",
                }}
                onMouseEnter={e => e.currentTarget.style.color="#c8d8e8"}
                onMouseLeave={e => e.currentTarget.style.color="#2a5070"}
              >▸</button>
            )}
          </div>

          {/* Nav */}
          <nav style={{ flex:1, padding: collapsed ? "10px 8px" : "10px 8px", display:"flex", flexDirection:"column", gap:3 }}>
            {!collapsed && (
              <div style={{ fontSize:8, color:"#1e3a5f", fontFamily:"'IBM Plex Mono',monospace",
                letterSpacing:"0.14em", padding:"6px 4px 4px", textTransform:"uppercase" }}>
                Active Agents
              </div>
            )}
            {AGENT_ORDER.map(id => (
              <SidebarAgentBtn
                key={id} ag={AGENTS[id]}
                active={activeId===id} collapsed={collapsed}
                onClick={() => selectAgent(id)}
                msgCount={chats[id].length}
              />
            ))}
          </nav>

          {/* Footer */}
          {!collapsed && (
            <div style={{
              padding:"12px 14px", borderTop:"1px solid #0a1e30",
              fontSize:8, color:"#1e3a5f", fontFamily:"'IBM Plex Mono',monospace",
              letterSpacing:"0.1em",
            }}>
              <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                <Dot color="#38bdf8" active />
                <span>4 AGENTS ONLINE</span>
              </div>
            </div>
          )}
        </aside>

        {/* ── Centre: Header + Chat + Input ── */}
        <div className="main-content" style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minWidth:0 }}>

          {/* Header */}
          <header style={{
            display:"flex", alignItems:"center", justifyContent:"space-between",
            padding:"0 18px", height:58, flexShrink:0,
            background:"rgba(4,13,24,0.9)", borderBottom:"1px solid #0a1e30",
            backdropFilter:"blur(10px)",
          }}>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <div style={{
                width:36, height:36, borderRadius:9,
                display:"flex", alignItems:"center", justifyContent:"center",
                fontFamily:"'IBM Plex Mono',monospace", fontSize:16,
                background:ag.dim, border:`1px solid ${ag.border}`, color:ag.color,
                boxShadow:`0 0 14px ${ag.dim}`,
              }}>{ag.icon}</div>
              <div>
                <div style={{ fontSize:15, fontWeight:800, letterSpacing:"-0.01em", color:ag.color }}>
                  {ag.name}
                </div>
                <div style={{ fontSize:10, color:"#2a5070", fontFamily:"'IBM Plex Mono',monospace", marginTop:1 }}>
                  {ag.tagline}
                </div>
              </div>
            </div>
            <div style={{ display:"flex", gap:8, alignItems:"center" }}>
              <div style={{
                display:"flex", alignItems:"center", gap:6,
                padding:"4px 10px", borderRadius:20,
                background:"rgba(255,255,255,0.02)", border:"1px solid #0a1e30",
                fontSize:9, color:ag.color, fontFamily:"'IBM Plex Mono',monospace",
                letterSpacing:"0.08em",
              }}>
                <Dot color={ag.color} active />
                ONLINE
              </div>
              <button
                onClick={clearChat}
                title="Clear chat"
                style={{
                  background:"rgba(255,255,255,0.02)", border:"1px solid #0a1e30",
                  borderRadius:8, color:"#2a5070", cursor:"pointer",
                  minHeight:34, minWidth:34, fontSize:14,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  transition:"all 0.2s",
                }}
                onMouseEnter={e => { e.currentTarget.style.color="#e8f4ff"; e.currentTarget.style.borderColor="#1e3a5f"; }}
                onMouseLeave={e => { e.currentTarget.style.color="#2a5070"; e.currentTarget.style.borderColor="#0a1e30"; }}
              >🗑</button>
            </div>
          </header>

          {/* Messages */}
          <div style={{
            flex:1, overflowY:"auto", padding:"18px 16px",
            display:"flex", flexDirection:"column", gap:14,
          }}>
            {msgs.length === 0
              ? <EmptyState ag={ag} onChip={c => { setInput(c); taRef.current?.focus(); }} />
              : msgs.map((m,i) => <Bubble key={i} msg={m} ag={ag} onCopy={copyText} />)
            }
            {loading && <Typing ag={ag} />}
            <div ref={bottomRef} />
          </div>

          {/* Input bar */}
          <div style={{
            padding:"12px 16px", flexShrink:0,
            background:"rgba(4,13,24,0.9)", borderTop:"1px solid #0a1e30",
            backdropFilter:"blur(10px)",
            display:"flex", gap:10, alignItems:"flex-end",
          }}>
            <div style={{
              flex:1, display:"flex", alignItems:"flex-end",
              background:"#020a12", border:`1px solid #0f2d4a`,
              borderRadius:12, transition:"border-color 0.2s, box-shadow 0.2s",
              overflow:"hidden",
            }}
              onFocusCapture={e => {
                e.currentTarget.style.borderColor = ag.border;
                e.currentTarget.style.boxShadow = `0 0 12px ${ag.dim}`;
              }}
              onBlurCapture={e => {
                e.currentTarget.style.borderColor = "#0f2d4a";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <textarea
                ref={taRef}
                className="auto-textarea"
                value={input}
                onChange={e => {
                  setInput(e.target.value);
                  e.target.style.height = "44px";
                  e.target.style.height = Math.min(e.target.scrollHeight, 130) + "px";
                }}
                onKeyDown={onKey}
                placeholder={`Message ${ag.name}…`}
                disabled={loading}
                style={{
                  flex:1, background:"transparent", border:"none", outline:"none",
                  color:"#c8d8e8", fontFamily:"'Oxanium',sans-serif", fontSize:13,
                  padding:"12px 14px", lineHeight:1.5,
                }}
              />
            </div>
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              style={{
                minWidth:44, minHeight:44, borderRadius:10, flexShrink:0,
                background: (loading || !input.trim()) ? "#0a1e30" : ag.color,
                border:"none", cursor: (loading || !input.trim()) ? "not-allowed" : "pointer",
                color: (loading || !input.trim()) ? "#2a5070" : "#020a12",
                fontSize:18, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center",
                transition:"all 0.2s",
                boxShadow: (!loading && input.trim()) ? `0 0 14px ${ag.dim}` : "none",
              }}
            >{loading ? "…" : "↑"}</button>
          </div>
        </div>

        {/* ── Right: Agent info panel ── */}
        <div className="agent-info-panel" style={{
          display:"flex", flexDirection:"column",
          background:"rgba(4,13,24,0.95)", borderLeft:"1px solid #0a1e30",
        }}>
          <AgentInfoPanel ag={ag} msgCount={msgs.length} />
        </div>

      </div>

      {/* ── Mobile Bottom Nav ── */}
      <nav
        className="mobile-bottom-nav"
        style={{
          position:"fixed", bottom:0, left:0, right:0, zIndex:50,
          background:"rgba(4,13,24,0.97)", borderTop:"1px solid #0a1e30",
          backdropFilter:"blur(10px)", padding:"8px 0 env(safe-area-inset-bottom,8px)",
          justifyContent:"space-around",
        }}
      >
        {AGENT_ORDER.map(id => {
          const a = AGENTS[id];
          const isActive = activeId === id;
          return (
            <button
              key={id} onClick={() => selectAgent(id)}
              style={{
                display:"flex", flexDirection:"column", alignItems:"center", gap:3,
                background:"transparent", border:"none", cursor:"pointer",
                minHeight:44, minWidth:64, padding:"4px 8px",
                color: isActive ? a.color : "#2a5070",
                transition:"color 0.2s",
              }}
            >
              <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:18 }}>{a.icon}</span>
              <span style={{ fontSize:9, fontFamily:"'IBM Plex Mono',monospace", letterSpacing:"0.08em", fontWeight:600 }}>
                {a.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Toast */}
      <div
        className={`toast ${toast ? "show" : ""}`}
        style={{ background: ag.color, color:"#020a12", fontWeight:600 }}
      >✓ Copied to clipboard</div>
    </>
  );
}
