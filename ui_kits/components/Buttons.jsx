/* WLC UI Kit — Buttons */
function WLCButton({ variant = "primary", size = "md", icon, children, onClick }) {
  const base = {
    fontFamily: "var(--font-sans)", fontWeight: 600, border: "none", cursor: "pointer",
    borderRadius: 999, display: "inline-flex", alignItems: "center", gap: 9,
    transition: "transform .16s ease, box-shadow .16s ease, background .16s ease",
    fontSize: size === "sm" ? 13 : size === "lg" ? 18 : 15,
    padding: size === "sm" ? "9px 18px" : size === "lg" ? "16px 30px" : "13px 24px",
  };
  const variants = {
    primary:   { background: "var(--wlc-imperial-red)", color: "#fff", boxShadow: "var(--shadow-pop)" },
    secondary: { background: "transparent", color: "var(--wlc-space-cadet)", border: "1.5px solid var(--wlc-space-cadet)" },
    yellow:    { background: "var(--wlc-chinese-yellow)", color: "var(--wlc-space-cadet)" },
    blue:      { background: "var(--wlc-green-blue)", color: "#fff", boxShadow: "var(--shadow-md)" },
    ghost:     { background: "transparent", color: "var(--wlc-green-blue)", padding: "9px 10px" },
  };
  const [hover, setHover] = React.useState(false);
  const [press, setPress] = React.useState(false);
  const lift = variant === "secondary" || variant === "ghost" ? {} :
    { transform: press ? "scale(0.97)" : hover ? "translateY(-2px)" : "none" };
  const iconColor = (variant === "primary" || variant === "blue") ? "#fff"
    : variant === "yellow" ? "var(--wlc-space-cadet)" : "var(--wlc-green-blue)";
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => { setHover(false); setPress(false); }}
      onMouseDown={() => setPress(true)} onMouseUp={() => setPress(false)}
      style={{ ...base, ...variants[variant], ...lift }}
    >
      {icon && <WLCIcon name={icon} size={size === "sm" ? 15 : 18} color={iconColor} />}
      {children}
    </button>
  );
}
Object.assign(window, { WLCButton });
