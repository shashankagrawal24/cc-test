import { useState, useCallback } from "react";

const CATS = [
  { id: "Dining", icon: "🍽️" }, { id: "Travel", icon: "✈️" },
  { id: "Shopping", icon: "🛍️" }, { id: "Fuel", icon: "⛽" },
  { id: "Groceries", icon: "🥬" }, { id: "Utilities", icon: "💡" },
  { id: "Rent", icon: "🏠" }, { id: "Insurance", icon: "🛡️" },
  { id: "Education", icon: "📚" }, { id: "International", icon: "🌍" },
  { id: "UPI", icon: "📱" },
];

const fmt = (n) => {
  if (!n) return "";
  const s = String(Math.floor(Number(n)));
  if (s.length <= 3) return s;
  return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + s.slice(-3);
};
const parse = (s) => { const c = s.replace(/[^0-9]/g, ""); return c ? parseInt(c, 10) : ""; };

const st = {
  page: { minHeight: "100vh", background: "#0a0a0f", color: "#e8e6e1", fontFamily: "system-ui, sans-serif", padding: "24px 16px" },
  wrap: { maxWidth: 600, margin: "0 auto" },
  badge: { display: "inline-block", padding: "4px 12px", borderRadius: 20, background: "rgba(0,210,150,0.1)", border: "1px solid rgba(0,210,150,0.25)", fontSize: 11, fontWeight: 600, color: "#00d296", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 12 },
  h1: { fontSize: 24, fontWeight: 700, margin: "0 0 6px", color: "#fff" },
  sub: { color: "#666", fontSize: 14, margin: "0 0 28px" },
  label: { fontSize: 11, fontWeight: 600, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8, display: "block" },
  section: { marginBottom: 22 },
  row: { display: "flex", gap: 8, flexWrap: "wrap" },
  inputWrap: { display: "flex", alignItems: "center", background: "#14141e", border: "1px solid #2a2a3a", borderRadius: 8, padding: "0 10px", flex: 1, maxWidth: 200 },
  input: { background: "transparent", border: "none", outline: "none", color: "#e8e6e1", fontSize: 14, padding: "9px 0", width: "100%", fontFamily: "inherit" },
};

export default function App() {
  const [fee, setFee] = useState("any");
  const [cb, setCb] = useState(false);
  const [fx, setFx] = useState(false);
  const [lounge, setLounge] = useState("any");
  const [cats, setCats] = useState([]);
  const [spends, setSpends] = useState({});
  const [income, setIncome] = useState("");
  const [skipInc, setSkipInc] = useState(false);
  const [score, setScore] = useState("");
  const [skipSc, setSkipSc] = useState(false);
  const [done, setDone] = useState(false);

  const togCat = useCallback((id) => {
    setCats(p => {
      if (p.includes(id)) {
        setSpends(s => { const n = {...s}; delete n[id]; return n; });
        return p.filter(c => c !== id);
      }
      return p.length >= 3 ? p : [...p, id];
    });
  }, []);

  const ok = cats.some(c => spends[c] > 0) && !done;

  const submit = () => {
    if (!ok) return;
    const payload = {
      filters: {
        fee_structure: fee,
        cashback_only: cb,
        zero_forex: fx,
        lounge_access: lounge,
        annual_income: skipInc ? "skip" : (income ? Number(income) : "skip"),
        credit_score: skipSc ? "skip" : (score ? Number(score) : "skip"),
      },
      spends: {}
    };
    cats.forEach(c => { if (spends[c] > 0) payload.spends[c] = Number(spends[c]); });
    setDone(true);
    window.sendPrompt("CC_RECOMMEND: " + JSON.stringify(payload));
  };

  const chip = (active, disabled, onClick, children) => (
    <div onClick={disabled ? undefined : onClick} style={{
      padding: "7px 14px", borderRadius: 18, display: "inline-block", userSelect: "none",
      border: "1px solid " + (active ? "#00d296" : disabled ? "#1a1a28" : "#2a2a3a"),
      background: active ? "rgba(0,210,150,0.12)" : "transparent",
      color: active ? "#00d296" : disabled ? "#3a3a4a" : "#999",
      fontSize: 13, fontWeight: 500, cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.5 : 1,
    }}>{children}</div>
  );

  const toggle = (active, onTog, label) => (
    <div onClick={onTog} style={{
      display: "flex", alignItems: "center", gap: 10, padding: "9px 14px",
      borderRadius: 10, border: "1px solid " + (active ? "#00d296" : "#2a2a3a"),
      background: active ? "rgba(0,210,150,0.08)" : "transparent", cursor: "pointer", userSelect: "none",
    }}>
      <div style={{ width: 34, height: 18, borderRadius: 9, background: active ? "#00d296" : "#2a2a3a", position: "relative" }}>
        <div style={{ width: 14, height: 14, borderRadius: "50%", background: active ? "#0a0a0f" : "#666", position: "absolute", top: 2, left: active ? 18 : 2, transition: "left 0.2s" }} />
      </div>
      <span style={{ fontSize: 13, color: active ? "#00d296" : "#999", fontWeight: 500 }}>{label}</span>
    </div>
  );

  return (
    <div style={st.page}>
      <div style={st.wrap}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={st.badge}>70 Cards Analyzed</div>
          <h1 style={st.h1}>Credit Card Finder</h1>
          <p style={st.sub}>Tell us your spending — we'll find the best rewards match.</p>
        </div>

        <div style={st.section}>
          <span style={st.label}>Fee Structure</span>
          <div style={st.row}>
            {[["any","Any"],["lifetime_free","Lifetime Free"],["paid","Paid"]].map(([v,l]) =>
              chip(fee===v, false, ()=>setFee(v), l)
            )}
          </div>
        </div>

        <div style={st.section}>
          <span style={st.label}>Preferences</span>
          <div style={st.row}>
            {toggle(cb, ()=>setCb(!cb), "Cashback Only")}
            {toggle(fx, ()=>setFx(!fx), "Zero Forex")}
          </div>
        </div>

        <div style={st.section}>
          <span style={st.label}>Lounge Access</span>
          <div style={st.row}>
            {chip(lounge==="any", false, ()=>setLounge("any"), "Don't need")}
            {chip(lounge==="must_have", false, ()=>setLounge("must_have"), "Must have")}
          </div>
        </div>

        <div style={st.section}>
          <span style={st.label}>{"Top Spend Categories (up to 3)" + (cats.length ? " — " + cats.length + "/3" : "")}</span>
          <div style={st.row}>
            {CATS.map(c => {
              const sel = cats.includes(c.id);
              const dis = !sel && cats.length >= 3;
              return chip(sel, dis, ()=>togCat(c.id), c.icon + " " + c.id);
            })}
          </div>
          {cats.length > 0 && <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
            {cats.map(id => {
              const c = CATS.find(x=>x.id===id);
              return (
                <div key={id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 13, color: "#999", minWidth: 95 }}>{c.icon} {c.id}</span>
                  <div style={st.inputWrap}>
                    <span style={{ color: "#666", fontSize: 13, marginRight: 3 }}>₹</span>
                    <input type="text" inputMode="numeric" placeholder="0"
                      value={spends[id] ? fmt(spends[id]) : ""}
                      onChange={e => setSpends(s => ({...s, [id]: parse(e.target.value)}))}
                      style={st.input} />
                    <span style={{ color: "#444", fontSize: 11 }}>/mo</span>
                  </div>
                </div>
              );
            })}
          </div>}
        </div>

        <div style={st.section}>
          <span style={st.label}>Annual Income</span>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{...st.inputWrap, opacity: skipInc ? 0.35 : 1, maxWidth: 240}}>
              <span style={{ color: "#666", fontSize: 13, marginRight: 3 }}>₹</span>
              <input type="text" inputMode="numeric" placeholder="e.g. 12,00,000" disabled={skipInc}
                value={income ? fmt(income) : ""} onChange={e => setIncome(parse(e.target.value))} style={st.input} />
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer", fontSize: 13, color: "#666" }}>
              <input type="checkbox" checked={skipInc} onChange={()=>setSkipInc(!skipInc)} /> Skip
            </label>
          </div>
        </div>

        <div style={st.section}>
          <span style={st.label}>Credit Score (300–900)</span>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{...st.inputWrap, opacity: skipSc ? 0.35 : 1, maxWidth: 160}}>
              <input type="text" inputMode="numeric" placeholder="e.g. 750" disabled={skipSc}
                value={score} onChange={e => { const v = e.target.value.replace(/[^0-9]/g,""); setScore(v); }} style={st.input} />
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer", fontSize: 13, color: "#666" }}>
              <input type="checkbox" checked={skipSc} onChange={()=>setSkipSc(!skipSc)} /> Skip
            </label>
          </div>
        </div>

        <div onClick={submit} style={{
          width: "100%", padding: 15, borderRadius: 10, boxSizing: "border-box",
          background: ok ? "#00d296" : "#1a1a28",
          color: ok ? "#0a0a0f" : "#444",
          fontSize: 15, fontWeight: 700, textAlign: "center",
          cursor: ok ? "pointer" : "not-allowed", userSelect: "none", marginTop: 6,
          boxShadow: ok ? "0 4px 20px rgba(0,210,150,0.3)" : "none",
        }}>
          {done ? "⏳ Analyzing..." : "Find My Best Card →"}
        </div>

        {!cats.some(c => spends[c] > 0) && (
          <p style={{ textAlign: "center", color: "#ff4d6a", fontSize: 12, marginTop: 8 }}>
            Select at least 1 category and enter a spend amount.
          </p>
        )}
      </div>
    </div>
  );
}
