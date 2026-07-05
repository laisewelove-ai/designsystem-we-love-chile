/* WLC UI Kit — shared React helpers (icons, elements, sizing).
   Requires window.WLC from ../../wlc-icons.js loaded first. */

// Single-color brand icon. `color` recolors it; `size` in px.
function WLCIcon({ name, color = "var(--wlc-space-cadet)", size = 24, style = {} }) {
  return (
    <span
      aria-hidden="true"
      style={{ display: "inline-flex", width: size, height: size, color, lineHeight: 0, ...style }}
      dangerouslySetInnerHTML={{ __html: (window.WLC ? WLC.icon(name) : "") }}
    />
  );
}

// Multi-color decorative element. Wrap in .wlc-art (palette from colors_and_type.css).
function WLCArt({ name, width = 120, height, onDark = false, style = {} }) {
  return (
    <span
      className={"wlc-art" + (onDark ? " on-dark" : "")}
      aria-hidden="true"
      style={{ width, height: height || "auto", display: "inline-block", ...style }}
      dangerouslySetInnerHTML={{ __html: (window.WLC ? WLC.element(name) : "") }}
    />
  );
}

// Tiny eyebrow label — the only uppercase role.
function Eyebrow({ children, color = "var(--accent)", style = {} }) {
  return (
    <span style={{
      fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: 11,
      letterSpacing: "0.16em", textTransform: "uppercase", color, ...style
    }}>{children}</span>
  );
}

Object.assign(window, { WLCIcon, WLCArt, Eyebrow });
