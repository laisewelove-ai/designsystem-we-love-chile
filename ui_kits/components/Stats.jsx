/* WLC UI Kit — Big stat block & seal/badge */
function WLCStat({ value, label, color = "var(--wlc-chinese-yellow)", icon }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {icon && <WLCIcon name={icon} size={30} color={color} />}
        <span style={{ fontFamily: "var(--font-numeral)", fontSize: 56, lineHeight: 0.9, color }}>{value}</span>
      </div>
      <span style={{ fontFamily: "var(--font-sans)", fontWeight: 500, fontSize: 14,
        color: "var(--fg2)", maxWidth: 200 }}>{label}</span>
    </div>
  );
}

function WLCSeal({ title, sub, icon = "silhueta-andes",
                  bg = "var(--wlc-chinese-yellow)", fg = "var(--wlc-space-cadet)", size = 130 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: bg, color: fg,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      textAlign: "center", boxShadow: "var(--shadow-md)", padding: 10 }}>
      <WLCIcon name={icon} size={32} color={fg} style={{ marginBottom: 6 }} />
      <span style={{ fontFamily: "var(--font-stamp)", fontSize: 18, lineHeight: 0.95 }}>{title}</span>
      {sub && <span style={{ fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase",
        fontWeight: 700, marginTop: 5, opacity: 0.85 }}>{sub}</span>}
    </div>
  );
}
Object.assign(window, { WLCStat, WLCSeal });
