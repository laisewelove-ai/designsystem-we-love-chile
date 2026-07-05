/* WLC UI Kit — Tour card (the signature product card) */
function WLCTourCard({ eyebrow, title, meta, price, priceNote, icon = "silhueta-andes",
                       headerColor = "var(--wlc-green-blue)", badge, onReserve }) {
  const [hover, setHover] = React.useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        background: "var(--surface)", borderRadius: 20, overflow: "hidden",
        boxShadow: hover ? "var(--shadow-lg)" : "var(--shadow-md)",
        transform: hover ? "translateY(-4px)" : "none",
        transition: "transform .2s ease, box-shadow .2s ease",
        width: 280, display: "flex", flexDirection: "column",
      }}
    >
      <div style={{ height: 116, background: headerColor, display: "flex",
        alignItems: "center", justifyContent: "center", position: "relative" }}>
        <WLCIcon name={icon} size={62} color="#fff" />
        {badge && <span style={{ position: "absolute", top: 12, right: 12,
          background: "var(--wlc-chinese-yellow)", color: "var(--wlc-space-cadet)",
          fontSize: 11, fontWeight: 700, padding: "5px 11px", borderRadius: 999 }}>{badge}</span>}
      </div>
      <div style={{ padding: "16px 18px 18px", display: "flex", flexDirection: "column", gap: 4 }}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <div style={{ fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: 21,
          color: "var(--fg1)", lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontSize: 13, color: "var(--fg2)", marginTop: 2 }}>{meta}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontFamily: "var(--font-numeral)", fontSize: 28, color: "var(--wlc-green-blue)" }}>{price}</span>
          {priceNote && <span style={{ fontSize: 12, color: "var(--fg3)" }}>{priceNote}</span>}
        </div>
        <div style={{ marginTop: 14 }}>
          <WLCButton variant="primary" size="sm" onClick={onReserve}>Reservar</WLCButton>
        </div>
      </div>
    </div>
  );
}
Object.assign(window, { WLCTourCard });
