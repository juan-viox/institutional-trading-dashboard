import { useState, useEffect, useCallback, useRef } from "react";

const SESSIONS = {
 asia: { label: "Asia", start: 19, end: 3, color: "#6366f1" },
 london: { label: "London", start: 3, end: 8, color: "#f59e0b" },
 ny: { label: "New York", start: 8, end: 17, color: "#10b981" },
 dead: { label: "Dead Zone", start: 17, end: 19, color: "#475569" },
};

const INSTRUMENTS = [
 { symbol: "ES", name: "S&P 500 E-mini", type: "Index" },
 { symbol: "NQ", name: "Nasdaq 100 E-mini", type: "Index" },
 { symbol: "EUR/USD", name: "Euro / Dollar", type: "Forex" },
 { symbol: "GBP/USD", name: "Pound / Dollar", type: "Forex" },
 { symbol: "XAU/USD", name: "Gold / Dollar", type: "Metal" },
 { symbol: "CL", name: "Crude Oil", type: "Commodity" },
];

const DEFAULT_ANALYSIS = {
 newsImpact: "calm",
 htfBias: "neutral",
 marketCondition: "trending",
 transitionRisk: false,
 liquidityEvent: "none",
 structureSignal: "none",
 candleConfirmation: "none",
 rsiDivergence: false,
 sma20Alignment: false,
 sma200Alignment: false,
 bollingerContext: "neutral",
 rrRatio: 2.0,
 institutionalFlow: "none",
 contextQuality: "high",
 notes: "",
};

function getCurrentSession() {
 const h = new Date().getUTCHours();
 if (h >= 22 || h < 7) return "asia";
 if (h >= 7 && h < 12) return "london";
 if (h >= 12 && h < 21) return "ny";
 return "dead";
}

function getSessionPhase() {
 const h = new Date().getUTCHours();
 const m = new Date().getUTCMinutes();
 const sess = getCurrentSession();
 if (sess === "asia") return "Range Formation";
 if (sess === "london") return "Liquidity Sweep / Setup";
 if (sess === "ny") return "Expansion / True Move";
 return "Low Volume — Avoid Trading";
}

function computeScore(a: any) {
 let s = 0;
 if (a.htfBias !== "neutral") s += 20;
 if (["trending", "expansion"].includes(a.marketCondition)) s += 15;
 if (a.liquidityEvent !== "none") s += 15;
 if (a.structureSignal !== "none") s += 20;
 if (a.rsiDivergence || a.sma20Alignment || a.sma200Alignment) s += 10;
 if (a.candleConfirmation !== "none") s += 10;
 if (a.rrRatio >= 2) s += 15;
 else if (a.rrRatio >= 1.5) s += 8;
 if (a.newsImpact === "high_risk") s -= 25;
 else if (a.newsImpact === "caution") s -= 10;
 if (a.contextQuality === "low") s -= 20;
 if (a.transitionRisk) s -= 15;
 if (a.institutionalFlow === "against") s -= 10;
 else if (a.institutionalFlow === "aligned") s += 5;
 return Math.max(0, Math.min(100, s));
}

function getGrade(score: number) {
 if (score >= 80) return { grade: "A+", action: "EXECUTE — Full Risk", color: "#10b981", bg: "rgba(16,185,129,0.1)" };
 if (score >= 65) return { grade: "A", action: "EXECUTE — Reduced Risk", color: "#f59e0b", bg: "rgba(245,158,11,0.1)" };
 if (score >= 50) return { grade: "B", action: "MINIMAL RISK or SKIP", color: "#f97316", bg: "rgba(249,115,22,0.1)" };
 return { grade: "NO TRADE", action: "DO NOT EXECUTE", color: "#ef4444", bg: "rgba(239,68,68,0.1)" };
}

function Glow({ color, size = 200, top, left, right, bottom, opacity = 0.07 }: any) {
 return (
 <div style={{
 position: "absolute", top, left, right, bottom,
 width: size, height: size, borderRadius: "50%",
 background: color, filter: `blur(${size / 2}px)`, opacity,
 pointerEvents: "none", zIndex: 0,
 }} />
 );
}

function Ticker({ time }: { time: string }) {
 const [dots, setDots] = useState(0);
 useEffect(() => {
 const i = setInterval(() => setDots(d => (d + 1) % 4), 400);
 return () => clearInterval(i);
 }, []);
 const sess = getCurrentSession();
 const si = SESSIONS[sess as keyof typeof SESSIONS];
 return (
 <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
 <div style={{
 width: 8, height: 8, borderRadius: "50%",
 background: si.color,
 boxShadow: `0 0 8px ${si.color}`,
 animation: "pulse 2s ease-in-out infinite",
 }} />
 <span style={{ color: si.color, fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 600, letterSpacing: 1 }}>
 {si.label.toUpperCase()} SESSION
 </span>
 <span style={{ color: "#64748b", fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
 {time}
 </span>
 <span style={{ color: "#475569", fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>
 {getSessionPhase()}{".".repeat(dots)}
 </span>
 </div>
 );
}

function Select({ label, value, onChange, options, color }: any) {
 return (
 <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
 <label style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", color: "#64748b", fontFamily: "'JetBrains Mono', monospace" }}>{label}</label>
 <select value={value} onChange={e => onChange(e.target.value)} style={{
 background: "rgba(15,23,42,0.8)", border: "1px solid #1e293b",
 borderRadius: 6, padding: "8px 10px", color: color || "#e2e8f0",
 fontFamily: "'JetBrains Mono', monospace", fontSize: 12,
 outline: "none", cursor: "pointer", appearance: "none",
 backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M3 5l3 3 3-3' stroke='%2364748b' fill='none' stroke-width='1.5'/%3E%3C/svg%3E")`,
 backgroundRepeat: "no-repeat", backgroundPosition: "right 8px center",
 }}>
 {options.map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
 </select>
 </div>
 );
}

function Toggle({ label, value, onChange }: any) {
 return (
 <div onClick={() => onChange(!value)} style={{
 display: "flex", alignItems: "center", gap: 8, cursor: "pointer", userSelect: "none",
 }}>
 <div style={{
 width: 32, height: 18, borderRadius: 10,
 background: value ? "#10b981" : "#1e293b",
 border: `1px solid ${value ? "#10b981" : "#334155"}`,
 position: "relative", transition: "all 0.2s",
 }}>
 <div style={{
 width: 14, height: 14, borderRadius: "50%",
 background: value ? "#fff" : "#475569",
 position: "absolute", top: 1, left: value ? 16 : 1,
 transition: "all 0.2s",
 }} />
 </div>
 <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.5, color: value ? "#e2e8f0" : "#64748b", fontFamily: "'JetBrains Mono', monospace" }}>{label}</span>
 </div>
 );
}

function SliderInput({ label, value, onChange, min, max, step }: any) {
 return (
 <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
 <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
 <label style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", color: "#64748b", fontFamily: "'JetBrains Mono', monospace" }}>{label}</label>
 <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 700, color: value >= 2 ? "#10b981" : value >= 1.5 ? "#f59e0b" : "#ef4444" }}>{value}R</span>
 </div>
 <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(parseFloat(e.target.value))} style={{ width: "100%", accentColor: "#10b981" }} />
 </div>
 );
}

function ScoreRing({ score, grade }: any) {
 const { color, bg } = getGrade(score);
 const circumference = 2 * Math.PI * 54;
 const offset = circumference - (score / 100) * circumference;
 return (
 <div style={{ position: "relative", width: 140, height: 140, display: "
flex", alignItems: "center", justifyContent: "center" }}>
 <svg width="140" height="140" style={{ position: "absolute", transform: "rotate(-90deg)" }}>
 <circle cx="70" cy="70" r="54" fill="none" stroke="#1e293b" strokeWidth="6" />
 <circle cx="70" cy="70" r="54" fill="none" stroke={color} strokeWidth="6"
 strokeDasharray={circumference} strokeDashoffset={offset}
 strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1)" }}
 />
 </svg>
 <div style={{ textAlign: "center", zIndex: 1 }}>
 <div style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: 32, fontWeight: 800, color, lineHeight: 1 }}>{score}</div>
 <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, color: "#64748b", letterSpacing: 1, marginTop: 2 }}>{grade.grade}</div>
 </div>
 </div>
 );
}

function DecisionBar({ grade }: any) {
 const { action, color, bg } = grade;
 return (
 <div style={{
 background: bg, border: `1px solid ${color}33`,
 borderRadius: 8, padding: "12px 16px",
 display: "flex", alignItems: "center", gap: 10,
 }}>
 <div style={{ width: 6, height: 6, borderRadius: "50%", background: color, boxShadow: `0 0 8px ${color}` }} />
 <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 700, color, letterSpacing: 1 }}>{action}</span>
 </div>
 );
}

function HierarchyCheck({ items }: any) {
 return (
 <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
 {items.map((item: any, i: number) => (
 <div key={i} style={{
 display: "flex", alignItems: "center", gap: 8, padding: "4px 0",
 opacity: item.met ? 1 : 0.4,
 }}>
 <div style={{
 width: 16, height: 16, borderRadius: 4,
 background: item.met ? (item.warn ? "rgba(245,158,11,0.15)" : "rgba(16,185,129,0.15)") : "rgba(239,68,68,0.08)",
 border: `1px solid ${item.met ? (item.warn ? "#f59e0b44" : "#10b98144") : "#ef444422"}`,
 display: "flex", alignItems: "center", justifyContent: "center",
 fontSize: 10, color: item.met ? (item.warn ? "#f59e0b" : "#10b981") : "#ef4444",
 }}>
 {item.met ? (item.warn ? "!" : "✓") : "×"}
 </div>
 <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#94a3b8", fontWeight: 500 }}>
 <span style={{ color: "#475569", marginRight: 4 }}>{i + 1}.</span>{item.label}
 </span>
 </div>
 ))}
 </div>
 );
}

function KillSwitch({ losses, onReset }: any) {
 const active = losses >= 2;
 return (
 <div style={{
 background: active ? "rgba(239,68,68,0.08)" : "rgba(15,23,42,0.5)",
 border: `1px solid ${active ? "#ef444444" : "#1e293b"}`,
 borderRadius: 8, padding: "10px 14px",
 display: "flex", alignItems: "center", justifyContent: "space-between",
 }}>
 <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
 <span style={{ fontSize: 14 }}>{active ? "🛑" : "🟢"}</span>
 <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700, color: active ? "#ef4444" : "#10b981", letterSpacing: 0.5 }}>
 KILL SWITCH {active ? "ACTIVE" : "OFF"}
 </span>
 </div>
 <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
 <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#64748b" }}>
 Losses: {losses}/2
 </span>
 {active && (
 <button onClick={onReset} style={{
 background: "rgba(239,68,68,0.15)", border: "1px solid #ef444444",
 borderRadius: 4, padding: "3px 8px", color: "#ef4444",
 fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700,
 cursor: "pointer",
 }}>RESET</button>
 )}
 </div>
 </div>
 );
}

function TradeJournal({ entries }: any) {
 if (!entries.length) return (
 <div style={{ textAlign: "center", padding: 20, color: "#334155", fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>
 No trades logged this session
 </div>
 );
 return (
 <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
 {entries.map((e: any, i: number) => (
 <div key={i} style={{
 display: "flex", alignItems: "center", justifyContent: "space-between",
 padding: "8px 10px", borderRadius: 6,
 background: e.result === "win" ? "rgba(16,185,129,0.05)" : e.result === "loss" ? "rgba(239,68,68,0.05)" : "rgba(100,116,139,0.05)",
 border: `1px solid ${e.result === "win" ? "#10b98122" : e.result === "loss" ? "#ef444422" : "#33415522"}`,
 }}>
 <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
 <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700, color: "#e2e8f0" }}>{e.symbol}</span>
 <span style={{
 fontSize: 9, fontWeight: 700, letterSpacing: 1, padding: "2px 5px", borderRadius: 3,
 background: e.direction === "LONG" ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)",
 color: e.direction === "LONG" ? "#10b981" : "#ef4444",
 }}>{e.direction}</span>
 <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#64748b" }}>{e.grade}</span>
 </div>
 <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
 <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#64748b" }}>{e.rr}R</span>
 <span style={{
 fontSize: 9, fontWeight: 700, padding: "2px 5px", borderRadius: 3,
 background: e.result === "win" ? "rgba(16,185,129,0.2)" : e.result === "loss" ? "rgba(239,68,68,0.2)" : "rgba(100,116,139,0.15)",
 color: e.result === "win" ? "#10b981" : e.result === "loss" ? "#ef4444" : "#94a3b8",
 }}>{e.result?.toUpperCase() || "OPEN"}</span>
 </div>
 </div>
 ))}
 </div>
 );
}

function Panel({ title, icon, children, span }: any) {
 return (
 <div style={{
 background: "rgba(15,23,42,0.6)",
 backdropFilter: "blur(12px)",
 border: "1px solid #1e293b",
 borderRadius: 10,
 padding: 16,
 gridColumn: span ? `span ${span}` : undefined,
 display: "flex", flexDirection: "column", gap: 12,
 position: "relative", overflow: "hidden",
 }}>
 <div style={{
 position: "absolute", top: 0, left: 0, right: 0, height: 1,
 background: "linear-gradient(90deg, transparent, #334155, transparent)",
 }} />
 <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
 <span style={{ fontSize: 12 }}>{icon}</span>
 <span style={{
 fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700,
 letterSpacing: 2, textTransform: "uppercase", color: "#64748b",
 }}>{title}</span>
 </div>
 {children}
 </div>
 );
}

export default function TradingDashboard() {
 const [time, setTime] = useState("");
 const [instrument, setInstrument] = useState("ES");
 const [analysis, setAnalysis] = useState({ ...DEFAULT_ANALYSIS });
 const [journal, setJournal] = useState([] as any[]);
 const [losses, setLosses] = useState(0);
 const [tradeCount, setTradeCount] = useState(0);

 useEffect(() => {
 const tick = () => {
 const now = new Date();
 setTime(now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }));
 };
 tick();
 const i = setInterval(tick, 1000);
 return () => clearInterval(i);
 }, []);

 const update = useCallback((key: string, val: any) => {
 setAnalysis(prev => ({ ...prev, [key]: val }));
 }, []);

 const score = computeScore(analysis);
 const grade = getGrade(score);
 const killActive = losses >= 2;

 const hierarchyItems = [
 { label: "News / Macro Risk", met: analysis.newsImpact !== "high_risk", warn: analysis.newsImpact === "caution" },
 { label: "HTF Bias Defined", met: analysis.htfBias !== "neutral" },
 { label: "Market Condition Clear", met: ["trending", "expansion"].includes(analysis.marketCondition) },
 { label: "No Transition Risk", met: !analysis.transitionRisk },
 { label: "Liquidity Event
", met: analysis.liquidityEvent !== "none" },
 { label: "Structure Confirmation", met: analysis.structureSignal !== "none" },
 { label: "Candle Confirmation", met: analysis.candleConfirmation !== "none" },
 { label: "Indicator Confluence", met: analysis.rsiDivergence || analysis.sma20Alignment || analysis.sma200Alignment },
 { label: "RR ≥ 1.5", met: analysis.rrRatio >= 1.5 },
 { label: "Institutional Flow Aligned", met: analysis.institutionalFlow !== "against" },
 ];

 const logTrade = (result: string) => {
 const entry = {
 symbol: instrument,
 direction: analysis.htfBias === "bullish" ? "LONG" : "SHORT",
 grade: grade.grade,
 rr: analysis.rrRatio,
 result,
 time: new Date().toLocaleTimeString(),
 };
 setJournal(prev => [entry, ...prev]);
 setTradeCount(c => c + 1);
 if (result === "loss") setLosses(l => l + 1);
 };

 return (
 <div style={{
 minHeight: "100vh",
 background: "#0a0e1a",
 color: "#e2e8f0",
 fontFamily: "'Instrument Sans', 'Segoe UI', sans-serif",
 position: "relative",
 overflow: "hidden",
 }}>
 <style>{`
 @import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
 @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
 @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
 * { box-sizing: border-box; scrollbar-width: thin; scrollbar-color: #1e293b transparent; }
 select option { background: #0f172a; color: #e2e8f0; }
 input[type="range"] { height: 4px; }
 .fade-in { animation: fadeIn 0.5s ease-out both; }
 `}</style>

 <Glow color="#6366f1" size={400} top="-100px" left="-100px" opacity={0.04} />
 <Glow color="#10b981" size={300} bottom="-80px" right="-80px" opacity={0.03} />

 {/* Header */}
 <div style={{
 padding: "16px 24px",
 borderBottom: "1px solid #1e293b",
 display: "flex", alignItems: "center", justifyContent: "space-between",
 background: "rgba(10,14,26,0.9)",
 backdropFilter: "blur(12px)",
 position: "sticky", top: 0, zIndex: 10,
 }}>
 <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
 <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
 <div style={{
 width: 28, height: 28, borderRadius: 6,
 background: "linear-gradient(135deg, #10b981, #6366f1)",
 display: "flex", alignItems: "center", justifyContent: "center",
 fontSize: 14, fontWeight: 800, color: "#fff",
 }}>⟐</div>
 <div>
 <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 700, color: "#e2e8f0", letterSpacing: 1 }}>OPENCLAW</div>
 <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: "#475569", letterSpacing: 2 }}>INSTITUTIONAL AGENT</div>
 </div>
 </div>
 <div style={{ width: 1, height: 24, background: "#1e293b" }} />
 <Ticker time={time} />
 </div>
 <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
 <div style={{
 fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#475569",
 padding: "4px 8px", background: "rgba(30,41,59,0.5)", borderRadius: 4,
 }}>
 TRADES: {tradeCount}/3
 </div>
 <select value={instrument} onChange={e => setInstrument(e.target.value)} style={{
 background: "rgba(15,23,42,0.8)", border: "1px solid #1e293b",
 borderRadius: 6, padding: "6px 28px 6px 10px", color: "#e2e8f0",
 fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 700,
 outline: "none", cursor: "pointer", appearance: "none",
 backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M3 5l3 3 3-3' stroke='%2364748b' fill='none' stroke-width='1.5'/%3E%3C/svg%3E")`,
 backgroundRepeat: "no-repeat", backgroundPosition: "right 8px center",
 }}>
 {INSTRUMENTS.map(inst => (
 <option key={inst.symbol} value={inst.symbol}>{inst.symbol} — {inst.name}</option>
 ))}
 </select>
 </div>
 </div>

 {/* Kill switch banner */}
 {killActive && (
 <div style={{
 background: "rgba(239,68,68,0.1)", borderBottom: "1px solid #ef444433",
 padding: "8px 24px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
 }}>
 <span style={{ fontSize: 12 }}>🛑</span>
 <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700, color: "#ef4444", letterSpacing: 1 }}>
 KILL SWITCH ACTIVE — TRADING SUSPENDED — 2 CONSECUTIVE LOSSES
 </span>
 </div>
 )}

 {/* Main Grid */}
 <div style={{
 padding: 20,
 display: "grid",
 gridTemplateColumns: "1fr 1fr 280px",
 gap: 14,
 maxWidth: 1400,
 margin: "0 auto",
 }}>

 {/* Left Column — Analysis Inputs */}
 <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
 <Panel title="Pre-Trade Analysis" icon="📡">
 <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
 <Select label="News Impact" value={analysis.newsImpact} onChange={v => update("newsImpact", v)}
 color={analysis.newsImpact === "high_risk" ? "#ef4444" : analysis.newsImpact === "caution" ? "#f59e0b" : "#10b981"}
 options={[
 { value: "calm", label: "🟢 Calm" },
 { value: "caution", label: "🟡 Caution" },
 { value: "high_risk", label: "🔴 High Risk" },
 { value: "event_driven", label: "⚡ Event-Driven" },
 ]} />
 <Select label="HTF Bias" value={analysis.htfBias} onChange={v => update("htfBias", v)}
 color={analysis.htfBias === "bullish" ? "#10b981" : analysis.htfBias === "bearish" ? "#ef4444" : "#64748b"}
 options={[
 { value: "neutral", label: "— Neutral" },
 { value: "bullish", label: "▲ Bullish" },
 { value: "bearish", label: "▼ Bearish" },
 ]} />
 <Select label="Market Condition" value={analysis.marketCondition} onChange={v => update("marketCondition", v)} options={[
 { value: "trending", label: "📈 Trending" },
 { value: "ranging", label: "↔ Ranging" },
 { value: "expansion", label: "💥 Expansion" },
 { value: "unstable", label: "⚠ Unstable" },
 ]} />
 <Select label="Context Quality" value={analysis.contextQuality} onChange={v => update("contextQuality", v)} options={[
 { value: "high", label: "✦ High Quality" },
 { value: "low", label: "✧ Low Quality" },
 ]} />
 </div>
 <Toggle label="Transition Risk Detected" value={analysis.transitionRisk} onChange={v => update("transitionRisk", v)} />
 </Panel>

 <Panel title="Liquidity & Structure" icon="🔑">
 <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
 <Select label="Liquidity Event" value={analysis.liquidityEvent} onChange={v => update("liquidityEvent", v)} options={[
 { value: "none", label: "None" },
 { value: "pdh_sweep", label: "PDH Sweep" },
 { value: "pdl_sweep", label: "PDL Sweep" },
 { value: "equal_highs", label: "Equal Highs Taken" },
 { value: "equal_lows", label: "Equal Lows Taken" },
 { value: "session_sweep", label: "Session High/Low" },
 { value: "stop_cluster", label: "Stop Cluster Hit" },
 ]} />
 <Select label="Structure Signal" value={analysis.structureSignal} onChange={v => update("structureSignal", v)} options={[
 { value: "none", label: "None" },
 { value: "choch_bull", label: "CHoCH Bullish" },
 { value: "choch_bear", label: "CHoCH Bearish" },
 { value: "bos_bull", label: "BOS Bullish" },
 { value: "bos_bear", label: "BOS Bearish" },
 ]} />
 <Select label="Candle Confirmation" value={analysis.candleConfirmation} onChange={v => update("candleConfirmation", v)} options={[
 { value: "none", label: "None" },
 { value: "engulfing", label: "Engulfing" },
 { value: "pin_bar", label: "Pin Bar / Rejection" },
 { value: "inside_bar", label: "Inside Bar Break" },
 { value: "displacement", label: "Displacement Candle" },
 ]} />
 <Select label="Institutional Flow" value={analysis.institutionalFlow} onChange={v => update("institutionalFlow", v)} options={[
 { value: "none", label: "No Signal" },
 { value: "aligned", label: "✓ Flow Aligned" },
 { value: "against", label: "✗ Flow Against" },
 ]} />
 </div>
 </Panel>

 <Panel title="Indicators" icon="📊">
 <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
 <Toggle label="RSI Divergence" value={analysis.rsiDivergence} onChange={v => update("rsiDivergence", v)} />
 <Toggle label="SMA 20 Aligned" value={analysis.sma20Alignment} onChange={v => update("sma20Alignment", v)} />
 <Toggle label="SMA 200 Aligned" value={analysis.sma200Alignment} onChange={v => update("sma200Alignment", v)} />
 </div>
 <Select label="Bollinger Context" value={analysis.bollingerContext} onChange={v => update("bollingerContext", v)} options={[
 { value: "neutral", label: "Neutral" },
 { value: "squeeze", label: "Squeeze" },
 { value: "expansion", label: "Expansion" },
 { value: "walking_band", label: "Walking Band" },
 ]} />
 </Panel>
 </div>

 {/* Center Column — Score & Decision */}
 <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
 <Panel title="Trade Score" icon="⟐">
 <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, padding: "8px 0" }}>
 <ScoreRing score={score} grade={grade} />
 <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
 <DecisionBar grade={grade} />
 <SliderInput label="Risk-Reward" value={analysis.rrRatio} onChange={v => update("rrRatio", v)} min={0.5} max={5} step={0.1} />
 </div>
 </div>
 </Panel>

 <Panel title="Decision Hierarchy" icon="📋">
 <HierarchyCheck items={hierarchyItems} />
 </Panel>

 <Panel title="Execution" icon="⚡">
 <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
 <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#475569", letterSpacing: 1 }}>
 {analysis.marketCondition === "trending" ? "MODE: PULLBACK → BOS → CONFIRM → ENTER" :
 analysis.structureSignal?.includes("choch") ? "MODE: SWEEP → CHoCH → CONFIRM → ENTER" :
 analysis.marketCondition === "ranging" ? "MODE: BOUNDARY SWEEP → REJECT → SHIFT → ENTER" :
 "MODE: AWAITING CONDITIONS"}
 </div>
 <div style={{ display: "flex", gap: 6 }}>
 <button onClick={() => logTrade("win")} disabled={killActive || tradeCount >= 3} style={{
 flex: 1, padding: "10px", borderRadius: 6,
 background: killActive || tradeCount >= 3 ? "#1e293b" : "rgba(16,185,129,0.12)",
 border: `1px solid ${killActive || tradeCount >= 3 ? "#334155" : "#10b98144"}`,
 color: killActive || tradeCount >= 3 ? "#475569" : "#10b981",
 fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700,
 cursor: killActive || tradeCount >= 3 ? "not-allowed" : "pointer", letterSpacing: 1,
 }}>LOG WIN</button>
 <button onClick={() => logTrade("loss")} disabled={killActive || tradeCount >= 3} style={{
 flex: 1, padding: "10px", borderRadius: 6,
 background: killActive || tradeCount >= 3 ? "#1e293b" : "rgba(239,68,68,0.12)",
 border: `1px solid ${killActive || tradeCount >= 3 ? "#334155" : "#ef444444"}`,
 color: killActive || tradeCount >= 3 ? "#475569" : "#ef4444",
 fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700,
 cursor: killActive || tradeCount >= 3 ? "not-allowed" : "pointer", letterSpacing: 1,
 }}>LOG LOSS</button>
 </div>
 </div>
 </Panel>
 </div>

 {/* Right Column — Status & Journal */}
 <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
 <Panel title="Session Flow" icon="🕐">
 <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
 {Object.entries(SESSIONS).map(([key, s]: any) => {
 const active = getCurrentSession() === key;
 return (
 <div key={key} style={{
 display: "flex", alignItems: "center", gap: 8, padding: "6px 8px",
 borderRadius: 6, background: active ? `${s.color}11` : "transparent",
 border: active ? `1px solid ${s.color}33` : "1px solid transparent",
 }}>
 <div style={{
 width: 6, height: 6, borderRadius: "50%",
 background: active ? s.color : "#334155",
 boxShadow: active ? `0 0 6px ${s.color}` : "none",
 }} />
 <span style={{
 fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 600,
 color: active ? s.color : "#475569",
 }}>{s.label}</span>
 <span style={{
 fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: "#334155", marginLeft: "auto",
 }}>
 {key === "asia" ? "Range" : key === "london" ? "Sweep" : key === "ny" ? "Expand" : "Avoid"}
 </span>
 </div>
 );
 })}
 </div>
 </Panel>

 <Panel title="Kill Switch" icon="🛡️">
 <KillSwitch losses={losses} onReset={() => { setLosses(0); setTradeCount(0); }} />
 </Panel>

 <Panel title="Session Journal" icon="📓">
 <TradeJournal entries={journal} />
 </Panel>

 <Panel title="No-Trade Flags" icon="🚫">
 <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
 {[
 { flag: "Tight range / no movement", active: analysis.marketCondition === "ranging" && analysis.bollingerContext === "squeeze" },
 { flag: "No liquidity event", active: analysis.liqu
idityEvent === "none" },
 { flag: "No structure confirmation", active: analysis.structureSignal === "none" },
 { flag: "Conflicting signals", active: analysis.transitionRisk },
 { flag: "High-impact news risk", active: analysis.newsImpact === "high_risk" },
 { flag: "Poor RR (< 1.5)", active: analysis.rrRatio < 1.5 },
 { flag: "Kill switch active", active: killActive },
 { flag: "Session limit reached", active: tradeCount >= 3 },
 ].filter(f => f.active).map((f, i) => (
 <div key={i} style={{
 display: "flex", alignItems: "center", gap: 6, padding: "4px 6px",
 borderRadius: 4, background: "rgba(239,68,68,0.06)",
 }}>
 <span style={{ fontSize: 8, color: "#ef4444" }}>●</span>
 <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#ef4444", fontWeight: 500 }}>{f.flag}</span>
 </div>
 ))}
 {[
 analysis.liquidityEvent !== "none",
 analysis.structureSignal !== "none",
 !analysis.transitionRisk,
 analysis.newsImpact !== "high_risk",
 analysis.rrRatio >= 1.5,
 !killActive,
 tradeCount < 3,
 ].every(Boolean) && (
 <div style={{
 padding: "6px 8px", borderRadius: 4, background: "rgba(16,185,129,0.06)",
 fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#10b981", fontWeight: 500, textAlign: "center",
 }}>
 No active flags — conditions clear
 </div>
 )}
 </div>
 </Panel>
 </div>

 </div>
 </div>
 );
}
