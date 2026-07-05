/* WLC UI Kit — Chips & Tags */
function WLCChip({ tone = "outline", icon, children }) {
  const tones = {
    yellow:  { background: "var(--wlc-chinese-yellow)", color: "var(--wlc-space-cadet)" },
    powder:  { background: "var(--wlc-powder-blue)", color: "var(--wlc-space-cadet)" },
    red:     { background: "var(--wlc-imperial-red)", color: "#fff" },
    skob:    { background: "var(--wlc-skobeloff)", color: "#fff" },
    midnight:{ background: "var(--wlc-midnight)", color: "#fff" },
    blue:    { background: "var(--wlc-green-blue)", color: "#fff" },
    outline: { background: "transparent", color: "var(--fg1)", border: "1.5px solid var(--border)" },
  };
  const iconColor = (tone === "yellow" || tone === "powder" || tone === "outline")
    ? "var(--wlc-space-cadet)" : "#fff";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 7, borderRadius: 999,
      padding: "8px 15px", fontSize: 13, fontWeight: 600, fontFamily: "var(--font-sans)",
      ...tones[tone]
    }}>
      {icon && <WLCIcon name={icon} size={14} color={iconColor} />}
      {children}
    </span>
  );
}
Object.assign(window, { WLCChip });
