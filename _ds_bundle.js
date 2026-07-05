/* @ds-bundle: {"format":3,"namespace":"COMPONENTESCADERNOSECRETOWLC_0885a6","components":[],"sourceHashes":{"image-slot.js":"cf5f1791dd04","slides/deck-stage.js":"0de1efd241e5","ui_kits/components/Buttons.jsx":"97b9b29b33ae","ui_kits/components/Cards.jsx":"434904b8cf9e","ui_kits/components/Chips.jsx":"8952476c559a","ui_kits/components/Foundations.jsx":"36393e5a1d5f","ui_kits/components/Stats.jsx":"3b88d1cb3ed7","wlc-icons.js":"a81a06c1a409"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.COMPONENTESCADERNOSECRETOWLC_0885a6 = window.COMPONENTESCADERNOSECRETOWLC_0885a6 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// image-slot.js
try { (() => {
/* BEGIN USAGE */
/**
 * <image-slot> — user-fillable image placeholder.
 *
 * Drop this into a deck, mockup, or page wherever you want the user to
 * supply an image. You control the slot's shape and size; the user fills it
 * by dragging an image file onto it (or clicking to browse). The dropped
 * image persists across reloads via a .image-slots.state.json sidecar —
 * same read-via-fetch / write-via-window.omelette pattern as
 * design_canvas.jsx, so the filled slot shows on share links, downloaded
 * zips, and PPTX export. Outside the omelette runtime the slot is read-only.
 *
 * The host bridge only allows sidecar writes at the project root, so the
 * HTML that uses this component is assumed to live at the project root too
 * (same constraint as design_canvas.jsx).
 *
 * Attributes:
 *   id           Persistence key. REQUIRED for the drop to survive reload —
 *                every slot on the page needs a distinct id.
 *   shape        'rect' | 'rounded' | 'circle' | 'pill'   (default 'rounded')
 *                'circle' applies 50% border-radius; on a non-square slot
 *                that's an ellipse — set equal width and height for a true
 *                circle.
 *   radius       Corner radius in px for 'rounded'.       (default 12)
 *   mask         Any CSS clip-path value. Overrides `shape` — use this for
 *                hexagons, blobs, arbitrary polygons.
 *   fit          object-fit: cover | contain | fill.       (default 'cover')
 *                With cover (the default) double-clicking the filled slot
 *                enters a reframe mode: the whole image spills past the mask
 *                (translucent outside, opaque inside), drag to reposition,
 *                corner-drag to scale. The crop persists alongside the image
 *                in the sidecar. contain/fill stay static.
 *   position     object-position for fit=contain|fill.     (default '50% 50%')
 *   placeholder  Empty-state caption.                      (default 'Drop an image')
 *   src          Optional initial/fallback image URL. A user drop overrides
 *                it; clearing the drop reveals src again.
 *
 * Size and layout come from ordinary CSS on the element — width/height
 * inline or from a parent grid — so it composes with any layout.
 *
 * Usage:
 *   <image-slot id="hero"   style="width:800px;height:450px" shape="rounded" radius="20"
 *               placeholder="Drop a hero image"></image-slot>
 *   <image-slot id="avatar" style="width:120px;height:120px" shape="circle"></image-slot>
 *   <image-slot id="kite"   style="width:300px;height:300px"
 *               mask="polygon(50% 0, 100% 50%, 50% 100%, 0 50%)"></image-slot>
 */
/* END USAGE */

(() => {
  const STATE_FILE = '.image-slots.state.json';
  // 2× a ~600px slot in a 1920-wide deck — retina-sharp without making the
  // sidecar enormous. A 1200px WebP at q=0.85 is ~150-300KB.
  const MAX_DIM = 1200;
  // Raster formats only. SVG is excluded (can carry script; createImageBitmap
  // on SVG blobs is inconsistent). GIF is excluded because the canvas
  // re-encode keeps only the first frame, so an animated GIF would silently
  // go still — better to reject than surprise.
  const ACCEPT = ['image/png', 'image/jpeg', 'image/webp', 'image/avif'];

  // ── Shared sidecar store ────────────────────────────────────────────────
  // One fetch + immediate write-on-change for every <image-slot> on the
  // page. Reads via fetch() so viewing works anywhere the HTML and sidecar
  // are served together; writes go through window.omelette.writeFile, which
  // the host allowlists to *.state.json basenames only.
  const subs = new Set();
  let slots = {};
  // ids explicitly cleared before the sidecar fetch resolved — otherwise
  // the merge below can't tell "never set" from "just deleted" and would
  // resurrect the sidecar's stale value.
  const tombstones = new Set();
  let loaded = false;
  let loadP = null;
  function load() {
    if (loadP) return loadP;
    loadP = fetch(STATE_FILE).then(r => r.ok ? r.json() : null).then(j => {
      // Merge: sidecar loses to any in-memory change that raced ahead of
      // the fetch (drop or clear) so neither is clobbered by hydration.
      if (j && typeof j === 'object') {
        const merged = Object.assign({}, j, slots);
        // A framing-only write that raced ahead of hydration must not
        // drop a user image that's only on disk — inherit u from the
        // sidecar for any in-memory entry that lacks one.
        for (const k in slots) {
          if (merged[k] && !merged[k].u && j[k]) {
            merged[k].u = typeof j[k] === 'string' ? j[k] : j[k].u;
          }
        }
        for (const id of tombstones) delete merged[id];
        slots = merged;
      }
      tombstones.clear();
    }).catch(() => {}).then(() => {
      loaded = true;
      subs.forEach(fn => fn());
    });
    return loadP;
  }

  // Serialize writes so two near-simultaneous drops on different slots
  // can't reorder at the backend and leave the sidecar with only the
  // first. A save requested mid-flight just marks dirty and re-fires on
  // completion with the then-current slots.
  let saving = false;
  let saveDirty = false;
  function save() {
    if (saving) {
      saveDirty = true;
      return;
    }
    const w = window.omelette && window.omelette.writeFile;
    if (!w) return;
    saving = true;
    Promise.resolve(w(STATE_FILE, JSON.stringify(slots))).catch(() => {}).then(() => {
      saving = false;
      if (saveDirty) {
        saveDirty = false;
        save();
      }
    });
  }
  const S_MAX = 5;
  const clampS = s => Math.max(1, Math.min(S_MAX, s));

  // Normalize a stored slot value. Pre-reframe sidecars stored a bare
  // data-URL string; newer ones store {u, s, x, y}. Either shape is valid.
  function getSlot(id) {
    const v = slots[id];
    if (!v) return null;
    return typeof v === 'string' ? {
      u: v,
      s: 1,
      x: 0,
      y: 0
    } : v;
  }
  function setSlot(id, val) {
    if (!id) return;
    if (val) {
      slots[id] = val;
      tombstones.delete(id);
    } else {
      delete slots[id];
      if (!loaded) tombstones.add(id);
    }
    subs.forEach(fn => fn());
    // A drop is rare + high-value — write immediately so nav-away can't lose
    // it. Gate on the initial read so we don't overwrite a sidecar we haven't
    // merged yet; the merge in load() keeps this change once the read lands.
    if (loaded) save();else load().then(save);
  }

  // ── Image downscale ─────────────────────────────────────────────────────
  // Encode through a canvas so the sidecar carries resized bytes, not the
  // raw upload. Longest side is capped at 2× the slot's rendered width
  // (retina) and at MAX_DIM. WebP keeps alpha and is ~10× smaller than PNG
  // for photos, so there's no need for per-image format picking.
  async function toDataUrl(file, targetW) {
    const bitmap = await createImageBitmap(file);
    try {
      const cap = Math.min(MAX_DIM, Math.max(1, Math.round(targetW * 2)) || MAX_DIM);
      const scale = Math.min(1, cap / Math.max(bitmap.width, bitmap.height));
      const w = Math.max(1, Math.round(bitmap.width * scale));
      const h = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h);
      return canvas.toDataURL('image/webp', 0.85);
    } finally {
      bitmap.close && bitmap.close();
    }
  }

  // ── Custom element ──────────────────────────────────────────────────────
  const stylesheet = ':host{display:inline-block;position:relative;vertical-align:top;' + '  font:13px/1.3 system-ui,-apple-system,sans-serif;color:rgba(0,0,0,.55);width:240px;height:160px}' + '.frame{position:absolute;inset:0;overflow:hidden;background:rgba(0,0,0,.04)}' +
  // .frame img (clipped) and .spill (unclipped ghost + handles) share the
  // same left/top/width/height in frame-%, computed by _applyView(), so the
  // inside-mask crop and the outside-mask spill stay pixel-aligned.
  '.frame img{position:absolute;max-width:none;transform:translate(-50%,-50%);' + '  -webkit-user-drag:none;user-select:none;touch-action:none}' +
  // Reframe mode (double-click): the full image spills past the mask. The
  // spill layer is sized to the IMAGE bounds so its corners are where the
  // resize handles belong. The ghost <img> inside is translucent; the real
  // clipped <img> underneath shows the opaque in-mask crop.
  '.spill{position:absolute;transform:translate(-50%,-50%);display:none;z-index:1;' + '  cursor:grab;touch-action:none}' + ':host([data-panning]) .spill{cursor:grabbing}' + '.spill .ghost{position:absolute;inset:0;width:100%;height:100%;opacity:.35;' + '  pointer-events:none;-webkit-user-drag:none;user-select:none;' + '  box-shadow:0 0 0 1px rgba(0,0,0,.2),0 12px 32px rgba(0,0,0,.2)}' + '.spill .handle{position:absolute;width:12px;height:12px;border-radius:50%;' + '  background:#fff;box-shadow:0 0 0 1.5px #c96442,0 1px 3px rgba(0,0,0,.3);' + '  transform:translate(-50%,-50%)}' + '.spill .handle[data-c=nw]{left:0;top:0;cursor:nwse-resize}' + '.spill .handle[data-c=ne]{left:100%;top:0;cursor:nesw-resize}' + '.spill .handle[data-c=sw]{left:0;top:100%;cursor:nesw-resize}' + '.spill .handle[data-c=se]{left:100%;top:100%;cursor:nwse-resize}' + ':host([data-reframe]){z-index:10}' + ':host([data-reframe]) .spill{display:block}' + ':host([data-reframe]) .frame{box-shadow:0 0 0 2px #c96442}' + '.empty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;' + '  justify-content:center;gap:6px;text-align:center;padding:12px;box-sizing:border-box;' + '  cursor:pointer;user-select:none}' + '.empty svg{opacity:.45}' + '.empty .cap{max-width:90%;font-weight:500;letter-spacing:.01em}' + '.empty .sub{font-size:11px}' + '.empty .sub u{text-underline-offset:2px;text-decoration-color:rgba(0,0,0,.25)}' + '.empty:hover .sub u{color:rgba(0,0,0,.75);text-decoration-color:currentColor}' + ':host([data-over]) .frame{outline:2px solid #c96442;outline-offset:-2px;' + '  background:rgba(201,100,66,.10)}' + '.ring{position:absolute;inset:0;pointer-events:none;border:1.5px dashed rgba(0,0,0,.25);' + '  transition:border-color .12s}' + ':host([data-over]) .ring{border-color:#c96442}' + ':host([data-filled]) .ring{display:none}' +
  // Controls sit BELOW the mask (top:100%), absolutely positioned so the
  // author-declared slot height is unaffected. The gap is padding, not a
  // top offset, so the hover target stays contiguous with the frame.
  '.ctl{position:absolute;top:100%;left:50%;transform:translateX(-50%);padding-top:8px;' + '  display:flex;gap:6px;opacity:0;pointer-events:none;transition:opacity .12s;z-index:2;' + '  white-space:nowrap}' + ':host([data-filled][data-editable]:hover) .ctl,:host([data-reframe]) .ctl' + '  {opacity:1;pointer-events:auto}' + '.ctl button{appearance:none;border:0;border-radius:6px;padding:5px 10px;cursor:pointer;' + '  background:rgba(0,0,0,.65);color:#fff;font:11px/1 system-ui,-apple-system,sans-serif;' + '  backdrop-filter:blur(6px)}' + '.ctl button:hover{background:rgba(0,0,0,.8)}' + '.err{position:absolute;left:8px;bottom:8px;right:8px;color:#b3261e;font-size:11px;' + '  background:rgba(255,255,255,.85);padding:4px 6px;border-radius:5px;pointer-events:none}';
  const icon = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' + 'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>' + '<path d="m21 15-5-5L5 21"/></svg>';
  class ImageSlot extends HTMLElement {
    static get observedAttributes() {
      return ['shape', 'radius', 'mask', 'fit', 'position', 'placeholder', 'src', 'id'];
    }
    constructor() {
      super();
      const root = this.attachShadow({
        mode: 'open'
      });
      // .spill and .ctl sit OUTSIDE .frame so overflow:hidden + border-radius
      // on the frame (circle, pill, rounded) can't clip them.
      root.innerHTML = '<style>' + stylesheet + '</style>' + '<div class="frame" part="frame">' + '  <img part="image" alt="" draggable="false" style="display:none">' + '  <div class="empty" part="empty">' + icon + '    <div class="cap"></div>' + '    <div class="sub">or <u>browse files</u></div></div>' + '  <div class="ring" part="ring"></div>' + '</div>' + '<div class="spill">' + '  <img class="ghost" alt="" draggable="false">' + '  <div class="handle" data-c="nw"></div><div class="handle" data-c="ne"></div>' + '  <div class="handle" data-c="sw"></div><div class="handle" data-c="se"></div>' + '</div>' + '<div class="ctl"><button data-act="replace" title="Replace image">Replace</button>' + '  <button data-act="clear" title="Remove image">Remove</button></div>' + '<input type="file" accept="' + ACCEPT.join(',') + '" hidden>';
      this._frame = root.querySelector('.frame');
      this._ring = root.querySelector('.ring');
      this._img = root.querySelector('.frame img');
      this._empty = root.querySelector('.empty');
      this._cap = root.querySelector('.cap');
      this._sub = root.querySelector('.sub');
      this._spill = root.querySelector('.spill');
      this._ghost = root.querySelector('.ghost');
      this._err = null;
      this._input = root.querySelector('input');
      this._depth = 0;
      this._gen = 0;
      this._view = {
        s: 1,
        x: 0,
        y: 0
      };
      this._subFn = () => this._render();
      // Shadow-DOM listeners live with the shadow DOM — bound once here so
      // disconnect/reconnect (e.g. React remount) doesn't stack handlers.
      this._empty.addEventListener('click', () => this._input.click());
      root.addEventListener('click', e => {
        const act = e.target && e.target.getAttribute && e.target.getAttribute('data-act');
        if (act === 'replace') {
          this._exitReframe(true);
          this._input.click();
        }
        if (act === 'clear') {
          this._exitReframe(false);
          this._gen++;
          this._local = null;
          if (this.id) setSlot(this.id, null);else this._render();
        }
      });
      this._input.addEventListener('change', () => {
        const f = this._input.files && this._input.files[0];
        if (f) this._ingest(f);
        this._input.value = '';
      });
      // naturalWidth/Height aren't known until load — re-apply so the cover
      // baseline is computed from real dimensions, not the 100%×100% fallback.
      this._img.addEventListener('load', () => this._applyView());
      // Gated on editable + fit=cover so share links and contain/fill slots
      // stay static.
      this.addEventListener('dblclick', e => {
        if (!this.hasAttribute('data-editable') || !this._reframes()) return;
        e.preventDefault();
        if (this.hasAttribute('data-reframe')) this._exitReframe(true);else this._enterReframe();
      });
      // Pan + resize both originate on the spill layer. A handle pointerdown
      // drives an aspect-locked resize anchored at the opposite corner; any
      // other pointerdown on the spill pans. Offsets are frame-% so a
      // reframed slot survives responsive resize / PPTX export.
      this._spill.addEventListener('pointerdown', e => {
        if (e.button !== 0 || !this.hasAttribute('data-reframe')) return;
        e.preventDefault();
        e.stopPropagation();
        this._spill.setPointerCapture(e.pointerId);
        const rect = this.getBoundingClientRect();
        const fw = rect.width || 1,
          fh = rect.height || 1;
        const corner = e.target.getAttribute && e.target.getAttribute('data-c');
        let move;
        if (corner) {
          // Resize about the OPPOSITE corner. Viewport-px throughout (rect
          // fw/fh, not clientWidth) so the math survives a transform:scale()
          // ancestor — deck_stage renders slides scaled-to-fit.
          const iw = this._img.naturalWidth || 1,
            ih = this._img.naturalHeight || 1;
          const base = Math.max(fw / iw, fh / ih);
          const sx = corner.includes('e') ? 1 : -1;
          const sy = corner.includes('s') ? 1 : -1;
          const s0 = this._view.s;
          const w0 = iw * base * s0,
            h0 = ih * base * s0;
          const cx0 = (50 + this._view.x) / 100 * fw;
          const cy0 = (50 + this._view.y) / 100 * fh;
          const ox = cx0 - sx * w0 / 2,
            oy = cy0 - sy * h0 / 2;
          const diag0 = Math.hypot(w0, h0);
          const ux = sx * w0 / diag0,
            uy = sy * h0 / diag0;
          move = ev => {
            const proj = (ev.clientX - rect.left - ox) * ux + (ev.clientY - rect.top - oy) * uy;
            const s = clampS(s0 * proj / diag0);
            const d = diag0 * s / s0;
            this._view.s = s;
            this._view.x = (ox + ux * d / 2) / fw * 100 - 50;
            this._view.y = (oy + uy * d / 2) / fh * 100 - 50;
            this._clampView();
            this._applyView();
          };
        } else {
          this.setAttribute('data-panning', '');
          const start = {
            px: e.clientX,
            py: e.clientY,
            x: this._view.x,
            y: this._view.y
          };
          move = ev => {
            this._view.x = start.x + (ev.clientX - start.px) / fw * 100;
            this._view.y = start.y + (ev.clientY - start.py) / fh * 100;
            this._clampView();
            this._applyView();
          };
        }
        const up = () => {
          try {
            this._spill.releasePointerCapture(e.pointerId);
          } catch {}
          this._spill.removeEventListener('pointermove', move);
          this._spill.removeEventListener('pointerup', up);
          this._spill.removeEventListener('pointercancel', up);
          this.removeAttribute('data-panning');
          this._dragUp = null;
        };
        // Stashed so _exitReframe (Escape / outside-click mid-drag) can
        // tear the capture + listeners down synchronously.
        this._dragUp = up;
        this._spill.addEventListener('pointermove', move);
        this._spill.addEventListener('pointerup', up);
        this._spill.addEventListener('pointercancel', up);
      });
      // Wheel zoom stays available inside reframe mode as a trackpad nicety —
      // zooms toward the cursor (offset' = cursor·(1-k) + offset·k).
      this.addEventListener('wheel', e => {
        if (!this.hasAttribute('data-reframe')) return;
        e.preventDefault();
        const r = this.getBoundingClientRect();
        const cx = (e.clientX - r.left) / r.width * 100 - 50;
        const cy = (e.clientY - r.top) / r.height * 100 - 50;
        const prev = this._view.s;
        const next = clampS(prev * Math.pow(1.0015, -e.deltaY));
        if (next === prev) return;
        const k = next / prev;
        this._view.s = next;
        this._view.x = cx * (1 - k) + this._view.x * k;
        this._view.y = cy * (1 - k) + this._view.y * k;
        this._clampView();
        this._applyView();
      }, {
        passive: false
      });
    }
    connectedCallback() {
      // Warn once per page — an id-less slot works for the session but
      // cannot persist, and two id-less slots would share nothing.
      if (!this.id && !ImageSlot._warned) {
        ImageSlot._warned = true;
        console.warn('<image-slot> without an id will not persist its dropped image.');
      }
      this.addEventListener('dragenter', this);
      this.addEventListener('dragover', this);
      this.addEventListener('dragleave', this);
      this.addEventListener('drop', this);
      subs.add(this._subFn);
      // width%/height% in _applyView encode the frame aspect at call time —
      // a host resize (responsive grid, pane divider) would stretch the
      // image until the next _render. Re-render on size change: _render()
      // re-seeds _view from stored before clamp/apply, so a shrink→grow
      // cycle round-trips instead of ratcheting x/y toward the narrower
      // frame's clamp range.
      this._ro = new ResizeObserver(() => this._render());
      this._ro.observe(this);
      load();
      this._render();
    }
    disconnectedCallback() {
      subs.delete(this._subFn);
      this.removeEventListener('dragenter', this);
      this.removeEventListener('dragover', this);
      this.removeEventListener('dragleave', this);
      this.removeEventListener('drop', this);
      if (this._ro) {
        this._ro.disconnect();
        this._ro = null;
      }
      this._exitReframe(false);
    }
    _enterReframe() {
      if (this.hasAttribute('data-reframe')) return;
      this.setAttribute('data-reframe', '');
      this._applyView();
      // Close on click outside (the spill handler stopPropagation()s so
      // in-image drags don't reach this) and on Escape. Listeners are held
      // on the instance so _exitReframe / disconnectedCallback can detach
      // exactly what was attached.
      this._outside = e => {
        if (e.composedPath && e.composedPath().includes(this)) return;
        this._exitReframe(true);
      };
      this._esc = e => {
        if (e.key === 'Escape') this._exitReframe(true);
      };
      document.addEventListener('pointerdown', this._outside, true);
      document.addEventListener('keydown', this._esc, true);
    }
    _exitReframe(commit) {
      if (!this.hasAttribute('data-reframe')) return;
      if (this._dragUp) this._dragUp();
      this.removeAttribute('data-reframe');
      this.removeAttribute('data-panning');
      if (this._outside) document.removeEventListener('pointerdown', this._outside, true);
      if (this._esc) document.removeEventListener('keydown', this._esc, true);
      this._outside = this._esc = null;
      if (commit) this._commitView();
    }
    attributeChangedCallback() {
      if (this.shadowRoot) this._render();
    }

    // handleEvent — one listener object for all four drag events keeps the
    // add/remove symmetric and the depth counter correct.
    handleEvent(e) {
      if (e.type === 'dragenter' || e.type === 'dragover') {
        // Without preventDefault the browser never fires 'drop'.
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
        if (e.type === 'dragenter') this._depth++;
        this.setAttribute('data-over', '');
      } else if (e.type === 'dragleave') {
        // dragenter/leave fire for every descendant crossing — count depth
        // so hovering the icon inside the empty state doesn't flicker.
        if (--this._depth <= 0) {
          this._depth = 0;
          this.removeAttribute('data-over');
        }
      } else if (e.type === 'drop') {
        e.preventDefault();
        e.stopPropagation();
        this._depth = 0;
        this.removeAttribute('data-over');
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) this._ingest(f);
      }
    }
    async _ingest(file) {
      this._setError(null);
      if (!file || ACCEPT.indexOf(file.type) < 0) {
        this._setError('Drop a PNG, JPEG, WebP, or AVIF image.');
        return;
      }
      // toDataUrl can take hundreds of ms on a large photo. A Clear or a
      // newer drop during that window would be clobbered when this await
      // resumes — bump + capture a generation so stale encodes bail.
      const gen = ++this._gen;
      try {
        const w = this.clientWidth || this.offsetWidth || MAX_DIM;
        const url = await toDataUrl(file, w);
        if (gen !== this._gen) return;
        // Only exit reframe once the new image is in hand — a rejected type
        // or decode failure leaves the in-progress crop untouched.
        this._exitReframe(false);
        const val = {
          u: url,
          s: 1,
          x: 0,
          y: 0
        };
        setSlot(this.id || '', val);
        // Keep a session-local copy for id-less slots so the drop still
        // shows, even though it cannot persist.
        if (!this.id) {
          this._local = val;
          this._render();
        }
      } catch (err) {
        if (gen !== this._gen) return;
        this._setError('Could not read that image.');
        console.warn('<image-slot> ingest failed:', err);
      }
    }
    _setError(msg) {
      if (this._err) {
        this._err.remove();
        this._err = null;
      }
      if (!msg) return;
      const d = document.createElement('div');
      d.className = 'err';
      d.textContent = msg;
      this.shadowRoot.appendChild(d);
      this._err = d;
      setTimeout(() => {
        if (this._err === d) {
          d.remove();
          this._err = null;
        }
      }, 3000);
    }

    // Reframing (pan/resize) is only meaningful for fit=cover — contain/fill
    // keep the old object-fit path and double-click is a no-op.
    _reframes() {
      return this.hasAttribute('data-filled') && (this.getAttribute('fit') || 'cover') === 'cover';
    }

    // Cover-baseline geometry, shared by clamp/apply/resize. Null until the
    // img has loaded (naturalWidth is 0 before that) or when the slot has no
    // layout box — ResizeObserver fires with a 0×0 rect under display:none,
    // and clamping against a degenerate 1×1 frame would silently pull the
    // stored pan toward zero.
    _geom() {
      const iw = this._img.naturalWidth,
        ih = this._img.naturalHeight;
      const fw = this.clientWidth,
        fh = this.clientHeight;
      if (!iw || !ih || !fw || !fh) return null;
      return {
        iw,
        ih,
        fw,
        fh,
        base: Math.max(fw / iw, fh / ih)
      };
    }
    _clampView() {
      // Pan range on each axis is half the overflow past the frame edge.
      const g = this._geom();
      if (!g) return;
      const mx = Math.max(0, (g.iw * g.base * this._view.s / g.fw - 1) * 50);
      const my = Math.max(0, (g.ih * g.base * this._view.s / g.fh - 1) * 50);
      this._view.x = Math.max(-mx, Math.min(mx, this._view.x));
      this._view.y = Math.max(-my, Math.min(my, this._view.y));
    }
    _applyView() {
      const g = this._geom();
      const fit = this.getAttribute('fit') || 'cover';
      if (fit !== 'cover' || !g) {
        // Non-cover, or dimensions not known yet (before img load).
        this._img.style.width = '100%';
        this._img.style.height = '100%';
        this._img.style.left = '50%';
        this._img.style.top = '50%';
        this._img.style.objectFit = fit;
        this._img.style.objectPosition = this.getAttribute('position') || '50% 50%';
        return;
      }
      // Cover baseline: img fills the frame on its tighter axis at s=1, so
      // pan works immediately on the overflowing axis without zooming first.
      // Width/height and left/top are all frame-% — depends only on the
      // frame aspect ratio, so a responsive resize keeps the same crop. The
      // spill layer mirrors the same box so its corners = image corners.
      const k = g.base * this._view.s;
      const w = g.iw * k / g.fw * 100 + '%';
      const h = g.ih * k / g.fh * 100 + '%';
      const l = 50 + this._view.x + '%';
      const t = 50 + this._view.y + '%';
      this._img.style.width = w;
      this._img.style.height = h;
      this._img.style.left = l;
      this._img.style.top = t;
      this._img.style.objectFit = '';
      this._spill.style.width = w;
      this._spill.style.height = h;
      this._spill.style.left = l;
      this._spill.style.top = t;
    }
    _commitView() {
      const v = {
        s: this._view.s,
        x: this._view.x,
        y: this._view.y
      };
      if (this._userUrl) v.u = this._userUrl;
      // Framing-only (no u) persists too so an author-src slot remembers its
      // crop; clearing the sidecar still falls through to src=.
      if (this.id) setSlot(this.id, v);else {
        this._local = v;
      }
    }
    _render() {
      // Shape / mask. Presets use border-radius so the dashed ring can
      // follow the rounded outline; clip-path is only applied for an
      // explicit `mask` (the ring is hidden there since a rectangle
      // dashed border chopped by an arbitrary polygon looks broken).
      const mask = this.getAttribute('mask');
      const shape = (this.getAttribute('shape') || 'rounded').toLowerCase();
      let radius = '';
      if (shape === 'circle') radius = '50%';else if (shape === 'pill') radius = '9999px';else if (shape === 'rounded') {
        const n = parseFloat(this.getAttribute('radius'));
        radius = (Number.isFinite(n) ? n : 12) + 'px';
      }
      this._frame.style.borderRadius = mask ? '' : radius;
      this._frame.style.clipPath = mask || '';
      this._ring.style.borderRadius = mask ? '' : radius;
      this._ring.style.display = mask ? 'none' : '';

      // Controls and reframe entry gate on this so share links stay read-only.
      const editable = !!(window.omelette && window.omelette.writeFile);
      this.toggleAttribute('data-editable', editable);
      this._sub.style.display = editable ? '' : 'none';

      // Content. The sidecar is also writable by the agent's write_file
      // tool, so its value isn't guaranteed canvas-originated — only accept
      // data:image/ URLs from it. The `src` attribute is author-controlled
      // (Claude wrote it into the HTML) so it passes through unchanged.
      let stored = this.id ? getSlot(this.id) : this._local;
      if (stored && stored.u && !/^data:image\//i.test(stored.u)) stored = null;
      const srcAttr = this.getAttribute('src') || '';
      this._userUrl = stored && stored.u || null;
      const url = this._userUrl || srcAttr;
      // Don't clobber an in-flight reframe with a store-triggered re-render.
      if (!this.hasAttribute('data-reframe')) {
        this._view = {
          s: stored && Number.isFinite(stored.s) ? clampS(stored.s) : 1,
          x: stored && Number.isFinite(stored.x) ? stored.x : 0,
          y: stored && Number.isFinite(stored.y) ? stored.y : 0
        };
      }
      this._cap.textContent = this.getAttribute('placeholder') || 'Drop an image';
      // Toggle via style.display — the [hidden] attribute alone loses to
      // the display:flex / display:block rules in the stylesheet above.
      if (url) {
        if (this._img.getAttribute('src') !== url) {
          this._img.src = url;
          this._ghost.src = url;
        }
        this._img.style.display = 'block';
        this._empty.style.display = 'none';
        this.setAttribute('data-filled', '');
        this._clampView();
        this._applyView();
      } else {
        this._img.style.display = 'none';
        this._img.removeAttribute('src');
        this._ghost.removeAttribute('src');
        this._empty.style.display = 'flex';
        this.removeAttribute('data-filled');
      }
    }
  }
  if (!customElements.get('image-slot')) {
    customElements.define('image-slot', ImageSlot);
  }
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "image-slot.js", error: String((e && e.message) || e) }); }

// slides/deck-stage.js
try { (() => {
/* BEGIN USAGE */
/**
 * <deck-stage> — reusable web component for HTML decks.
 *
 * Handles:
 *  (a) speaker notes — reads <script type="application/json" id="speaker-notes">
 *      and posts {slideIndexChanged: N} to the parent window on nav.
 *  (b) keyboard navigation — ←/→, PgUp/PgDn, Space, Home/End, number keys.
 *      On touch devices, tapping the left/right half of the stage goes
 *      prev/next — taps on links, buttons and other interactive slide
 *      content are left alone.
 *  (c) press R to reset to slide 0 (with a tasteful keyboard hint).
 *  (d) bottom-center overlay showing slide count + hints, fades out on idle.
 *  (e) auto-scaling — inner canvas is a fixed design size (default 1920×1080)
 *      scaled with `transform: scale()` to fit the viewport, letterboxed.
 *      Set the `noscale` attribute to render at authored size (1:1) — the
 *      PPTX exporter sets this so its DOM capture sees unscaled geometry.
 *  (f) print — `@media print` lays every slide out as its own page at the
 *      design size, so the browser's Print → Save as PDF produces a clean
 *      one-page-per-slide PDF with no extra setup.
 *  (g) thumbnail rail — resizable left-hand column of per-slide thumbnails
 *      (static clones). Click to navigate; ↑/↓ with a thumbnail focused to
 *      step between slides; drag to reorder; right-click for
 *      Skip / Move up / Move down / Delete (opens a Cancel/Delete confirm
 *      dialog). Drag the rail's right edge to resize; width persists to
 *      localStorage. Skipped slides carry `data-deck-skip`, are dimmed in
 *      the rail, omitted from prev/next navigation, and hidden at print.
 *      The rail is suppressed in presenting mode, in the host's Preview
 *      mode (ViewerMode='none'), on `noscale`, on narrow viewports
 *      (≤640px), and via the `no-rail` attribute. Rail mutations dispatch
 *      a `deckchange`
 *      CustomEvent on the element: detail = {action, from, to, slide}.
 *
 * Slides are HIDDEN, not unmounted. Non-active slides stay in the DOM with
 * `visibility: hidden` + `opacity: 0`, so their state (videos, iframes,
 * form inputs, React trees) is preserved across navigation.
 *
 * Lifecycle event — the component dispatches a `slidechange` CustomEvent on
 * itself whenever the active slide changes (including the initial mount).
 * The event bubbles and composes out of shadow DOM, so you can listen on
 * the <deck-stage> element or on document:
 *
 *   document.querySelector('deck-stage').addEventListener('slidechange', (e) => {
 *     e.detail.index         // new 0-based index
 *     e.detail.previousIndex // previous index, or -1 on init
 *     e.detail.total         // total slide count
 *     e.detail.slide         // the new active slide element
 *     e.detail.previousSlide // the prior slide element, or null on init
 *     e.detail.reason        // 'init' | 'keyboard' | 'click' | 'tap' | 'api'
 *   });
 *
 * Persistence: none at the deck level. The host app keeps the current slide
 * in its own URL (?slide=) and re-delivers it via location.hash on load, so a
 * bare load with no hash always starts at slide 1.
 *
 * Usage:
 *   <style>deck-stage:not(:defined){visibility:hidden}</style>
 *   <deck-stage width="1920" height="1080">
 *     <section data-label="Title">...</section>
 *     <section data-label="Agenda">...</section>
 *   </deck-stage>
 *   <script src="deck-stage.js"></script>
 *
 * The :not(:defined) rule prevents a flash of the first slide at its
 * authored styles before this script runs and attaches the shadow root.
 *
 * Slides are the direct element children of <deck-stage>. Each slide is
 * automatically tagged with:
 *   - data-screen-label="NN Label"   (1-indexed, for comment flow)
 *   - data-om-validate="no_overflowing_text,no_overlapping_text,slide_sized_text"
 *
 * Speaker notes stay in sync because the component posts {slideIndexChanged: N}
 * to the parent — just include the #speaker-notes script tag if asked for notes.
 *
 * Authoring guidance:
 *   - Write slide bodies as static HTML inside <deck-stage>, with sizing via
 *     CSS custom properties in a <style> block rather than JS constants.
 *     Static slide markup is what lets the user click a heading in edit mode
 *     and retype it directly; a slide rendered through <script type="text/babel">,
 *     React, or a loop over a JS array has to round-trip every tweak through a
 *     chat message instead. Reach for script-generated slides only when the
 *     content genuinely needs interactive behaviour static HTML can't express.
 *   - Do NOT set position/inset/width/height on the slide <section> elements —
 *     the component absolutely positions every slotted child for you.
 */
/* END USAGE */

(() => {
  const DESIGN_W_DEFAULT = 1920;
  const DESIGN_H_DEFAULT = 1080;
  const OVERLAY_HIDE_MS = 1800;
  const VALIDATE_ATTR = 'no_overflowing_text,no_overlapping_text,slide_sized_text';
  const FINE_POINTER_MQ = matchMedia('(hover: hover) and (pointer: fine)');
  const NARROW_MQ = matchMedia('(max-width: 640px)');
  // Slide-authored controls that should keep a tap instead of it navigating.
  const INTERACTIVE_SEL = 'a[href], button, input, select, textarea, summary, label, video[controls], audio[controls], [role="button"], [onclick], [tabindex]:not([tabindex^="-"]), [contenteditable]:not([contenteditable="false" i])';
  const pad2 = n => String(n).padStart(2, '0');

  // Label precedence: data-label → data-screen-label (number stripped) → first heading → "Slide".
  const getSlideLabel = el => {
    const explicit = el.getAttribute('data-label');
    if (explicit) return explicit;
    const existing = el.getAttribute('data-screen-label');
    if (existing) return existing.replace(/^\s*\d+\s*/, '').trim() || existing;
    const h = el.querySelector('h1, h2, h3, [data-title]');
    const t = h && (h.textContent || '').trim().slice(0, 40);
    if (t) return t;
    return 'Slide';
  };
  const stylesheet = `
    :host {
      position: fixed;
      inset: 0;
      display: block;
      background: #000;
      color: #fff;
      font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif;
      overflow: hidden;
      -webkit-tap-highlight-color: transparent;
    }
    /* connectedCallback holds this until document.fonts.ready (capped 2s) so
     * the first visible paint has the deck's real typography + final rail
     * layout. opacity (not visibility) so the active slide can't un-hide
     * itself via the ::slotted([data-deck-active]) visibility:visible rule.
     * Only the stage/rail hide — the black :host background stays, so the
     * iframe doesn't flash the page's default white. */
    :host([data-fonts-pending]) .stage,
    :host([data-fonts-pending]) .rail { opacity: 0; pointer-events: none; }

    .stage {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .canvas {
      position: relative;
      transform-origin: center center;
      flex-shrink: 0;
      background: #fff;
      will-change: transform;
    }

    /* Slides live in light DOM (via <slot>) so authored CSS still applies.
       We absolutely position each slotted child to stack them. */
    ::slotted(*) {
      position: absolute !important;
      inset: 0 !important;
      width: 100% !important;
      height: 100% !important;
      box-sizing: border-box !important;
      overflow: hidden;
      opacity: 0;
      pointer-events: none;
      visibility: hidden;
    }
    ::slotted([data-deck-active]) {
      opacity: 1;
      pointer-events: auto;
      visibility: visible;
    }

    .overlay {
      position: fixed;
      left: 50%;
      bottom: 22px;
      transform: translate(-50%, 6px) scale(0.92);
      filter: blur(6px);
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px;
      background: #000;
      color: #fff;
      border-radius: 999px;
      font-size: 12px;
      font-feature-settings: "tnum" 1;
      letter-spacing: 0.01em;
      opacity: 0;
      pointer-events: none;
      transition: opacity 260ms ease, transform 260ms cubic-bezier(.2,.8,.2,1), filter 260ms ease;
      transform-origin: center bottom;
      z-index: 2147483000;
      user-select: none;
    }
    .overlay[data-visible] {
      opacity: 1;
      pointer-events: auto;
      transform: translate(-50%, 0) scale(1);
      filter: blur(0);
    }

    .btn {
      appearance: none;
      -webkit-appearance: none;
      background: transparent;
      border: 0;
      margin: 0;
      padding: 0;
      color: inherit;
      font: inherit;
      cursor: default;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 28px;
      min-width: 28px;
      border-radius: 999px;
      color: rgba(255,255,255,0.72);
      transition: background 140ms ease, color 140ms ease;
      -webkit-tap-highlight-color: transparent;
    }
    .btn:hover { background: rgba(255,255,255,0.12); color: #fff; }
    .btn:active { background: rgba(255,255,255,0.18); }
    .btn:focus { outline: none; }
    .btn:focus-visible { outline: none; }
    .btn::-moz-focus-inner { border: 0; }
    .btn svg { width: 14px; height: 14px; display: block; }
    .btn.reset {
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.02em;
      padding: 0 10px 0 12px;
      gap: 6px;
      color: rgba(255,255,255,0.72);
    }
    .btn.reset .kbd {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 16px;
      height: 16px;
      padding: 0 4px;
      font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
      font-size: 10px;
      line-height: 1;
      color: rgba(255,255,255,0.88);
      background: rgba(255,255,255,0.12);
      border-radius: 4px;
    }

    .count {
      font-variant-numeric: tabular-nums;
      color: #fff;
      font-weight: 500;
      padding: 0 8px;
      min-width: 42px;
      text-align: center;
      font-size: 12px;
    }
    .count .sep { color: rgba(255,255,255,0.45); margin: 0 3px; font-weight: 400; }
    .count .total { color: rgba(255,255,255,0.55); }

    .divider {
      width: 1px;
      height: 14px;
      background: rgba(255,255,255,0.18);
      margin: 0 2px;
    }

    /* ── Thumbnail rail ──────────────────────────────────────────────────
       Fixed column on the left; each thumbnail is a static deep-clone of
       the light-DOM slide scaled into a 16:9 (or design-aspect) frame. The
       stage re-fits around it (see _fit); hidden during present / noscale
       / print so capture geometry and fullscreen output are unchanged. */
    .rail {
      position: fixed;
      left: 0;
      top: 0;
      bottom: 0;
      width: var(--deck-rail-w, 188px);
      background: #141414;
      border-right: 1px solid rgba(255,255,255,0.08);
      overflow-y: auto;
      overflow-x: hidden;
      padding: 12px 10px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: 12px;
      z-index: 2147482500;
      scrollbar-width: thin;
      scrollbar-color: rgba(255,255,255,0.18) transparent;
    }
    .rail::-webkit-scrollbar { width: 8px; }
    .rail::-webkit-scrollbar-track { background: transparent; margin: 2px; }
    .rail::-webkit-scrollbar-thumb {
      background: rgba(255,255,255,0.18);
      border-radius: 4px;
      border: 2px solid transparent;
      background-clip: content-box;
    }
    .rail::-webkit-scrollbar-thumb:hover {
      background: rgba(255,255,255,0.28);
      border: 2px solid transparent;
      background-clip: content-box;
    }
    :host([no-rail]) .rail,
    :host([noscale]) .rail { display: none; }
    .rail[data-presenting] { display: none; }
    @media (max-width: 640px) {
      .rail, .rail-resize { display: none; }
    }
    /* User-driven show/hide (the TweaksPanel toggle) slides instead of
       popping. Transitions are gated on :host([data-rail-anim]) — set only
       for the 200ms around the toggle — so window-resize and rail-width
       drag (which also call _fit) don't lag behind the cursor. */
    .rail[data-user-hidden] { transform: translateX(-100%); }
    :host([data-rail-anim]) .rail { transition: transform 200ms cubic-bezier(.3,.7,.4,1); }
    :host([data-rail-anim]) .stage { transition: left 200ms cubic-bezier(.3,.7,.4,1); }
    :host([data-rail-anim]) .canvas { transition: transform 200ms cubic-bezier(.3,.7,.4,1); }
    /* transition shorthand replaces rather than merges — repeat the base
       .overlay opacity/transform/filter transitions so visibility changes
       during the 200ms toggle window still fade instead of popping. */
    :host([data-rail-anim]) .overlay {
      transition: margin-left 200ms cubic-bezier(.3,.7,.4,1),
                  opacity 260ms ease,
                  transform 260ms cubic-bezier(.2,.8,.2,1),
                  filter 260ms ease;
    }

    .thumb {
      position: relative;
      display: flex;
      align-items: flex-start;
      gap: 8px;
      cursor: pointer;
      user-select: none;
    }
    .thumb .num {
      width: 16px;
      flex-shrink: 0;
      font-size: 11px;
      font-weight: 500;
      text-align: right;
      color: rgba(255,255,255,0.55);
      padding-top: 2px;
      font-variant-numeric: tabular-nums;
    }
    .thumb .frame {
      position: relative;
      flex: 1;
      min-width: 0;
      aspect-ratio: var(--deck-aspect);
      background: #fff;
      border-radius: 4px;
      outline: 2px solid transparent;
      outline-offset: 0;
      overflow: hidden;
      transition: outline-color 120ms ease;
    }
    .thumb:hover .frame { outline-color: rgba(255,255,255,0.25); }
    .thumb { outline: none; }
    .thumb:focus-visible .frame { outline-color: rgba(255,255,255,0.5); }
    .thumb[data-current] .num { color: #fff; }
    .thumb[data-current] .frame { outline-color: #D97757; }
    .thumb[data-dragging] { opacity: 0.35; }
    .thumb::before {
      content: '';
      position: absolute;
      left: 24px;
      right: 0;
      height: 3px;
      border-radius: 2px;
      background: #D97757;
      opacity: 0;
      pointer-events: none;
    }
    .thumb[data-drop="before"]::before { top: -8px; opacity: 1; }
    .thumb[data-drop="after"]::before { bottom: -8px; opacity: 1; }
    .thumb[data-skip] .frame { opacity: 0.35; }
    .thumb[data-skip] .frame::after {
      content: 'Skipped';
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(0,0,0,0.45);
      color: #fff;
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.04em;
    }

    .ctxmenu {
      position: fixed;
      min-width: 150px;
      padding: 4px;
      background: #242424;
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: 7px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.45);
      z-index: 2147483100;
      display: none;
      font-size: 12px;
    }
    .ctxmenu[data-open] { display: block; }
    .ctxmenu button {
      display: block;
      width: 100%;
      appearance: none;
      border: 0;
      background: transparent;
      color: #e8e8e8;
      font: inherit;
      text-align: left;
      padding: 6px 10px;
      border-radius: 4px;
      cursor: pointer;
    }
    .ctxmenu button:hover:not(:disabled) { background: rgba(255,255,255,0.08); }
    .ctxmenu button:disabled { opacity: 0.35; cursor: default; }
    .ctxmenu hr {
      border: 0;
      border-top: 1px solid rgba(255,255,255,0.1);
      margin: 4px 2px;
    }

    .rail-resize {
      position: fixed;
      left: calc(var(--deck-rail-w, 188px) - 3px);
      top: 0;
      bottom: 0;
      width: 6px;
      cursor: col-resize;
      z-index: 2147482600;
      touch-action: none;
    }
    .rail-resize:hover,
    .rail-resize[data-dragging] { background: rgba(255,255,255,0.12); }
    :host([no-rail]) .rail-resize,
    :host([noscale]) .rail-resize,
    .rail[data-presenting] + .rail-resize,
    .rail[data-user-hidden] + .rail-resize { display: none; }

    /* Delete-confirm popup — matches the SPA's ConfirmDialog layout
       (title + message body, depressed footer with Cancel / Delete). */
    .confirm-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.45);
      z-index: 2147483200;
      display: none;
      align-items: center;
      justify-content: center;
    }
    .confirm-backdrop[data-open] { display: flex; }
    .confirm {
      width: 320px;
      max-width: calc(100vw - 32px);
      background: #2a2a2a;
      color: #e8e8e8;
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: 12px;
      box-shadow: 0 12px 32px rgba(0,0,0,0.5);
      overflow: hidden;
      font-family: inherit;
      animation: deck-confirm-in 0.18s ease;
    }
    @keyframes deck-confirm-in {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
    .confirm .body { padding: 20px 20px 16px; }
    .confirm .title { font-size: 14px; font-weight: 600; margin-bottom: 4px; }
    .confirm .msg { font-size: 13px; line-height: 1.5; color: rgba(255,255,255,0.65); }
    .confirm .footer {
      padding: 14px 20px;
      background: #1f1f1f;
      border-top: 1px solid rgba(255,255,255,0.08);
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    .confirm button {
      appearance: none;
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      padding: 8px 16px;
      border-radius: 8px;
      cursor: pointer;
    }
    .confirm .cancel {
      background: transparent;
      border: 0;
      color: rgba(255,255,255,0.8);
    }
    .confirm .cancel:hover { background: rgba(255,255,255,0.08); }
    .confirm .danger {
      background: #c96442;
      border: 1px solid rgba(0,0,0,0.15);
      color: #fff;
      box-shadow: 0 1px 3px rgba(166,50,68,0.3), 0 2px 6px rgba(166,50,68,0.18);
    }
    .confirm .danger:hover { background: #b5563a; }

    /* ── Print: one page per slide, no chrome ────────────────────────────
       The screen layout stacks every slide at inset:0 inside a scaled
       canvas; for print we want them in document flow at the authored
       design size so the browser paginates one slide per sheet. The
       @page size is set from the width/height attributes via the inline
       <style id="deck-stage-print-page"> that connectedCallback injects
       into <head> (the @page at-rule has no effect inside shadow DOM). */
    @media print {
      :host {
        position: static;
        inset: auto;
        background: none;
        overflow: visible;
        color: inherit;
      }
      .stage { position: static; display: block; }
      .canvas {
        transform: none !important;
        width: auto !important;
        height: auto !important;
        background: none;
        will-change: auto;
      }
      ::slotted(*) {
        position: relative !important;
        inset: auto !important;
        width: var(--deck-design-w) !important;
        height: var(--deck-design-h) !important;
        box-sizing: border-box !important;
        opacity: 1 !important;
        visibility: visible !important;
        pointer-events: auto;
        break-after: page;
        page-break-after: always;
        break-inside: avoid;
        overflow: hidden;
      }
      /* :last-child alone isn't enough once data-deck-skip hides the
         trailing slide(s) — the last *visible* slide still carries
         break-after:page and prints a blank sheet. _markLastVisible()
         maintains data-deck-last-visible on the last non-skipped slide. */
      ::slotted(*:last-child),
      ::slotted([data-deck-last-visible]) {
        break-after: auto;
        page-break-after: auto;
      }
      ::slotted([data-deck-skip]) { display: none !important; }
      .overlay, .rail, .rail-resize, .ctxmenu, .confirm-backdrop { display: none !important; }
    }
  `;
  class DeckStage extends HTMLElement {
    static get observedAttributes() {
      return ['width', 'height', 'noscale', 'no-rail'];
    }
    constructor() {
      super();
      this._root = this.attachShadow({
        mode: 'open'
      });
      this._index = 0;
      this._slides = [];
      this._notes = [];
      this._hideTimer = null;
      this._mouseIdleTimer = null;
      this._menuIndex = -1;
      this._onKey = this._onKey.bind(this);
      this._onResize = this._onResize.bind(this);
      this._onSlotChange = this._onSlotChange.bind(this);
      this._onMouseMove = this._onMouseMove.bind(this);
      this._onTap = this._onTap.bind(this);
      this._onMessage = this._onMessage.bind(this);
      // Capture-phase close so a click anywhere dismisses the menu, but
      // ignore clicks that land inside the menu itself — otherwise the
      // capture handler runs before the menu's own (bubble) handler and
      // clears _menuIndex out from under it.
      this._onDocClick = e => {
        if (this._menu && e.composedPath && e.composedPath().includes(this._menu)) return;
        this._closeMenu();
      };
    }
    get designWidth() {
      return parseInt(this.getAttribute('width'), 10) || DESIGN_W_DEFAULT;
    }
    get designHeight() {
      return parseInt(this.getAttribute('height'), 10) || DESIGN_H_DEFAULT;
    }
    connectedCallback() {
      // Presenter-view popup loads deckUrl?_snthumb=...#N for its prev/cur/
      // next thumbnails — the rail has no business rendering inside those
      // (wrong scale, and it offsets the stage so the thumb shows a gutter).
      if (/[?&]_snthumb=/.test(location.search)) this.setAttribute('no-rail', '');
      this._render();
      this._loadNotes();
      this._syncPrintPageRule();
      window.addEventListener('keydown', this._onKey);
      window.addEventListener('resize', this._onResize);
      window.addEventListener('mousemove', this._onMouseMove, {
        passive: true
      });
      window.addEventListener('message', this._onMessage);
      window.addEventListener('click', this._onDocClick, true);
      this.addEventListener('click', this._onTap);
      // Initial collection + layout happens via slotchange, which fires on mount.
      this._enableRail();
      // Hold the stage hidden until webfonts are ready so the first visible
      // paint has the deck's real typography — the :not(:defined) guard in
      // the page HTML only covers custom-element upgrade, not font load.
      // Capped so a 404'd font URL can't blank the deck indefinitely.
      this.setAttribute('data-fonts-pending', '');
      const reveal = () => this.removeAttribute('data-fonts-pending');
      // rAF first: fonts.ready is a pre-resolved promise until layout has
      // resolved the slotted text's font-family and pushed a FontFace into
      // 'loading'. Reading it here in connectedCallback (parse-time) would
      // settle the race in a microtask before any font fetch starts.
      requestAnimationFrame(() => {
        Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 2000))]).then(reveal, reveal);
      });
    }
    _enableRail() {
      // Idempotent — older host builds still post __omelette_rail_enabled.
      // no-rail guard keeps the observers/stylesheet walk off the cheap path
      // for presenter-popup thumbnail iframes (up to 9 per view).
      if (this._railEnabled || this.hasAttribute('no-rail')) return;
      this._railEnabled = true;
      // Per-viewer preference — restored alongside rail width. Default on;
      // only a stored '0' (from the TweaksPanel toggle) hides it.
      this._railVisible = true;
      try {
        if (localStorage.getItem('deck-stage.railVisible') === '0') this._railVisible = false;
      } catch (e) {}
      // Live thumbnail updates: watch the light-DOM slides for content
      // edits and re-clone just the affected thumb(s), debounced. Ignore
      // the data-deck-* / data-screen-label / data-om-validate attributes
      // this component itself writes so nav and skip don't trigger
      // spurious refreshes.
      const OWN_ATTRS = /^data-(deck-|screen-label$|om-validate$)/;
      this._liveDirty = new Set();
      this._liveObserver = new MutationObserver(records => {
        for (const r of records) {
          if (r.type === 'attributes' && OWN_ATTRS.test(r.attributeName || '')) continue;
          let n = r.target;
          while (n && n.parentElement !== this) n = n.parentElement;
          if (n && this._slideSet && this._slideSet.has(n)) this._liveDirty.add(n);
        }
        if (this._liveDirty.size && !this._liveTimer) {
          this._liveTimer = setTimeout(() => {
            this._liveTimer = null;
            this._liveDirty.forEach(s => this._refreshThumb(s));
            this._liveDirty.clear();
          }, 200);
        }
      });
      this._liveObserver.observe(this, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true
      });
      // Lazy thumbnail materialization — clone the slide only when its
      // frame scrolls into (or near) the rail viewport. rootMargin gives
      // ~4 thumbs of pre-load so fast scrolling doesn't flash blanks.
      this._railObserver = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting && e.target.__deckThumb) {
            this._materialize(e.target.__deckThumb);
          }
        });
      }, {
        root: this._rail,
        rootMargin: '400px 0px'
      });
      // Tweaks typically change CSS vars / attrs OUTSIDE <deck-stage>
      // (on <html>, <body>, a wrapper div, or a <style> tag), which
      // _liveObserver can't see. Re-snapshot author CSS (constructable
      // sheet is shared by reference, so one replaceSync updates every
      // thumb shadow root) and re-sync each thumb host's attrs + custom
      // properties. In-slide DOM mutations are _liveObserver's job.
      // Debounced so slider drags don't thrash.
      this._onTweakChange = () => {
        clearTimeout(this._tweakTimer);
        this._tweakTimer = setTimeout(() => {
          this._snapshotAuthorCss();
          // One getComputedStyle for the whole batch — each
          // getPropertyValue read below reuses the same computed style
          // as long as nothing invalidates layout between thumbs.
          const cs = getComputedStyle(this);
          (this._thumbs || []).forEach(t => {
            if (t.host) this._syncThumbHostAttrs(t.host, cs);
          });
        }, 120);
      };
      window.addEventListener('tweakchange', this._onTweakChange);
      this._snapshotAuthorCss();
      // Build the rail now that it's enabled — slotchange already fired,
      // so _renderRail's early-return skipped the initial build.
      this._syncRailHidden();
      this._renderRail();
      this._fit();
    }

    /** Snapshot document stylesheets into a constructable sheet that each
     *  thumbnail's nested shadow root adopts — so author CSS styles the
     *  cloned slide content without touching this component's chrome.
     *  Cross-origin sheets throw on .cssRules — skip them. Re-callable:
     *  the existing constructable sheet is reused via replaceSync so every
     *  already-adopted shadow root picks up the fresh CSS without re-adopt. */
    _snapshotAuthorCss() {
      // :root in an adopted sheet inside a shadow root matches nothing
      // (only the document root qualifies), so author rules like
      // `:root[data-voice="modern"] .serif` never reach the clones.
      // Rewrite :root → :host and mirror <html>'s data-*/class/lang onto
      // each thumb host (see _syncThumbHostAttrs) so the same selectors
      // match inside the thumbnail's shadow tree.
      const authorCss = Array.from(document.styleSheets).map(sh => {
        try {
          return Array.from(sh.cssRules).map(r => r.cssText).join('\n');
        } catch (e) {
          return '';
        }
      }).join('\n')
      // The shadow host is featureless outside the functional :host(...)
      // form, so any compound on :root — [attr], .class, #id, :pseudo —
      // must become :host(<compound>) not :host<compound>. Same for the
      // html type selector (Tailwind class-strategy dark mode emits
      // html.dark; Pico uses html[data-theme]), which has nothing to
      // match inside the thumb's shadow tree.
      .replace(/:root((?:\[[^\]]*\]|[.#][-\w]+|:[-\w]+(?:\([^)]*\))?)+)/g, ':host($1)').replace(/:root\b/g, ':host').replace(/(^|[\s,>~+(}])html((?:\[[^\]]*\]|[.#][-\w]+|:[-\w]+(?:\([^)]*\))?)+)(?![-\w])/g, '$1:host($2)').replace(/(^|[\s,>~+(}])html(?![-\w])/g, '$1:host');
      // Every custom property the author references. _syncThumbHostAttrs
      // mirrors each one's *computed* value at <deck-stage> onto the
      // thumb host so the live value wins over the :host default above
      // regardless of which ancestor the tweak wrote to (<html>, <body>,
      // a wrapper div, or the deck-stage element itself all inherit
      // down to getComputedStyle(this)).
      this._authorVars = new Set(authorCss.match(/--[\w-]+/g) || []);
      try {
        if (!this._adoptedSheet) this._adoptedSheet = new CSSStyleSheet();
        this._adoptedSheet.replaceSync(authorCss);
      } catch (e) {
        this._adoptedSheet = null;
        this._authorCss = authorCss;
      }
    }
    _syncThumbHostAttrs(host, cs) {
      const de = document.documentElement;
      // setAttribute overwrites but can't delete — an attr removed from
      // <html> (toggleAttribute off, classList emptied) would linger on
      // the host and :host([data-*]) / :host(.foo) rules would keep
      // matching. Remove stale mirrored attrs first; iterate backward
      // because removeAttribute mutates the live NamedNodeMap.
      for (let i = host.attributes.length - 1; i >= 0; i--) {
        const n = host.attributes[i].name;
        if ((n.startsWith('data-') || n === 'class' || n === 'lang') && !de.hasAttribute(n)) {
          host.removeAttribute(n);
        }
      }
      for (const a of de.attributes) {
        if (a.name.startsWith('data-') || a.name === 'class' || a.name === 'lang') {
          host.setAttribute(a.name, a.value);
        }
      }
      // The :root→:host rewrite in _snapshotAuthorCss pins each custom
      // property to its stylesheet default on the thumb host, shadowing
      // the live value that would otherwise inherit. Tweaks can write the
      // live value on any ancestor — <html>, <body>, a wrapper div, the
      // deck-stage element — so read it as the *computed* value at
      // <deck-stage> (which sees the whole inheritance chain) rather than
      // trying to guess which element the author wrote to. Inline on the
      // host beats the :host{} rule. remove-stale covers vars dropped
      // from the stylesheet between snapshots.
      const vars = this._authorVars || new Set();
      for (let i = host.style.length - 1; i >= 0; i--) {
        const p = host.style[i];
        if (p.startsWith('--') && !vars.has(p)) host.style.removeProperty(p);
      }
      const live = cs || getComputedStyle(this);
      vars.forEach(p => {
        const v = live.getPropertyValue(p);
        if (v) host.style.setProperty(p, v.trim());else host.style.removeProperty(p);
      });
    }
    disconnectedCallback() {
      window.removeEventListener('keydown', this._onKey);
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('mousemove', this._onMouseMove);
      window.removeEventListener('message', this._onMessage);
      window.removeEventListener('click', this._onDocClick, true);
      this.removeEventListener('click', this._onTap);
      if (this._hideTimer) clearTimeout(this._hideTimer);
      if (this._mouseIdleTimer) clearTimeout(this._mouseIdleTimer);
      if (this._liveTimer) clearTimeout(this._liveTimer);
      if (this._tweakTimer) clearTimeout(this._tweakTimer);
      if (this._railAnimTimer) clearTimeout(this._railAnimTimer);
      if (this._scaleRaf) cancelAnimationFrame(this._scaleRaf);
      if (this._liveObserver) this._liveObserver.disconnect();
      if (this._railObserver) this._railObserver.disconnect();
      if (this._onTweakChange) window.removeEventListener('tweakchange', this._onTweakChange);
    }
    attributeChangedCallback() {
      if (this._canvas) {
        this._canvas.style.width = this.designWidth + 'px';
        this._canvas.style.height = this.designHeight + 'px';
        this._canvas.style.setProperty('--deck-design-w', this.designWidth + 'px');
        this._canvas.style.setProperty('--deck-design-h', this.designHeight + 'px');
        if (this._rail) {
          this._rail.style.setProperty('--deck-aspect', this.designWidth + '/' + this.designHeight);
        }
        this._fit();
        this._scaleThumbs();
        this._syncPrintPageRule();
      }
    }
    _render() {
      const style = document.createElement('style');
      style.textContent = stylesheet;
      const stage = document.createElement('div');
      stage.className = 'stage';
      const canvas = document.createElement('div');
      canvas.className = 'canvas';
      canvas.style.width = this.designWidth + 'px';
      canvas.style.height = this.designHeight + 'px';
      canvas.style.setProperty('--deck-design-w', this.designWidth + 'px');
      canvas.style.setProperty('--deck-design-h', this.designHeight + 'px');
      const slot = document.createElement('slot');
      slot.addEventListener('slotchange', this._onSlotChange);
      canvas.appendChild(slot);
      stage.appendChild(canvas);

      // Overlay: compact, solid black, with clickable controls.
      const overlay = document.createElement('div');
      overlay.className = 'overlay export-hidden';
      overlay.setAttribute('role', 'toolbar');
      overlay.setAttribute('aria-label', 'Deck controls');
      overlay.setAttribute('data-omelette-chrome', '');
      overlay.innerHTML = `
        <button class="btn prev" type="button" aria-label="Previous slide" title="Previous (←)">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg>
        </button>
        <span class="count" aria-live="polite"><span class="current">1</span><span class="sep">/</span><span class="total">1</span></span>
        <button class="btn next" type="button" aria-label="Next slide" title="Next (→)">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>
        </button>
        <span class="divider"></span>
        <button class="btn reset" type="button" aria-label="Reset to first slide" title="Reset (R)">Reset<span class="kbd">R</span></button>
      `;
      overlay.querySelector('.prev').addEventListener('click', () => this._advance(-1, 'click'));
      overlay.querySelector('.next').addEventListener('click', () => this._advance(1, 'click'));
      overlay.querySelector('.reset').addEventListener('click', () => this._go(0, 'click'));

      // Thumbnail rail + context menu. Thumbnails are populated in
      // _renderRail() after _collectSlides().
      const rail = document.createElement('div');
      rail.className = 'rail export-hidden';
      rail.setAttribute('data-omelette-chrome', '');
      rail.style.setProperty('--deck-aspect', this.designWidth + '/' + this.designHeight);
      // Edge auto-scroll while dragging a thumb near the rail's top/bottom
      // so off-screen drop targets are reachable. Native dragover fires
      // continuously while the pointer is stationary, so a per-event nudge
      // (ramped by edge proximity) is enough — no rAF loop needed.
      rail.addEventListener('dragover', e => {
        if (this._dragFrom == null) return;
        const r = rail.getBoundingClientRect();
        const EDGE = 40;
        const dt = e.clientY - r.top;
        const db = r.bottom - e.clientY;
        if (dt < EDGE) rail.scrollTop -= Math.ceil((EDGE - dt) / 3);else if (db < EDGE) rail.scrollTop += Math.ceil((EDGE - db) / 3);
      });
      const menu = document.createElement('div');
      menu.className = 'ctxmenu export-hidden';
      menu.setAttribute('data-omelette-chrome', '');
      menu.innerHTML = `
        <button type="button" data-act="skip">Skip slide</button>
        <button type="button" data-act="up">Move up</button>
        <button type="button" data-act="down">Move down</button>
        <hr>
        <button type="button" data-act="delete">Delete slide</button>
      `;
      menu.addEventListener('click', e => {
        const act = e.target && e.target.getAttribute && e.target.getAttribute('data-act');
        if (!act) return;
        const i = this._menuIndex;
        this._closeMenu();
        if (act === 'skip') this._toggleSkip(i);else if (act === 'up') this._moveSlide(i, i - 1);else if (act === 'down') this._moveSlide(i, i + 1);else if (act === 'delete') this._openConfirm(i);
      });
      menu.addEventListener('contextmenu', e => e.preventDefault());

      // Rail resize handle — drag to set --deck-rail-w, persisted to
      // localStorage so the width survives reloads.
      const resize = document.createElement('div');
      resize.className = 'rail-resize export-hidden';
      resize.setAttribute('data-omelette-chrome', '');
      resize.addEventListener('pointerdown', e => {
        e.preventDefault();
        resize.setPointerCapture(e.pointerId);
        resize.setAttribute('data-dragging', '');
        const move = ev => this._setRailWidth(ev.clientX);
        const up = () => {
          resize.removeEventListener('pointermove', move);
          resize.removeEventListener('pointerup', up);
          resize.removeEventListener('pointercancel', up);
          resize.removeAttribute('data-dragging');
          try {
            localStorage.setItem('deck-stage.railWidth', String(this._railPx));
          } catch (err) {}
        };
        resize.addEventListener('pointermove', move);
        resize.addEventListener('pointerup', up);
        resize.addEventListener('pointercancel', up);
      });

      // Delete-confirm dialog — mirrors the SPA's ConfirmDialog layout.
      const confirm = document.createElement('div');
      confirm.className = 'confirm-backdrop export-hidden';
      confirm.setAttribute('data-omelette-chrome', '');
      confirm.innerHTML = `
        <div class="confirm" role="dialog" aria-modal="true">
          <div class="body">
            <div class="title">Delete slide?</div>
            <div class="msg">This slide will be removed from the deck.</div>
          </div>
          <div class="footer">
            <button type="button" class="cancel">Cancel</button>
            <button type="button" class="danger">Delete</button>
          </div>
        </div>
      `;
      confirm.addEventListener('click', e => {
        if (e.target === confirm) this._closeConfirm();
      });
      confirm.querySelector('.cancel').addEventListener('click', () => this._closeConfirm());
      confirm.querySelector('.danger').addEventListener('click', () => {
        const i = this._confirmIndex;
        this._closeConfirm();
        this._deleteSlide(i);
      });
      this._root.append(style, rail, resize, stage, overlay, menu, confirm);
      this._canvas = canvas;
      this._stage = stage;
      this._slot = slot;
      this._overlay = overlay;
      this._rail = rail;
      this._resize = resize;
      this._menu = menu;
      this._confirm = confirm;
      this._countEl = overlay.querySelector('.current');
      this._totalEl = overlay.querySelector('.total');

      // Restore persisted rail width.
      let rw = 188;
      try {
        const s = localStorage.getItem('deck-stage.railWidth');
        if (s) rw = parseInt(s, 10) || rw;
      } catch (err) {}
      this._setRailWidth(rw);
      this._syncRailHidden();
    }
    _setRailWidth(px) {
      const w = Math.max(120, Math.min(360, Math.round(px)));
      this._railPx = w;
      this.style.setProperty('--deck-rail-w', w + 'px');
      this._fit();
      // _scaleThumbs forces a sync layout (frame.offsetWidth) then writes
      // N transforms. During a resize drag this runs per-pointermove;
      // coalesce to one per frame.
      if (!this._scaleRaf) {
        this._scaleRaf = requestAnimationFrame(() => {
          this._scaleRaf = null;
          this._scaleThumbs();
        });
      }
    }

    /** @page must live in the document stylesheet — it's a no-op inside
     *  shadow DOM. Inject/update a single <head> style tag so the print
     *  sheet matches the design size and Save-as-PDF yields one slide per
     *  page with no margins. */
    _syncPrintPageRule() {
      const id = 'deck-stage-print-page';
      let tag = document.getElementById(id);
      if (!tag) {
        tag = document.createElement('style');
        tag.id = id;
        document.head.appendChild(tag);
      }
      tag.textContent = '@page { size: ' + this.designWidth + 'px ' + this.designHeight + 'px; margin: 0; } ' + '@media print { html, body { margin: 0 !important; padding: 0 !important; background: none !important; overflow: visible !important; height: auto !important; } ' + '* { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }';
    }
    _onSlotChange() {
      // Rail mutations (delete/move) already reconcile synchronously and
      // emit slidechange with reason 'api'; skip the async slotchange that
      // would otherwise re-broadcast with reason 'init'.
      if (this._squelchSlotChange) {
        this._squelchSlotChange = false;
        return;
      }
      this._collectSlides();
      this._restoreIndex();
      this._applyIndex({
        showOverlay: false,
        broadcast: true,
        reason: 'init'
      });
      this._fit();
    }
    _collectSlides() {
      const assigned = this._slot.assignedElements({
        flatten: true
      });
      this._slides = assigned.filter(el => {
        // Skip template/style/script nodes even if someone slots them.
        const tag = el.tagName;
        return tag !== 'TEMPLATE' && tag !== 'SCRIPT' && tag !== 'STYLE';
      });
      this._slideSet = new Set(this._slides);
      this._slides.forEach((slide, i) => {
        const n = i + 1;
        slide.setAttribute('data-screen-label', `${pad2(n)} ${getSlideLabel(slide)}`);

        // Validation attribute for comment flow / auto-checks.
        if (!slide.hasAttribute('data-om-validate')) {
          slide.setAttribute('data-om-validate', VALIDATE_ATTR);
        }
        slide.setAttribute('data-deck-slide', String(i));
      });
      if (this._totalEl) this._totalEl.textContent = String(this._slides.length || 1);
      if (this._index >= this._slides.length) this._index = Math.max(0, this._slides.length - 1);
      this._markLastVisible();
      this._renderRail();
    }

    /** Tag the last non-skipped slide so print CSS can drop its
     *  break-after (see the @media print comment above — :last-child
     *  alone matches a hidden skipped slide). */
    _markLastVisible() {
      let last = null;
      this._slides.forEach(s => {
        s.removeAttribute('data-deck-last-visible');
        if (!s.hasAttribute('data-deck-skip')) last = s;
      });
      if (last) last.setAttribute('data-deck-last-visible', '');
    }
    _loadNotes() {
      const tag = document.getElementById('speaker-notes');
      if (!tag) {
        this._notes = [];
        return;
      }
      try {
        const parsed = JSON.parse(tag.textContent || '[]');
        if (Array.isArray(parsed)) this._notes = parsed;
      } catch (e) {
        console.warn('[deck-stage] Failed to parse #speaker-notes JSON:', e);
        this._notes = [];
      }
    }
    _restoreIndex() {
      // The host's ?slide= param is delivered as a #<int> hash (1-indexed) on
      // the iframe src. No hash → slide 1; the deck itself keeps no position
      // state across loads.
      const h = (location.hash || '').match(/^#(\d+)$/);
      if (h) {
        const n = parseInt(h[1], 10) - 1;
        if (n >= 0 && n < this._slides.length) this._index = n;
      }
    }
    _applyIndex({
      showOverlay = true,
      broadcast = true,
      reason = 'init'
    } = {}) {
      if (!this._slides.length) return;
      const prev = this._prevIndex == null ? -1 : this._prevIndex;
      const curr = this._index;
      // Keep the iframe's own hash in sync so an in-iframe location.reload()
      // (reload banner path in viewer-handle.ts) lands on the current slide,
      // not the stale deep-link hash from initial load.
      try {
        history.replaceState(null, '', '#' + (curr + 1));
      } catch (e) {}
      this._slides.forEach((s, i) => {
        if (i === curr) s.setAttribute('data-deck-active', '');else s.removeAttribute('data-deck-active');
      });
      if (this._countEl) this._countEl.textContent = String(curr + 1);
      // Follow-scroll on every navigation (init deep-link, keyboard, click,
      // tap, external goTo) — the only time we *don't* want the rail to
      // track current is after a rail-internal mutation, where _renderRail
      // has already restored the user's scroll position and yanking back to
      // current would undo it.
      this._syncRail(reason !== 'mutation');
      if (broadcast) {
        // (1) Legacy: host-window postMessage for speaker-notes renderers.
        try {
          window.postMessage({
            slideIndexChanged: curr,
            deckTotal: this._slides.length,
            deckSkipped: this._skippedIndices()
          }, '*');
        } catch (e) {}

        // (2) In-page CustomEvent on the <deck-stage> element itself.
        //     Bubbles and composes out of shadow DOM so slide code can listen:
        //       document.querySelector('deck-stage').addEventListener('slidechange', e => {
        //         e.detail.index, e.detail.previousIndex, e.detail.total, e.detail.slide, e.detail.reason
        //       });
        const detail = {
          index: curr,
          previousIndex: prev,
          total: this._slides.length,
          slide: this._slides[curr] || null,
          previousSlide: prev >= 0 ? this._slides[prev] || null : null,
          reason: reason // 'init' | 'keyboard' | 'click' | 'tap' | 'api'
        };
        this.dispatchEvent(new CustomEvent('slidechange', {
          detail,
          bubbles: true,
          composed: true
        }));
      }
      this._prevIndex = curr;
      if (showOverlay) this._flashOverlay();
    }
    _flashOverlay() {
      // Host posts __omelette_presenting while in fullscreen/tab presentation
      // mode — suppress the nav footer entirely (both hover and slide-change
      // flash) so the audience sees clean slides.
      if (!this._overlay || this._presenting) return;
      this._overlay.setAttribute('data-visible', '');
      if (this._hideTimer) clearTimeout(this._hideTimer);
      this._hideTimer = setTimeout(() => {
        this._overlay.removeAttribute('data-visible');
      }, OVERLAY_HIDE_MS);
    }
    _railWidth() {
      // State-based, no offsetWidth: the first _fit() can run before the
      // rail has had layout on some load paths, and a 0 there paints the
      // slide full-width for one frame before the post-slotchange _fit()
      // corrects it.
      if (!this._railEnabled || !this._railVisible || this.hasAttribute('no-rail') || this.hasAttribute('noscale') || this._presenting || this._previewMode || NARROW_MQ.matches) return 0;
      return this._railPx || 0;
    }
    _fit() {
      if (!this._canvas) return;
      const stage = this._canvas.parentElement;
      // PPTX export sets noscale so the DOM capture sees authored-size
      // geometry — the scaled canvas is in shadow DOM, so the exporter's
      // resetTransformSelector can't reach .canvas.style.transform directly.
      if (this.hasAttribute('noscale')) {
        this._canvas.style.transform = 'none';
        if (stage) stage.style.left = '0';
        if (this._overlay) this._overlay.style.marginLeft = '0';
        return;
      }
      const rw = this._railWidth();
      if (stage) stage.style.left = rw + 'px';
      // Overlay is centred on the viewport via left:50% + translate(-50%);
      // marginLeft shifts the centre by rw/2 so it lands in the middle of
      // the [rw, innerWidth] stage region.
      if (this._overlay) this._overlay.style.marginLeft = rw / 2 + 'px';
      const vw = window.innerWidth - rw;
      const vh = window.innerHeight;
      const s = Math.min(vw / this.designWidth, vh / this.designHeight);
      this._canvas.style.transform = `scale(${s})`;
    }
    _onResize() {
      this._fit();
      // Crossing the narrow-viewport breakpoint reveals the rail — rerun the
      // thumbnail scale the same way _setRailWidth does.
      if (!this._scaleRaf) {
        this._scaleRaf = requestAnimationFrame(() => {
          this._scaleRaf = null;
          this._scaleThumbs();
        });
      }
    }
    _onMouseMove() {
      // Keep overlay visible while mouse moves; hide after idle.
      this._flashOverlay();
    }
    _onMessage(e) {
      const d = e.data;
      if (d && typeof d.__omelette_presenting === 'boolean') {
        this._presenting = d.__omelette_presenting;
        if (this._presenting && this._overlay) {
          this._overlay.removeAttribute('data-visible');
          if (this._hideTimer) clearTimeout(this._hideTimer);
        }
        this._syncRailHidden();
        this._closeMenu();
        this._closeConfirm();
        this._fit();
        this._scaleThumbs();
      }
      // Host's Preview segment (ViewerMode='none'): the rail's drag-reorder /
      // right-click skip-delete affordances are editing chrome, so hide it
      // while the user is just looking at the deck. Same hard-hide path as
      // presenting; independent of the user's _railVisible preference so
      // returning to Edit restores whatever they had.
      if (d && typeof d.__omelette_preview_mode === 'boolean') {
        if (d.__omelette_preview_mode === this._previewMode) return;
        this._previewMode = d.__omelette_preview_mode;
        this._syncRailHidden();
        this._closeMenu();
        this._closeConfirm();
        this._fit();
        this._scaleThumbs();
      }
      // Per-viewer show/hide, driven by the TweaksPanel's auto-injected
      // "Thumbnail rail" toggle (or any author script). Independent of
      // whether the Tweaks panel itself is open — closing the panel
      // doesn't change rail visibility. Persists alongside rail width.
      if (d && d.type === '__deck_rail_visible' && typeof d.on === 'boolean') {
        if (d.on === this._railVisible) return;
        this._railVisible = d.on;
        try {
          localStorage.setItem('deck-stage.railVisible', d.on ? '1' : '0');
        } catch (e) {}
        // Arm the transition, commit it, then flip state — otherwise the
        // browser coalesces both writes and nothing animates on show.
        this.setAttribute('data-rail-anim', '');
        void (this._rail && this._rail.offsetHeight);
        this._syncRailHidden();
        this._fit();
        this._scaleThumbs();
        clearTimeout(this._railAnimTimer);
        this._railAnimTimer = setTimeout(() => this.removeAttribute('data-rail-anim'), 220);
      }
      if (d && d.type === '__omelette_rail_enabled') this._enableRail();
    }
    _syncRailHidden() {
      if (!this._rail) return;
      // data-presenting is the hard hide (display:none) for flag-off,
      // presentation mode, and the host's Preview segment — instant, no
      // transition. data-user-hidden is the soft hide (translateX(-100%))
      // for the viewer's rail toggle, so show/hide slides under
      // :host([data-rail-anim]).
      const hard = !this._railEnabled || this._presenting || this._previewMode;
      if (hard) this._rail.setAttribute('data-presenting', '');else this._rail.removeAttribute('data-presenting');
      if (!this._railVisible) this._rail.setAttribute('data-user-hidden', '');else this._rail.removeAttribute('data-user-hidden');
      // translateX hide leaves thumbs (tabIndex=0) in the tab order —
      // inert keeps them unfocusable while the rail is off-screen.
      this._rail.inert = hard || !this._railVisible;
    }
    _onTap(e) {
      // Touch-only — keyboard + the overlay toolbar cover nav on desktop.
      if (FINE_POINTER_MQ.matches) return;
      // Only taps that land on the stage (slide content or letterbox); the
      // overlay / rail / menus are siblings with their own click handlers.
      const path = e.composedPath();
      if (!this._stage || !path.includes(this._stage)) return;
      // Let interactive slide content keep the tap. composedPath (not
      // e.target.closest) so we see through open shadow roots — a <button>
      // inside a slide-authored custom element retargets e.target to the
      // host but still appears in the composed path.
      if (e.defaultPrevented) return;
      for (const n of path) {
        if (n === this._stage) break;
        if (n.matches && n.matches(INTERACTIVE_SEL)) return;
      }
      e.preventDefault();
      const rw = this._railWidth();
      const mid = rw + (window.innerWidth - rw) / 2;
      this._advance(e.clientX < mid ? -1 : 1, 'tap');
    }
    _onKey(e) {
      // Ignore when the user is typing.
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      // Confirm dialog swallows nav keys while open; Escape cancels. Enter
      // is left to the focused button's native activation so Tab→Cancel
      // →Enter activates Cancel, not the window-level confirm path.
      if (this._confirm && this._confirm.hasAttribute('data-open')) {
        if (e.key === 'Escape') {
          this._closeConfirm();
          e.preventDefault();
        }
        return;
      }
      if (e.key === 'Escape' && this._menu && this._menu.hasAttribute('data-open')) {
        this._closeMenu();
        e.preventDefault();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key;
      let handled = true;
      if (key === 'ArrowRight' || key === 'PageDown' || key === ' ' || key === 'Spacebar') {
        this._advance(1, 'keyboard');
      } else if (key === 'ArrowLeft' || key === 'PageUp') {
        this._advance(-1, 'keyboard');
      } else if (key === 'Home') {
        this._go(0, 'keyboard');
      } else if (key === 'End') {
        this._go(this._slides.length - 1, 'keyboard');
      } else if (key === 'r' || key === 'R') {
        this._go(0, 'keyboard');
      } else if (/^[0-9]$/.test(key)) {
        // 1..9 jump to that slide; 0 jumps to 10.
        const n = key === '0' ? 9 : parseInt(key, 10) - 1;
        if (n < this._slides.length) this._go(n, 'keyboard');
      } else {
        handled = false;
      }
      if (handled) {
        e.preventDefault();
        this._flashOverlay();
      }
    }
    _go(i, reason = 'api') {
      if (!this._slides.length) return;
      const clamped = Math.max(0, Math.min(this._slides.length - 1, i));
      if (clamped === this._index) {
        this._flashOverlay();
        return;
      }
      this._index = clamped;
      this._applyIndex({
        showOverlay: true,
        broadcast: true,
        reason
      });
    }

    /** Step forward/back skipping any slide marked data-deck-skip. Falls
     *  back to _go's clamp-at-ends behaviour (flash overlay) when there's
     *  nothing further in that direction. */
    _advance(dir, reason) {
      if (!this._slides.length) return;
      let i = this._index + dir;
      while (i >= 0 && i < this._slides.length && this._slides[i].hasAttribute('data-deck-skip')) {
        i += dir;
      }
      if (i < 0 || i >= this._slides.length) {
        this._flashOverlay();
        return;
      }
      this._go(i, reason);
    }

    // ── Thumbnail rail ────────────────────────────────────────────────────
    //
    // Thumbs are keyed by slide element and reused across _renderRail()
    // calls, so a reorder/delete is an O(changed) DOM shuffle instead of an
    // O(N) teardown-and-re-clone. Each thumb starts as a lightweight shell
    // (num + empty frame); the clone is materialized lazily by an
    // IntersectionObserver when the frame scrolls into (or near) view, so
    // only visible-ish slides pay the clone + image-decode cost.

    _renderRail() {
      if (!this._rail || !this._railEnabled) {
        this._thumbs = [];
        return;
      }
      // FLIP: record each *materialized* thumb's top before the reconcile.
      // Off-screen (non-materialized) thumbs don't need the animation and
      // skipping their getBoundingClientRect saves a forced layout per
      // off-screen thumb on large decks.
      const prevTops = new Map();
      (this._thumbs || []).forEach(({
        thumb,
        slide,
        host
      }) => {
        if (host) prevTops.set(slide, thumb.getBoundingClientRect().top);
      });
      const st = this._rail.scrollTop;

      // Reconcile: reuse thumbs that already exist for a slide, create
      // shells for new slides, drop thumbs for removed slides.
      const bySlide = new Map();
      (this._thumbs || []).forEach(t => bySlide.set(t.slide, t));
      const next = [];
      this._slides.forEach(slide => {
        let t = bySlide.get(slide);
        if (t) bySlide.delete(slide);else t = this._makeThumb(slide);
        next.push(t);
      });
      // Orphans — slides removed since last render.
      bySlide.forEach(t => {
        if (this._railObserver) this._railObserver.unobserve(t.frame);
        t.thumb.remove();
      });
      // Put thumbs into document order to match _slides. insertBefore on
      // an already-correctly-placed node is a no-op, so this is cheap
      // when nothing moved.
      next.forEach((t, i) => {
        const want = t.thumb;
        const at = this._rail.children[i];
        if (at !== want) this._rail.insertBefore(want, at || null);
        t.i = i;
        t.num.textContent = String(i + 1);
        if (t.slide.hasAttribute('data-deck-skip')) t.thumb.setAttribute('data-skip', '');else t.thumb.removeAttribute('data-skip');
      });
      this._thumbs = next;
      this._rail.scrollTop = st;
      if (prevTops.size) {
        const moved = [];
        this._thumbs.forEach(({
          thumb,
          slide
        }) => {
          const old = prevTops.get(slide);
          if (old == null) return;
          const dy = old - thumb.getBoundingClientRect().top;
          if (Math.abs(dy) < 1) return;
          thumb.style.transition = 'none';
          thumb.style.transform = `translateY(${dy}px)`;
          moved.push(thumb);
        });
        if (moved.length) {
          // Commit the inverted positions before flipping the transition
          // on — otherwise the browser coalesces both style writes and
          // nothing animates.
          void this._rail.offsetHeight;
          moved.forEach(t => {
            t.style.transition = 'transform 180ms cubic-bezier(.2,.7,.3,1)';
            t.style.transform = '';
          });
          setTimeout(() => moved.forEach(t => {
            t.style.transition = '';
          }), 220);
        }
      }
      requestAnimationFrame(() => this._scaleThumbs());
      this._syncRail(false);
    }

    /** Create a lightweight thumb shell for one slide. The clone is
     *  materialized later by the IntersectionObserver. Event handlers
     *  look up the thumb's *current* index (via _thumbs.indexOf) so the
     *  same element can be reused across reorders. */
    _makeThumb(slide) {
      const thumb = document.createElement('div');
      thumb.className = 'thumb';
      thumb.tabIndex = 0;
      const num = document.createElement('div');
      num.className = 'num';
      const frame = document.createElement('div');
      frame.className = 'frame';
      thumb.append(num, frame);
      const entry = {
        thumb,
        num,
        frame,
        slide,
        clone: null,
        host: null,
        i: -1
      };
      // entry.i is refreshed on every _renderRail reconcile pass, so
      // handlers read the thumb's current position without an O(N) scan.
      const idx = () => entry.i;
      thumb.addEventListener('click', () => this._go(idx(), 'click'));
      // ↑/↓ step through the rail when a thumb has focus. _go clamps at the
      // ends and _applyIndex→_syncRail scrolls the new current thumb into
      // view; we move focus to it (preventScroll — _syncRail already
      // scrolled) so a held key walks the whole list. stopPropagation keeps
      // this out of the window-level _onKey nav handler.
      thumb.addEventListener('keydown', e => {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        e.preventDefault();
        e.stopPropagation();
        this._go(idx() + (e.key === 'ArrowDown' ? 1 : -1), 'keyboard');
        const cur = this._thumbs && this._thumbs[this._index];
        if (cur) cur.thumb.focus({
          preventScroll: true
        });
      });
      thumb.addEventListener('contextmenu', e => {
        e.preventDefault();
        this._openMenu(idx(), e.clientX, e.clientY);
      });
      thumb.draggable = true;
      thumb.addEventListener('dragstart', e => {
        this._dragFrom = idx();
        thumb.setAttribute('data-dragging', '');
        e.dataTransfer.effectAllowed = 'move';
        try {
          e.dataTransfer.setData('text/plain', String(this._dragFrom));
        } catch (err) {}
      });
      thumb.addEventListener('dragend', () => {
        thumb.removeAttribute('data-dragging');
        this._clearDrop();
        this._dragFrom = null;
      });
      thumb.addEventListener('dragover', e => {
        if (this._dragFrom == null) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        const r = thumb.getBoundingClientRect();
        this._setDrop(idx(), e.clientY < r.top + r.height / 2 ? 'before' : 'after');
      });
      thumb.addEventListener('drop', e => {
        if (this._dragFrom == null) return;
        e.preventDefault();
        const i = idx();
        const r = thumb.getBoundingClientRect();
        let to = e.clientY >= r.top + r.height / 2 ? i + 1 : i;
        if (this._dragFrom < to) to--;
        const from = this._dragFrom;
        this._clearDrop();
        this._dragFrom = null;
        if (to !== from) this._moveSlide(from, to);
      });
      if (this._railObserver) this._railObserver.observe(frame);
      frame.__deckThumb = entry;
      return entry;
    }

    /** Lazily build the clone for a thumb that has scrolled into view. */
    _materialize(entry) {
      if (entry.host) return;
      const dw = this.designWidth,
        dh = this.designHeight;
      let clone = entry.slide.cloneNode(true);
      clone.removeAttribute('id');
      clone.removeAttribute('data-deck-active');
      clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
      // Neuter heavy media; replace <video> with its poster so the box
      // keeps a visual. <iframe>/<audio> become empty placeholders.
      clone.querySelectorAll('iframe, audio, object, embed').forEach(el => {
        el.removeAttribute('src');
        el.removeAttribute('srcdoc');
        el.removeAttribute('data');
        el.innerHTML = '';
      });
      clone.querySelectorAll('video').forEach(el => {
        if (!el.poster) {
          el.removeAttribute('src');
          el.innerHTML = '';
          return;
        }
        const img = document.createElement('img');
        img.src = el.poster;
        img.alt = '';
        img.style.cssText = el.style.cssText + ';object-fit:cover;width:100%;height:100%;';
        img.className = el.className;
        el.replaceWith(img);
      });
      // Images: defer decode and let the browser pick the smallest
      // srcset candidate for the ~140px thumb. Same-URL clones reuse the
      // slide's decoded bitmap (URL-keyed cache), so the remaining cost
      // is paint/composite — lazy+async keeps that off the main thread.
      clone.querySelectorAll('img').forEach(el => {
        el.loading = 'lazy';
        el.decoding = 'async';
        if (el.srcset) el.sizes = (this._railPx || 188) + 'px';
      });
      // Custom elements inside the slide would have their
      // connectedCallback fire when the clone is appended. Replace them
      // with inert boxes so a component-heavy deck doesn't run N copies
      // of each component's mount logic in the rail. Children are
      // preserved so layout-wrapper elements (<my-column><h2>…</h2>)
      // still show their authored content; the querySelectorAll NodeList
      // is static, so nested custom elements in the moved subtree are
      // still visited on later iterations.
      const neuter = el => {
        const box = document.createElement('div');
        box.style.cssText = (el.getAttribute('style') || '') + ';background:rgba(0,0,0,0.06);border:1px dashed rgba(0,0,0,0.15);';
        box.className = el.className;
        // Preserve theming/i18n hooks so [data-*] / :lang() / [dir]
        // descendant selectors still match the neutered root.
        for (const a of el.attributes) {
          const n = a.name;
          if (n.startsWith('data-') || n.startsWith('aria-') || n === 'lang' || n === 'dir' || n === 'role' || n === 'title') {
            box.setAttribute(n, a.value);
          }
        }
        while (el.firstChild) box.appendChild(el.firstChild);
        return box;
      };
      // querySelectorAll('*') returns descendants only — a custom-element
      // slide root (<my-slide>…</my-slide>) would slip through and upgrade
      // on append. Swap the root first.
      if (clone.tagName.includes('-')) clone = neuter(clone);
      clone.querySelectorAll('*').forEach(el => {
        if (el.tagName.includes('-')) el.replaceWith(neuter(el));
      });
      clone.style.cssText += ';position:absolute;top:0;left:0;transform-origin:0 0;' + 'pointer-events:none;width:' + dw + 'px;height:' + dh + 'px;' + 'box-sizing:border-box;overflow:hidden;visibility:visible;opacity:1;';
      const host = document.createElement('div');
      host.style.cssText = 'position:absolute;inset:0;';
      this._syncThumbHostAttrs(host);
      const sr = host.attachShadow({
        mode: 'open'
      });
      if (this._adoptedSheet) sr.adoptedStyleSheets = [this._adoptedSheet];else {
        const st = document.createElement('style');
        st.textContent = this._authorCss || '';
        sr.appendChild(st);
      }
      sr.appendChild(clone);
      entry.frame.appendChild(host);
      entry.host = host;
      entry.clone = clone;
      if (this._thumbScale) clone.style.transform = 'scale(' + this._thumbScale + ')';
      // Once materialized the IO callback is a no-op early-return —
      // unobserve so scroll doesn't keep firing it.
      if (this._railObserver) this._railObserver.unobserve(entry.frame);
    }

    /** Re-clone a single thumb (live-update path). No-op if the thumb
     *  hasn't been materialized yet — it'll pick up current content when
     *  it scrolls into view. */
    _refreshThumb(slide) {
      const entry = (this._thumbs || []).find(t => t.slide === slide);
      if (!entry || !entry.host) return;
      entry.host.remove();
      entry.host = entry.clone = null;
      this._materialize(entry);
    }
    _scaleThumbs() {
      if (!this._thumbs || !this._thumbs.length) return;
      // Every frame is the same width; if it reads 0 the rail is
      // display:none (noscale / no-rail / presenting / print) — leave the
      // clones as-is and re-run when the rail is revealed.
      const fw = this._thumbs[0].frame.offsetWidth;
      if (!fw) return;
      this._thumbScale = fw / this.designWidth;
      this._thumbs.forEach(({
        clone
      }) => {
        if (clone) clone.style.transform = 'scale(' + this._thumbScale + ')';
      });
    }
    _setDrop(i, where) {
      // dragover fires at pointer-event rate; touch only the previous
      // and new target rather than sweeping all N thumbs.
      const t = this._thumbs && this._thumbs[i];
      if (this._dropOn && this._dropOn !== t) {
        this._dropOn.thumb.removeAttribute('data-drop');
      }
      if (t) t.thumb.setAttribute('data-drop', where);
      this._dropOn = t || null;
    }
    _clearDrop() {
      if (this._dropOn) this._dropOn.thumb.removeAttribute('data-drop');
      this._dropOn = null;
    }
    _syncRail(follow) {
      if (!this._thumbs) return;
      this._thumbs.forEach(({
        thumb
      }, i) => {
        if (i === this._index) {
          thumb.setAttribute('data-current', '');
          if (follow && typeof thumb.scrollIntoView === 'function') {
            thumb.scrollIntoView({
              block: 'nearest'
            });
          }
        } else {
          thumb.removeAttribute('data-current');
        }
      });
    }
    _openMenu(i, x, y) {
      if (!this._menu) return;
      this._menuIndex = i;
      const slide = this._slides[i];
      const skip = slide && slide.hasAttribute('data-deck-skip');
      this._menu.querySelector('[data-act="skip"]').textContent = skip ? 'Unskip slide' : 'Skip slide';
      this._menu.querySelector('[data-act="up"]').disabled = i <= 0;
      this._menu.querySelector('[data-act="down"]').disabled = i >= this._slides.length - 1;
      this._menu.querySelector('[data-act="delete"]').disabled = this._slides.length <= 1;
      // Place, then clamp to viewport after it's measurable.
      this._menu.style.left = x + 'px';
      this._menu.style.top = y + 'px';
      this._menu.setAttribute('data-open', '');
      const r = this._menu.getBoundingClientRect();
      const nx = Math.min(x, window.innerWidth - r.width - 4);
      const ny = Math.min(y, window.innerHeight - r.height - 4);
      this._menu.style.left = Math.max(4, nx) + 'px';
      this._menu.style.top = Math.max(4, ny) + 'px';
    }
    _closeMenu() {
      if (this._menu) this._menu.removeAttribute('data-open');
      this._menuIndex = -1;
    }
    _openConfirm(i) {
      if (!this._confirm) return;
      this._confirmIndex = i;
      this._confirm.querySelector('.title').textContent = 'Delete slide ' + (i + 1) + '?';
      this._confirm.setAttribute('data-open', '');
      const btn = this._confirm.querySelector('.danger');
      if (btn && btn.focus) btn.focus();
    }
    _closeConfirm() {
      if (this._confirm) this._confirm.removeAttribute('data-open');
      this._confirmIndex = -1;
    }
    _emitDeckChange(detail) {
      this.dispatchEvent(new CustomEvent('deckchange', {
        detail,
        bubbles: true,
        composed: true
      }));
    }
    _deleteSlide(i) {
      const slide = this._slides[i];
      if (!slide || this._slides.length <= 1) return;
      const wasCurrent = i === this._index;
      if (i < this._index || wasCurrent && i === this._slides.length - 1) this._index--;
      this._squelchSlotChange = true;
      slide.remove();
      this._emitDeckChange({
        action: 'delete',
        from: i,
        slide
      });
      this._collectSlides();
      this._applyIndex({
        showOverlay: true,
        broadcast: true,
        reason: 'mutation'
      });
    }
    _toggleSkip(i) {
      const slide = this._slides[i];
      if (!slide) return;
      const on = !slide.hasAttribute('data-deck-skip');
      if (on) slide.setAttribute('data-deck-skip', '');else slide.removeAttribute('data-deck-skip');
      if (this._thumbs && this._thumbs[i]) {
        if (on) this._thumbs[i].thumb.setAttribute('data-skip', '');else this._thumbs[i].thumb.removeAttribute('data-skip');
      }
      this._markLastVisible();
      this._emitDeckChange({
        action: on ? 'skip' : 'unskip',
        from: i,
        slide
      });
      // Re-broadcast so the presenter popup's prev/next thumbnails re-pick
      // the nearest non-skipped slide without waiting for a nav event.
      try {
        window.postMessage({
          slideIndexChanged: this._index,
          deckTotal: this._slides.length,
          deckSkipped: this._skippedIndices()
        }, '*');
      } catch (e) {}
    }
    _skippedIndices() {
      const out = [];
      for (let i = 0; i < this._slides.length; i++) {
        if (this._slides[i].hasAttribute('data-deck-skip')) out.push(i);
      }
      return out;
    }
    _moveSlide(i, j) {
      if (j < 0 || j >= this._slides.length || j === i) return;
      const slide = this._slides[i];
      const ref = j < i ? this._slides[j] : this._slides[j].nextSibling;
      // Track the active slide across the reorder so the same content
      // stays on screen.
      const cur = this._index;
      if (cur === i) this._index = j;else if (i < cur && j >= cur) this._index = cur - 1;else if (i > cur && j <= cur) this._index = cur + 1;
      this._squelchSlotChange = true;
      this.insertBefore(slide, ref);
      this._emitDeckChange({
        action: 'move',
        from: i,
        to: j,
        slide
      });
      this._collectSlides();
      this._applyIndex({
        showOverlay: false,
        broadcast: true,
        reason: 'mutation'
      });
    }

    // Public API ------------------------------------------------------------

    /** Current slide index (0-based). */
    get index() {
      return this._index;
    }
    /** Total slide count. */
    get length() {
      return this._slides.length;
    }
    /** Programmatically navigate. */
    goTo(i) {
      this._go(i, 'api');
    }
    next() {
      this._advance(1, 'api');
    }
    prev() {
      this._advance(-1, 'api');
    }
    reset() {
      this._go(0, 'api');
    }
  }
  if (!customElements.get('deck-stage')) {
    customElements.define('deck-stage', DeckStage);
  }
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "slides/deck-stage.js", error: String((e && e.message) || e) }); }

// ui_kits/components/Buttons.jsx
try { (() => {
/* WLC UI Kit — Buttons */
function WLCButton({
  variant = "primary",
  size = "md",
  icon,
  children,
  onClick
}) {
  const base = {
    fontFamily: "var(--font-sans)",
    fontWeight: 600,
    border: "none",
    cursor: "pointer",
    borderRadius: 999,
    display: "inline-flex",
    alignItems: "center",
    gap: 9,
    transition: "transform .16s ease, box-shadow .16s ease, background .16s ease",
    fontSize: size === "sm" ? 13 : size === "lg" ? 18 : 15,
    padding: size === "sm" ? "9px 18px" : size === "lg" ? "16px 30px" : "13px 24px"
  };
  const variants = {
    primary: {
      background: "var(--wlc-imperial-red)",
      color: "#fff",
      boxShadow: "var(--shadow-pop)"
    },
    secondary: {
      background: "transparent",
      color: "var(--wlc-space-cadet)",
      border: "1.5px solid var(--wlc-space-cadet)"
    },
    yellow: {
      background: "var(--wlc-chinese-yellow)",
      color: "var(--wlc-space-cadet)"
    },
    blue: {
      background: "var(--wlc-green-blue)",
      color: "#fff",
      boxShadow: "var(--shadow-md)"
    },
    ghost: {
      background: "transparent",
      color: "var(--wlc-green-blue)",
      padding: "9px 10px"
    }
  };
  const [hover, setHover] = React.useState(false);
  const [press, setPress] = React.useState(false);
  const lift = variant === "secondary" || variant === "ghost" ? {} : {
    transform: press ? "scale(0.97)" : hover ? "translateY(-2px)" : "none"
  };
  const iconColor = variant === "primary" || variant === "blue" ? "#fff" : variant === "yellow" ? "var(--wlc-space-cadet)" : "var(--wlc-green-blue)";
  return /*#__PURE__*/React.createElement("button", {
    onClick: onClick,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => {
      setHover(false);
      setPress(false);
    },
    onMouseDown: () => setPress(true),
    onMouseUp: () => setPress(false),
    style: {
      ...base,
      ...variants[variant],
      ...lift
    }
  }, icon && /*#__PURE__*/React.createElement(WLCIcon, {
    name: icon,
    size: size === "sm" ? 15 : 18,
    color: iconColor
  }), children);
}
Object.assign(window, {
  WLCButton
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/components/Buttons.jsx", error: String((e && e.message) || e) }); }

// ui_kits/components/Cards.jsx
try { (() => {
/* WLC UI Kit — Tour card (the signature product card) */
function WLCTourCard({
  eyebrow,
  title,
  meta,
  price,
  priceNote,
  icon = "silhueta-andes",
  headerColor = "var(--wlc-green-blue)",
  badge,
  onReserve
}) {
  const [hover, setHover] = React.useState(false);
  return /*#__PURE__*/React.createElement("div", {
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      background: "var(--surface)",
      borderRadius: 20,
      overflow: "hidden",
      boxShadow: hover ? "var(--shadow-lg)" : "var(--shadow-md)",
      transform: hover ? "translateY(-4px)" : "none",
      transition: "transform .2s ease, box-shadow .2s ease",
      width: 280,
      display: "flex",
      flexDirection: "column"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: 116,
      background: headerColor,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative"
    }
  }, /*#__PURE__*/React.createElement(WLCIcon, {
    name: icon,
    size: 62,
    color: "#fff"
  }), badge && /*#__PURE__*/React.createElement("span", {
    style: {
      position: "absolute",
      top: 12,
      right: 12,
      background: "var(--wlc-chinese-yellow)",
      color: "var(--wlc-space-cadet)",
      fontSize: 11,
      fontWeight: 700,
      padding: "5px 11px",
      borderRadius: 999
    }
  }, badge)), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "16px 18px 18px",
      display: "flex",
      flexDirection: "column",
      gap: 4
    }
  }, /*#__PURE__*/React.createElement(Eyebrow, null, eyebrow), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontWeight: 700,
      fontSize: 21,
      color: "var(--fg1)",
      lineHeight: 1.1
    }
  }, title), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--fg2)",
      marginTop: 2
    }
  }, meta), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "baseline",
      gap: 8,
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-numeral)",
      fontSize: 28,
      color: "var(--wlc-green-blue)"
    }
  }, price), priceNote && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: "var(--fg3)"
    }
  }, priceNote)), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 14
    }
  }, /*#__PURE__*/React.createElement(WLCButton, {
    variant: "primary",
    size: "sm",
    onClick: onReserve
  }, "Reservar"))));
}
Object.assign(window, {
  WLCTourCard
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/components/Cards.jsx", error: String((e && e.message) || e) }); }

// ui_kits/components/Chips.jsx
try { (() => {
/* WLC UI Kit — Chips & Tags */
function WLCChip({
  tone = "outline",
  icon,
  children
}) {
  const tones = {
    yellow: {
      background: "var(--wlc-chinese-yellow)",
      color: "var(--wlc-space-cadet)"
    },
    powder: {
      background: "var(--wlc-powder-blue)",
      color: "var(--wlc-space-cadet)"
    },
    red: {
      background: "var(--wlc-imperial-red)",
      color: "#fff"
    },
    skob: {
      background: "var(--wlc-skobeloff)",
      color: "#fff"
    },
    midnight: {
      background: "var(--wlc-midnight)",
      color: "#fff"
    },
    blue: {
      background: "var(--wlc-green-blue)",
      color: "#fff"
    },
    outline: {
      background: "transparent",
      color: "var(--fg1)",
      border: "1.5px solid var(--border)"
    }
  };
  const iconColor = tone === "yellow" || tone === "powder" || tone === "outline" ? "var(--wlc-space-cadet)" : "#fff";
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 7,
      borderRadius: 999,
      padding: "8px 15px",
      fontSize: 13,
      fontWeight: 600,
      fontFamily: "var(--font-sans)",
      ...tones[tone]
    }
  }, icon && /*#__PURE__*/React.createElement(WLCIcon, {
    name: icon,
    size: 14,
    color: iconColor
  }), children);
}
Object.assign(window, {
  WLCChip
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/components/Chips.jsx", error: String((e && e.message) || e) }); }

// ui_kits/components/Foundations.jsx
try { (() => {
/* WLC UI Kit — shared React helpers (icons, elements, sizing).
   Requires window.WLC from ../../wlc-icons.js loaded first. */

// Single-color brand icon. `color` recolors it; `size` in px.
function WLCIcon({
  name,
  color = "var(--wlc-space-cadet)",
  size = 24,
  style = {}
}) {
  return /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      display: "inline-flex",
      width: size,
      height: size,
      color,
      lineHeight: 0,
      ...style
    },
    dangerouslySetInnerHTML: {
      __html: window.WLC ? WLC.icon(name) : ""
    }
  });
}

// Multi-color decorative element. Wrap in .wlc-art (palette from colors_and_type.css).
function WLCArt({
  name,
  width = 120,
  height,
  onDark = false,
  style = {}
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: "wlc-art" + (onDark ? " on-dark" : ""),
    "aria-hidden": "true",
    style: {
      width,
      height: height || "auto",
      display: "inline-block",
      ...style
    },
    dangerouslySetInnerHTML: {
      __html: window.WLC ? WLC.element(name) : ""
    }
  });
}

// Tiny eyebrow label — the only uppercase role.
function Eyebrow({
  children,
  color = "var(--accent)",
  style = {}
}) {
  return /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontWeight: 700,
      fontSize: 11,
      letterSpacing: "0.16em",
      textTransform: "uppercase",
      color,
      ...style
    }
  }, children);
}
Object.assign(window, {
  WLCIcon,
  WLCArt,
  Eyebrow
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/components/Foundations.jsx", error: String((e && e.message) || e) }); }

// ui_kits/components/Stats.jsx
try { (() => {
/* WLC UI Kit — Big stat block & seal/badge */
function WLCStat({
  value,
  label,
  color = "var(--wlc-chinese-yellow)",
  icon
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 4
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10
    }
  }, icon && /*#__PURE__*/React.createElement(WLCIcon, {
    name: icon,
    size: 30,
    color: color
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-numeral)",
      fontSize: 56,
      lineHeight: 0.9,
      color
    }
  }, value)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontWeight: 500,
      fontSize: 14,
      color: "var(--fg2)",
      maxWidth: 200
    }
  }, label));
}
function WLCSeal({
  title,
  sub,
  icon = "silhueta-andes",
  bg = "var(--wlc-chinese-yellow)",
  fg = "var(--wlc-space-cadet)",
  size = 130
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: size,
      height: size,
      borderRadius: "50%",
      background: bg,
      color: fg,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      boxShadow: "var(--shadow-md)",
      padding: 10
    }
  }, /*#__PURE__*/React.createElement(WLCIcon, {
    name: icon,
    size: 32,
    color: fg,
    style: {
      marginBottom: 6
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-stamp)",
      fontSize: 18,
      lineHeight: 0.95
    }
  }, title), sub && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 9,
      letterSpacing: "0.1em",
      textTransform: "uppercase",
      fontWeight: 700,
      marginTop: 5,
      opacity: 0.85
    }
  }, sub));
}
Object.assign(window, {
  WLCStat,
  WLCSeal
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/components/Stats.jsx", error: String((e && e.message) || e) }); }

// wlc-icons.js
try { (() => {
/* ============================================================
   WLC inline-SVG library — icons + decorative elements.
   ICONS  : single-color silhouettes. Color follows CSS `color`
            (fill=currentColor). e.g. el.style.color = '#E74041'.
   ELEMENTS: multi-layer flat illustrations. Wrap in a .wlc-art
            container (palette defined in colors_and_type.css) so
            each layer class (.cls-1..10) gets a brand color.
   Usage (vanilla):
     box.innerHTML = WLC.icon('cactus'); box.style.color='#027071';
     artBox.className='wlc-art'; artBox.innerHTML = WLC.element('shuttle-van');
   ============================================================ */
window.WLC_ICONS = {
  "araucaria-vermelha": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 158.42 340.53\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M144.85,210.61c17.41-23.1,13.41-49.24,12.6-54-4.49-.5-32.18-3.12-54.89,17.1A67.09,67.09,0,0,0,82.71,205.5V162.72c9.54.41,42-.38,62.14-27.17,17.41-23.11,13.41-49.25,12.6-54-4.49-.5-32.18-3.12-54.89,17.1a67.09,67.09,0,0,0-19.85,31.78V109.78c7.53-7.06,28.8-30.23,24.23-62.69C102.91,18.44,81.6,2.78,77.67,0c-3.53,2.82-25,20.55-26.73,50.91-1.72,29.67,16.6,49.89,25.15,57.64v23.19A67.39,67.39,0,0,0,55.86,98.65C33.15,78.43,5.46,81.05,1,81.55c-.81,4.75-4.81,30.89,12.6,54C34,162.7,67.06,163.14,76.09,162.71v44.1a67.35,67.35,0,0,0-20.23-33.09C33.15,153.5,5.46,156.12,1,156.62c-.81,4.75-4.81,30.89,12.6,54,20.45,27.16,53.49,27.6,62.52,27.16v43a67.39,67.39,0,0,0-20.23-33.09C33.15,227.46,5.46,230.08,1,230.58c-.81,4.75-4.81,30.89,12.6,54C34,311.73,67.06,312.17,76.09,311.74v28.79h6.62V311.75c9.54.41,42-.38,62.14-27.17,17.41-23.11,13.41-49.25,12.6-54-4.49-.5-32.18-3.12-54.89,17.1a67.09,67.09,0,0,0-19.85,31.78V237.79C92.25,238.19,124.67,237.41,144.85,210.61Z\"></path></g></g></svg>",
  "arvore-pinheiro": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 98.8 139.21\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M83.9,10.65,82.33,0,73.06,13.13q-4,22.77-7.93,45.54L12.81,55.78,0,71.92l13.8.55q-2.66,20.39-5.32,40.78l6.49,26h5.25V112.79L34.28,96H55.76l3.85,16.26,6.81,27h6.64l-2.93-26,15-37.7L81.69,28.31,98.8,24.45v-5Z\"></path></g></g></svg>",
  "bandeira-mastro": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 50.23 153.71\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M36.78,48.49q-2.61-15.5-5.21-31l3.94-5.83c-2.88-2.5-5.39-4.39-7.24-5.7,0,0-1.73-1.23-9.1-5.95h0L13.45,8.15l6.86,8.23q-3,16.56-6.11,33.13C12,51.12,2.06,59.75,0,61.94c0,29.76,1,91.77,2.43,91.77l45.33-7,2.47-79.88q-2.74-3.66-5.49-7.41Q40.69,54,36.78,48.49Z\"></path></g></g></svg>",
  "bandeirinha": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128.63 175.72\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M0,175.72l92.26-27.08,36.37-61.18q-4.25-26.77-8.5-53.55L86.61,30l7,65.42L67,134.72,16.63,153.37Z\"></path><path d=\"M71.11,4.24,99.29,28.07l11.4,1.55L77.09,0Z\"></path></g></g></svg>",
  "binoculos": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 199.01 115.4\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M77.78,24.34c38.64,34.41,31.9,85.13,31.32,89-2.84.31-57.84,5.38-90.21-37.59C-5.35,43.54.22,7.15,1.35.53,7.6-.16,46.16-3.81,77.78,24.34Z\"></path><path d=\"M181.53,92.33c-24.72,27.76-61.15,22.91-63.9,22.5-.22-2-3.86-41.55,27-64.8,23.11-17.4,49.25-13.41,54-12.6C199.13,41.92,201.75,69.62,181.53,92.33Z\"></path></g></g></svg>",
  "cactus": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 185.92 398.81\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M184,64.61a6.67,6.67,0,0,0-2.22-1.54c-.78-.33-1.61-.5-2.41-.76A3.65,3.65,0,0,1,177,60.66c-.43-.82-.45-1.81-.91-2.62-.72-1.27-3.46-2-2.62-3.78.39-.85,1.21-1.41,1.63-2.24a4,4,0,0,0,.34-2.39,6.43,6.43,0,0,0-3.31-4.33c-.41-.26-.85-.47-1.28-.7a1.9,1.9,0,0,1-.52-.37c-.32-.39-.14-.79-.11-1.23a2,2,0,0,0-.79-1.6c-.57-.53-1.37-1.1-1.24-2a3.79,3.79,0,0,1,1.17-1.79,4.71,4.71,0,0,0,1.1-1.55,2.36,2.36,0,0,0-.24-1.92c-.48-1-1.08-1.94,0-2.79a5.41,5.41,0,0,1,3.18-1.05c.64-.06,1.4-.2,1.64-.9s-.3-1.65-.68-2.27a18.19,18.19,0,0,0-3.27-3.63,20.68,20.68,0,0,1-3.42-3.64,7.23,7.23,0,0,1-1-2.32,19.92,19.92,0,0,1-.29-3.45,6.49,6.49,0,0,0-2-4.66A8.86,8.86,0,0,0,161.9,7.9a31.19,31.19,0,0,0-4.7-2.57c-2.46-1-5.12-.81-7.68-1.34-4.3-.9-7.87-4.35-12.46-4a5.76,5.76,0,0,0-4.64,2.61c-1.56.4-1.91.91-1.78,2.64A4.45,4.45,0,0,1,127.82,10l-.27.1a4.48,4.48,0,0,0-3.09,4.39c0,.18,0,.35,0,.53,0,1.86-.11,3.72-.15,5.58a5.23,5.23,0,0,0,.1,1.18c.22,1,.51,2,.69,3.05a19.26,19.26,0,0,1,.29,2.62,26.31,26.31,0,0,1,0,3.32c-.24,3.37-.83,6.75-.73,10.11.07,2.43,1,4.83-.69,7a1.77,1.77,0,0,0-.19.71c-.6,2.89-1.39,5.75-1.73,8.67A8.08,8.08,0,0,1,119,62.75c-.53.47-1,2-.65,2.37,1.25,1.61,1,3,.54,4.87a37.36,37.36,0,0,0-1.16,13.9,4.5,4.5,0,0,1-1.58,4.17,4.82,4.82,0,0,0-1.52,4.31c.21,3.06.3,6.21-1.35,9-1.55,2.64-2.68,5.33-1.87,8.52.1.38-.68,1-1.15,1.49-.32.31-1,.36-1.17.69-.71,1.77-2.17,3.28-1.78,5.43a3.22,3.22,0,0,1-1.59,3.34c-1.72,1.22-2,2.79-1.59,4.86a37.89,37.89,0,0,1,.72,7.88,5.47,5.47,0,0,1-2.9,5.06,3.18,3.18,0,0,0-1.62,2c-.27,3.07-.27,6.16-.35,9.25a2.17,2.17,0,0,0,.25,1,7.79,7.79,0,0,1,.43,5.44,4.53,4.53,0,0,0-.06,2.72c1.32,2.28.19,4.08-.81,5.92-.54,1-1.52,1.76-1.87,2.77s-.79,2.69-.35,3.66c.79,1.73,0,2.68-.9,3.78a9.19,9.19,0,0,1-.95.92c-1.62,1.46-2.77,3.1-2.48,5.47a11.77,11.77,0,0,1-.07,2.65,2.74,2.74,0,0,1-.48,1.32c-1.22,1.59-2.55,3.08-3.73,4.69A22.41,22.41,0,0,0,86,195c-.5,1.28-.6,2.6-1.91,3.44A2.08,2.08,0,0,0,83.5,200,6.53,6.53,0,0,1,81,204.83a4.56,4.56,0,0,0-1.54,2.91c-.38,2.1-.93,2.56-3,2.47a1.76,1.76,0,0,0-2,1.11,6.58,6.58,0,0,0,.16,5.81,4.11,4.11,0,0,1-.06,4.3,1.65,1.65,0,0,0-.31,1.19c.62,1.89,1.32,3.76,2,5.62.34.9,1.21,1.93,1,2.65-.72,2.5-1.28,5.22-4,6.48-.56.25-1.27.66-1.44,1.16-.6,1.74-1,3.57-1.5,5.34a4.15,4.15,0,0,1-.93,1.82c-1.38,1.35-2.25,2.47-.87,4.85a5.38,5.38,0,0,1,.29,1.1,5.7,5.7,0,0,0,.71,1.89c1.47,1.75,1.18,3.25-1,3.89a3.42,3.42,0,0,0-2.52,2,9.42,9.42,0,0,0-.8,3.55,9.29,9.29,0,0,1-2.07,6.68,2.31,2.31,0,0,0-.24,2.07c.81,1.5,2.52.35,3.73.94.17.09.76-.69,1.15-1.09,0-.05,0-.21,0-.28a7.69,7.69,0,0,1,1-1.24,8.9,8.9,0,0,1,1.39-.78c-.17-.55-.32-1-.47-1.46l.49,0c0-.57.29-1.43,0-1.67-1.15-1-.83-2-.13-3,1.08-1.57,2-3.15,1.77-5.2-.16-1.32.57-1.81,1.85-1.87a3.19,3.19,0,0,0,2.08-.73,3.11,3.11,0,0,1,3.56-.91,8.67,8.67,0,0,1,2,1.47l-1.37,1.61-.48-.06c.26.56.37,1.29.8,1.64,2.12,1.71,2,3.19-.32,4.59a7.14,7.14,0,0,1-1,.64c-1.34.5-1.41,1.51-1.33,2.74a4.1,4.1,0,0,1-.46,2.15,22,22,0,0,1-2.12,3,1.08,1.08,0,0,0,.08,1.73c1,1,.57,3.57-.53,4.31l-2.4,1.64,2.84,2.74-1.17.25c-3.15.71-4,2.22-2.84,5.3a1.3,1.3,0,0,1,0,.85c-.51,1.37-1,2.76-2.51,3.4-1.32.55-2.11,1.34-1.13,2.86a1.59,1.59,0,0,1,.1,1c-.1.86-.35,1.71-.37,2.57a3.61,3.61,0,0,1-1.78,3.09c-.43-.62-1.12-1.17-1.15-1.76a5.83,5.83,0,0,0-1.35-3c-.64-.94-1.11-2-1.81-3.29L60,293.5a8.2,8.2,0,0,0-.86,2.08c-.14,1.22-.82,1.36-1.81,1.34s-1.9.11-3,.18A2.68,2.68,0,0,1,53,300.6a19.71,19.71,0,0,0-2.58,1.57c-.43.36-.52,1.11-.77,1.68.59.06,1.18.14,1.76.19s1.51-.16,1.66.11c.77,1.37,2.23,1.46,3.4,2a2.13,2.13,0,0,0,1.55.08c2.08-.73,3.72.12,4.13,2.23.33,1.7-.14,2.27-1.85,2.16-1.15-.08-1.64.42-1.43,1.57.06.31.14.62.21.93l-1.59.51c-.14,2.09-.14,2.14,1.71,2.26s3.58.1,5.37.17c2.81.11,3.35,1,2.05,3.93a16.75,16.75,0,0,1-2.51-1.14c-1.9-1.26-3.78-2-6.17-.21,1.05.89,2,1.7,3,2.54.22.2.48.47.49.72s-.35.66-.46.64c-1.64-.4-2,1.18-3,1.84a14.86,14.86,0,0,1-1.74.87,1.42,1.42,0,0,1,0-1,3.91,3.91,0,0,0-1-4.76c-.35-.3-.79-1-.67-1.27.57-1.29-.69-1.69-1-2.51a13.09,13.09,0,0,0-1.8.89c-.73.5-1.15,1.47-2.4.75-.82-.46-2,.84-1.46,1.64.78,1.27.05,1.88-.76,2.59-.24.2-.57.63-.5.82.16.41.49,1,.85,1.05,1.42.37,2.89.53,4.31.88.4.1.95.6,1,.93a3.63,3.63,0,0,1-.51,1.89c-.14.22-.86.23-1.25.12a24.09,24.09,0,0,1-2.29-1c-.83-.36-1.28-.09-1.38.77l3.15,2c-.6.8-1.07,1.41-1.52,2-.65.9-1.66,1.77-.11,2.92l-2.36.71,1.87,3a6.05,6.05,0,0,0-.71,6.43c.38-.49.78-.77.86-1.12.51-2.24,2.51-3.14,3.94-4.54.55-.55,2.6-.32,2.89.34a1.71,1.71,0,0,1-.63,2.42c-.4.24-1,.67-1,1,.06,1.72-1.18,2.73-2,4,0,.07,0,.19,0,.34l1,.67c1.29-1.27,2.5-1.84,3.29-1.24a10.33,10.33,0,0,1,4.12,6.13c.19.93-.12,1.93,1,2.49a1.17,1.17,0,0,1,.4,1c-.22,1.74-.51,3.47-.79,5.27l-2-.08c-.71,2.25-.7,2.21,1.33,3.1.4.17.62.77.93,1.17a4.15,4.15,0,0,1-1.47.24,21.74,21.74,0,0,1-2.59-.85c-.3.84-.51,1.42-.79,2.18l2.41.76c1.61.53,2.2,1.54,1.58,3.15a1.59,1.59,0,0,0,.59,2,3,3,0,0,1,1.32,2.47c0,.85.49,1.24,1.4,1.33,2.62.26,5.25.67,7.31-1.43a3.2,3.2,0,0,1,1,4.27,1.61,1.61,0,0,0,0,1.34c.75,1,1.63,1.93,2.45,2.87a11.23,11.23,0,0,1,2.94-.33c2,.3,3,1.83,3.51,3.69.32,1.14,2,1.76,2.57.88,1.11-1.63,2.76-1,4.28-1.57.28,3.32,2.38,4.49,5.1,4.89,1.12.16,2.25.33,3.38.42a34.14,34.14,0,0,0,6.93,2.43c2.85.59,5.78.46,8.66.74a49.69,49.69,0,0,1,8.95,1.67c1.4.39,2.79.84,4.15,1.36a13,13,0,0,0,3.9,1.14,11.69,11.69,0,0,0,4-.74l.52-.09c1.12-.18,2.29-.3,3.41-.58l.23,0a.13.13,0,0,0,.17-.13l.33-.1a6.81,6.81,0,0,0,4.21-5.23,9,9,0,0,0-1.36-6.82,29.6,29.6,0,0,1-1.9-3,10.81,10.81,0,0,1-.67-4.22c-.32-4.46-4.16-7.57-8-9.2-1.88-.81-4.51-1.22-5.64-3.14-.6-1-.47-2.3-1.2-3.3a5.39,5.39,0,0,0-2.25-1.69c-5.33-2.31-12.11.68-16.89-3.24h.09c.22,0,.13-.33-.08-.31a1.63,1.63,0,0,1-.38,0l-.12,0a2.17,2.17,0,0,1-1.51-1.15c-.49-.93-.06-1.6.3-2.46a3.39,3.39,0,0,0-.84-3.5c-2.23-2.52-6.3-1.74-8.51-4.31-1.27-1.49-.85-3.39.26-4.84a25.27,25.27,0,0,1,3.82-3.33,8.21,8.21,0,0,0,1.48-1.63,9,9,0,0,0,.92-2.13,6.48,6.48,0,0,1,1.27-2.37,15.78,15.78,0,0,1,1.74-1.52,8.39,8.39,0,0,0,1.75-1.77,10.12,10.12,0,0,0,1.13-2.51c.72-2.17,1.42-4.35,2.13-6.52a.15.15,0,0,0,0-.16c2.06-3.38,4.1-6.91,4.14-11a12.55,12.55,0,0,1,.18-2.74,3.22,3.22,0,0,1,1.76-2.19,5.13,5.13,0,0,0,1.87-1.38,4.27,4.27,0,0,0,.66-2.14c.06-.87,0-1.73,0-2.6a3.18,3.18,0,0,1,.32-1.52c.3-.5.82-.64,1.3-.91,1.27-.73,1.19-2.35.56-3.5-.89-1.65-2.82-2.42-3.49-4.24s-.14-3.86.22-5.7a15.31,15.31,0,0,0,.38-3,12.64,12.64,0,0,0-.54-3.28c-.54-2-1.15-4.67.61-6.31.16-.14-.08-.35-.23-.23a12.06,12.06,0,0,0,.76-4.67c-.14-1.47-1-2.73-1.2-4.17-.28-1.64.69-2.94,1.25-4.39a14.23,14.23,0,0,0,.46-4.51c.16-3,2.34-4.84,3.66-7.3a10.6,10.6,0,0,0,1-3.53,6.58,6.58,0,0,1,.51-1.91,3,3,0,0,1,1.75-1.49,7.51,7.51,0,0,0,3.42-2.26c2.27-2.85,1-7.41.75-10.73a25.33,25.33,0,0,1-.22-4.6,17.19,17.19,0,0,1,4.54-9.7,15.84,15.84,0,0,1,2-1.77,17.54,17.54,0,0,0,2.17-1.66c1.24-1.26,1.33-3,1.18-4.68-.17-1.91-.52-3.77.08-5.65a8.6,8.6,0,0,1,3.55-4.44,8.6,8.6,0,0,0,2.19-2,7.43,7.43,0,0,0,1.06-2.43,16.19,16.19,0,0,0,.35-4.71,5.64,5.64,0,0,0,.15-3.45c-.41-1.51-1.54-2.57-2.41-3.82a4.89,4.89,0,0,1-.94-2.52c-.06-.91.07-1.83,0-2.74a10.26,10.26,0,0,0-1.59-3.91c-.77-1.44-1.21-3-.36-4.47a23.22,23.22,0,0,1,2.76-3.26,8.29,8.29,0,0,0,1.67-4c.29-1.71.39-3.55,1.37-5s2.55-2.47,3.31-4.11.59-3.71.39-5.54a9.85,9.85,0,0,1,.09-3,3.82,3.82,0,0,1,2-2.59,8.44,8.44,0,0,0,2.27-1.52,7.46,7.46,0,0,0,1.39-2.27c.75-1.78,1.11-3.75,2.15-5.4a12.22,12.22,0,0,1,4.78-4c3.27-1.78,7.74-3.76,8.34-8,.3-2.08-.92-3.78-1.57-5.65a3.46,3.46,0,0,1,.17-3.18,30.3,30.3,0,0,0,2-2.41,5.07,5.07,0,0,0,.56-3,6.64,6.64,0,0,0-1.27-2.9,3.47,3.47,0,0,1-.68-1.75,3.16,3.16,0,0,1,.9-1.91,10,10,0,0,1,2.35-2.09.21.21,0,0,0,.29.09,19.67,19.67,0,0,0,4.48-4.11,25.65,25.65,0,0,0,3.08-5.29,16.24,16.24,0,0,1,1.55-2.8,20.83,20.83,0,0,1,2.45-2.43,7,7,0,0,0,2.2-5A6.77,6.77,0,0,0,184,64.61Z\"></path><path d=\"M45.08,221.75c-.44-.32,0-1.75.07-1.82-.82-.18-1.14-1.64-1.14-1.56-.76.12-1.55-1-1.86-.68a7.22,7.22,0,0,1-3.27.48c-.8-.57-3.36,1.16-4.92.41s-2-.3-3-.27-.72-.86-1.3-1.26-.84.19-1.18-.81-1.59.24-1.85-1.06-1.62-1-2.08-.69-1.95-.38-1.94-.38c-1.19-2.09-4.64-1.24-5.07-1.79s-1.31.63-2.85-.34-3.54-.36-3.56.17a6.19,6.19,0,0,1-2.06,2.58c-.7.43-.83,1.87-1.84,2.59s1,1.25,0,2-.63,2.64-1.17,2.92A7.09,7.09,0,0,0,4.4,226c.12.76.56,1.08.15,1.9s-1.34,1.4-.86,2.71.1,3.27-.82,3.69-1.17.87-1.21,2-.5,1.19-.9,1.79.28.61-.53,2,.82,2.23.64,3,.38,1.68,2.69,2.53,2.19-.06,3.58-.85a6.55,6.55,0,0,0,2.27-2c.94-1,0-1.21.09-2.35s.13-1.44,1.7-1.07,2.21-.68,3-1.18-.1.45.58.56a7,7,0,0,0,2.89-.65,3.48,3.48,0,0,1,2-.61c1.36-.1,1.24-1,2.13-2.2s.53-.36,1.26-1.54,1-1.26,2.34-2,1.59-.24,2.38-1.19,1.56.74,2.61.86.25-.68,1-.65,3,.65,2.73-.45.89-1.54,2.13-2.25,0-.68,0-1.44,3.52-1.16,4.52-1.65,2.55.48,2.94.12A5,5,0,0,0,45,223.57C45.26,223,45.52,222.07,45.08,221.75Z\"></path></g></g></svg>",
  "casa-tradicional": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 94.3 148.35\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M94.3,18.39v130H0v-130H19.36C23.37,7.68,34.29,0,47.15,0S70.93,7.68,74.94,18.39Z\"></path><path d=\"M31.47,82.05h0a23,23,0,0,1,23,23v43.28a0,0,0,0,1,0,0H8.63a0,0,0,0,1,0,0V104.9A22.84,22.84,0,0,1,31.47,82.05Z\"></path><path d=\"M19.45,32.73h0A11.46,11.46,0,0,1,30.92,44.19V69.72a0,0,0,0,1,0,0H8.56a0,0,0,0,1,0,0V43.62A10.89,10.89,0,0,1,19.45,32.73Z\"></path><path d=\"M46.88,32.73h0A11.46,11.46,0,0,1,58.35,44.19V69.72a0,0,0,0,1,0,0H36a0,0,0,0,1,0,0V43.62A10.89,10.89,0,0,1,46.88,32.73Z\"></path><path d=\"M74,32.73h0A11.46,11.46,0,0,1,85.47,44.19V69.72a0,0,0,0,1,0,0H63.12a0,0,0,0,1,0,0V43.62A10.89,10.89,0,0,1,74,32.73Z\"></path><path d=\"M74.27,81.81h0A11.46,11.46,0,0,1,85.73,93.28v25.53a0,0,0,0,1,0,0H63.38a0,0,0,0,1,0,0V92.7A10.89,10.89,0,0,1,74.27,81.81Z\"></path></g></g></svg>",
  "cordilheira-bicolor": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 418.1 106.49\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M398.78,101l-43.6-6.63-32-32L272.38,44.67,238.71,61.23,200.63,46.32l-42.5,27.6L138.81,57.36,102.93,76.68,41.66,86.06l63.48-27.59,18.21-29.81,52.44,5c8.46-5,48.57-23.37,60.16-27.6l42.51,22.63,40.29,2.76,43.6,52.44Z\"></path><path d=\"M365.81,79.38,321.48,26.07,280,23.23,236.37,0S185.8,21.88,174.59,28l-54.15-5.13L101.34,54.1,39,81.18,0,106.49l418.1-.56C410.93,102.62,376.07,84.92,365.81,79.38Zm-42.65-17L272.38,44.67,238.71,61.23,200.63,46.32l-42.5,27.6L138.81,57.36,102.93,76.68,41.66,86.06l63.48-27.59,18.21-29.81,52.44,5c8.46-5,48.57-23.37,60.16-27.6l42.51,22.63,40.29,2.76,43.6,52.44L398.78,101l-43.6-6.63Z\"></path></g></g></svg>",
  "cordilheira-vermelha": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 418.1 106.49\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M365.81,79.38,321.48,26.07,280,23.23,236.37,0S185.8,21.88,174.59,28l-54.15-5.13L101.34,54.1,39,81.18,0,106.49l418.1-.56C410.93,102.62,376.07,84.92,365.81,79.38Zm-42.65-17L272.38,44.67,238.71,61.23,200.63,46.32l-42.5,27.6L138.81,57.36,102.93,76.68,41.66,86.06l63.48-27.59,18.21-29.81,52.44,5c8.46-5,48.57-23.37,60.16-27.6l42.51,22.63,40.29,2.76,43.6,52.44L398.78,101l-43.6-6.63Z\"></path></g></g></svg>",
  "escadaria": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 86.45 143.77\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M84.08,30.8,69.37,24.55l0,40h-8l0-51.08L46.61,9.22l0,55.36H39.46L39.31.08,23.48,0l.09,64.58H16.13l0-54.61L.19,15,0,88.26H50.53l-5.82,14.61-31.85,8.92L7.74,143.7l57.32.07,21.39-32.29Z\"></path></g></g></svg>",
  "estrela-bussola": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 111.38 111.38\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><polygon points=\"55.69 0 48.12 42.66 55.69 55.69 62.83 43.08 55.69 0\"></polygon><polygon points=\"111.38 55.69 68.72 48.12 55.69 55.69 68.67 63.25 111.38 55.69\"></polygon><polygon points=\"55.69 111.38 62.83 68.3 55.69 55.69 48.12 68.72 55.69 111.38\"></polygon><polygon points=\"0 55.69 43.08 62.83 55.69 55.69 42.66 48.12 0 55.69\"></polygon></g></g></svg>",
  "igreja-pampa": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 259.65 98.41\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M173.32,0V98.41H144.24V69.94a14,14,0,0,0-14-14h-.75a14.06,14.06,0,0,0-14,14V98.41H86.33V0Z\"></path><path d=\"M0,87.13H82.2V98.41H0Z\"></path><rect y=\"27.63\" width=\"82.2\" height=\"55.38\"></rect><path d=\"M177.44,87.13h82.2V98.41h-82.2Z\"></path><rect x=\"177.44\" y=\"27.63\" width=\"82.2\" height=\"55.38\"></rect></g></g></svg>",
  "lapide-pedra": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100.35 188.77\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M50,0h0a50.39,50.39,0,0,1,50.39,50.39V188.77a0,0,0,0,1,0,0H0a0,0,0,0,1,0,0V50A50,50,0,0,1,50,0Z\"></path></g></g></svg>",
  "mapa-chile": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 240.34 271.24\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M0,79.51l56.79,5V159l15,.45Q67.25,93.14,62.7,26.81L171.28,0q-3.85,59.3-7.72,118.58l28.62-1.36-1.36-45.44,49.52-6.36-13.63,95.41-67.24-4.54-6.36,115h-70L73.6,197.63l-65-2.27Q4.31,137.43,0,79.51Z\"></path></g></g></svg>",
  "nuvem-vermelha": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 210.1 111.62\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M193.34,111.62H19.4A19.32,19.32,0,0,1,0,92.52v-.21A41.9,41.9,0,0,1,38.83,50.52a64.5,64.5,0,0,1,127.46,14q0,3.08-.29,6.09a42.25,42.25,0,0,1,8.47-.86A41.78,41.78,0,0,1,205.93,84C215.4,94.7,207.67,111.62,193.34,111.62Z\"></path></g></g></svg>",
  "panela": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 102.95 137.26\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M98.57,38.7h-41v54H45.4v-54h-41L0,123.39c0,7.3,5.11,13.87,11.69,13.87H91.27c6.57,0,11.68-5.84,11.68-13.13ZM67.76,120.28H35.19v-.54H35V108.06H67.17v.08h.59Z\"></path><path d=\"M69.36,0h-35C20.44,0,8,11,5.84,26.28H97.11C95.65,11.68,84,0,69.36,0Z\"></path></g></g></svg>",
  "predio": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100.54 228.28\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><rect x=\"2.31\" y=\"2.51\" width=\"95.92\" height=\"225.71\"></rect><rect y=\"79.93\" width=\"100.54\" height=\"3.4\"></rect><rect width=\"100.54\" height=\"3.4\"></rect><rect y=\"156.46\" width=\"100.54\" height=\"3.4\"></rect><rect x=\"12.75\" y=\"106.53\" width=\"33.65\" height=\"40.47\"></rect><path d=\"M46.4,101.76H12.74c6.41-1.86,29-8.72,33.66-10.2Z\"></path><rect x=\"54.14\" y=\"106.53\" width=\"33.65\" height=\"40.47\"></rect><path d=\"M87.8,101.76H54.13c6.41-1.86,29-8.72,33.67-10.2Z\"></path><rect x=\"12.75\" y=\"27.6\" width=\"33.65\" height=\"40.47\"></rect><path d=\"M46.4,22.83H12.74c6.41-1.86,29-8.72,33.66-10.2Z\"></path><rect x=\"54.14\" y=\"27.6\" width=\"33.65\" height=\"40.47\"></rect><path d=\"M87.8,22.83H54.13c6.41-1.86,29-8.72,33.67-10.2Z\"></path><rect x=\"54.14\" y=\"188.22\" width=\"33.65\" height=\"16.56\"></rect><path d=\"M87.8,183.45H54.13c6.41-1.86,29-8.72,33.67-10.2Z\"></path><path d=\"M29,173.13h0a17.09,17.09,0,0,1,17.09,17.09v38.06a0,0,0,0,1,0,0H12.81a0,0,0,0,1,0,0V189.36A16.23,16.23,0,0,1,29,173.13Z\"></path></g></g></svg>",
  "silhueta-andes": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 224.35 91.63\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M224.35,91.63H0Q5.55,67.84,11.09,44.05l10.38-9.4q5.09,16.26,10.18,32.5l8.62,2.74,4.11,8.81L53,28.58l20.17-20L86.47,53.84l15.47-30.15,6.46,4.89L118,24.47l9,11.36q6.06,20.27,12.14,40.52,7.73-27.21,15.46-54.42L202.37,0Q213.36,45.81,224.35,91.63Z\"></path></g></g></svg>",
  "sombrinha-praia": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 112.61 234.77\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M0,168.92H52v50.17A6.91,6.91,0,0,1,45.1,226h-1a6.93,6.93,0,0,1-6.43-4.35,4,4,0,0,0-3.73-2.56,4.55,4.55,0,0,0-4.15,6.43,15.71,15.71,0,0,0,14.31,9.25h1a15.69,15.69,0,0,0,15.69-15.68V168.92h51.82A56.31,56.31,0,1,0,0,168.92Z\"></path><path d=\"M56.31,56.31A56.3,56.3,0,0,0,0,112.61H112.61A56.3,56.3,0,0,0,56.31,56.31Z\"></path><path d=\"M56.31,0A56.31,56.31,0,0,0,0,56.31H112.61A56.31,56.31,0,0,0,56.31,0Z\"></path></g></g></svg>",
  "taca-vinho": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 54.94 98.15\" fill=\"currentColor\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path d=\"M37.68,58.2c10.71-4,19-14,17-25.25L48.69,0H6.25L.31,33c-2,11.28,6.24,21.23,17,25.26a25.25,25.25,0,0,1,8.24,18.7V86a6.86,6.86,0,0,1-6,6.81H13.15a2.67,2.67,0,0,0-2.66,2.67v2.66h34V95.49a2.68,2.68,0,0,0-2.67-2.67H35.46a6.86,6.86,0,0,1-6-6.81v-9.1A25.28,25.28,0,0,1,37.68,58.2Z\"></path><path d=\"M9.83,0,3.77,33.58a15.7,15.7,0,0,0,.59,7.84c3.11,9.19,13.69,15.17,23.11,15.17a24.44,24.44,0,0,0,5-.53C42.7,53.93,53.2,44.9,51.16,33.58L45.11,0Z\"></path></g></g></svg>"
};
window.WLC_ELEMENTS = {
  "bandeira-painel-multicor": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 155.16 460.32\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><polygon class=\"cls-1\" points=\"0.07 0 0.07 153.53 0.07 153.85 0.07 306.47 0.07 307.38 0.07 460.32 155.12 460.32 155.12 307.38 155.12 306.47 155.12 153.85 155.12 153.53 155.12 0 0.07 0\"></polygon><path class=\"cls-2\" d=\"M62.14,435.78H60.76A21.66,21.66,0,0,1,41,423a6.28,6.28,0,0,1,5.72-8.86h0a5.54,5.54,0,0,1,5.14,3.53,9.56,9.56,0,0,0,8.86,6h1.38a9.53,9.53,0,0,0,9.53-9.53V298.89H83.76V414.17A21.61,21.61,0,0,1,62.14,435.78Z\"></path><path class=\"cls-3\" d=\"M0,345a77.58,77.58,0,0,1,77.58-77.58V345Z\"></path><path class=\"cls-4\" d=\"M77.58,345V267.46A77.58,77.58,0,0,1,155.16,345Z\"></path><path class=\"cls-5\" d=\"M0,267.46a77.58,77.58,0,0,1,77.58-77.58v77.58Z\"></path><path class=\"cls-6\" d=\"M77.58,267.46V189.88a77.58,77.58,0,0,1,77.58,77.58Z\"></path><path class=\"cls-7\" d=\"M0,189.88A77.58,77.58,0,0,1,77.58,112.3v77.58Z\"></path><path class=\"cls-8\" d=\"M77.58,189.88V112.3a77.58,77.58,0,0,1,77.58,77.58Z\"></path><path class=\"cls-9\" d=\"M112.21,81.85l-26.09,1.8-3.05-5.29,14.6-21.69C118.94,25,150.24,79.24,112.21,81.85Z\"></path><path class=\"cls-10\" d=\"M90.1,52.3,78.61,75.78h-6.1L61,52.3c-16.75-34.24,45.84-34.24,29.08,0Z\"></path><path class=\"cls-9\" d=\"M53.46,56.67,68.05,78.36l-3,5.28L38.92,81.85C.89,79.24,32.18,25,53.46,56.67Z\"></path></g></g></svg>",
  "casa-painel-amarelo": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 310.04 154.16\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><polygon class=\"cls-1\" points=\"155.04 0 155 0 0 0 0 153.85 155 153.85 155.04 153.85 310.04 153.85 310.04 0 155.04 0\"></polygon><path class=\"cls-2\" d=\"M207,36.68V154.16H172.27v-34a16.77,16.77,0,0,0-16.76-16.76h-.89a16.78,16.78,0,0,0-16.76,16.76v34H103.14V36.68Z\"></path><path class=\"cls-2\" d=\"M.08,140.69H98.22v13.47H.08Z\"></path><rect class=\"cls-2\" x=\"0.09\" y=\"68.91\" width=\"98.13\" height=\"66.11\"></rect><path class=\"cls-2\" d=\"M211.91,140.69H310v13.47H211.91Z\"></path><rect class=\"cls-2\" x=\"211.91\" y=\"68.92\" width=\"98.13\" height=\"66.11\"></rect></g></g></svg>",
  "cozinha-gastronomia": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 155.04 307.38\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><polygon class=\"cls-1\" points=\"0 0 0 153.53 0 153.85 0 307.38 155.04 307.38 155.04 153.85 155.04 153.53 155.04 0 0 0\"></polygon><path class=\"cls-2\" d=\"M111.76,148.54h-31v40.77H71.61V148.54h-31l-3.31,64c0,5.52,3.85,10.48,8.82,10.48h60.1c5,0,8.82-4.41,8.82-9.92ZM88.49,210.15H63.9v-.4h-.12v-8.82H88v0h.45Z\"></path><path class=\"cls-2\" d=\"M89.7,119.32H63.23c-10.47,0-19.85,8.27-21.5,19.85h68.92C109.55,128.14,100.73,119.32,89.7,119.32Z\"></path><path class=\"cls-3\" d=\"M48.27,232.85h55.61c8,0,13.58,6.61,14.55,14.55l7.36,60H26.36l7.36-60c1-7.94,6.55-14.55,14.55-14.55Z\"></path><path class=\"cls-4\" d=\"M118.3,247.94H34.23a8.59,8.59,0,0,0-8.57,8.57h0a8.59,8.59,0,0,0,8.57,8.57H118.3a8.58,8.58,0,0,0,8.56-8.57h0a8.59,8.59,0,0,0-8.56-8.57Z\"></path></g></g></svg>",
  "mosaico-geometrico-3cor": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 219.73 219.73\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><rect class=\"cls-1\" width=\"219.73\" height=\"219.73\"></rect><polygon class=\"cls-2\" points=\"109.86 109.86 219.73 0 0 0 109.86 109.86\"></polygon><polygon class=\"cls-3\" points=\"109.86 109.86 219.73 219.73 219.73 0 109.86 109.86\"></polygon><polygon class=\"cls-4\" points=\"0 219.73 109.86 109.86 219.73 219.73 0 219.73\"></polygon></g></g></svg>",
  "painel-aviao-mapa-balao": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 529.88 191.69\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path class=\"cls-1\" d=\"M201.43,95.46a52.1,52.1,0,0,1,51.94,51.94v39.8H236V147.4a34.59,34.59,0,1,0-69.17,0v39.8H149.48V147.4a52.1,52.1,0,0,1,52-51.94Z\"></path><polygon class=\"cls-1\" points=\"131.12 187.2 152.75 29 193.6 34.58 172.74 187.2 131.12 187.2 131.12 187.2\"></polygon><polygon class=\"cls-2\" points=\"162.58 47.92 175.94 65.53 177.58 67.68 175.43 69.31 159.98 81.05 171.71 96.5 173.34 98.65 171.19 100.28 155.74 112.02 167.48 127.46 169.11 129.62 166.96 131.25 151.51 142.98 163.25 158.44 164.88 160.59 162.73 162.22 145.13 175.59 143.49 173.44 161.09 160.07 149.36 144.62 147.73 142.47 149.88 140.83 165.33 129.1 153.59 113.65 151.96 111.5 154.11 109.86 169.56 98.13 157.83 82.68 156.19 80.53 158.34 78.9 173.79 67.16 160.43 49.56 162.58 47.92 162.58 47.92\"></polygon><path class=\"cls-3\" d=\"M294.26,94.9c82.45,118.94-82.44,118.94,0,0Z\"></path><path class=\"cls-4\" d=\"M294.26,40A21.76,21.76,0,1,1,272.5,61.76,21.76,21.76,0,0,1,294.26,40Z\"></path><path class=\"cls-5\" d=\"M431.45,150.85H385.38V73a20.42,20.42,0,0,0-40.84,0V191.69h86.91a20.42,20.42,0,1,0,0-40.84Z\"></path><polygon class=\"cls-6\" points=\"518.66 92.79 520.64 110.87 432.15 120.57 414.08 122.56 412.1 104.48 404.38 34.07 402.39 16 420.47 14.02 508.95 4.31 510.93 22.38 422.45 32.09 425.32 58.26 513.8 48.55 515.79 66.63 427.3 76.33 430.17 102.5 518.66 92.79 518.66 92.79\"></polygon><polygon class=\"cls-7\" points=\"421.79 72.1 517.32 47.79 517.46 48.35 421.93 72.66 433.93 119.82 529.74 95.44 529.88 96 433.51 120.52 409.09 24.52 505.46 0 505.6 0.56 409.79 24.94 421.79 72.1 421.79 72.1\"></polygon><path class=\"cls-4\" d=\"M120.87,44.13A71.33,71.33,0,0,0,100,30a70.35,70.35,0,0,0-20-5.52v30a41.64,41.64,0,0,1,20,10.62Z\"></path><path class=\"cls-4\" d=\"M80,135.79v30a71,71,0,0,0,40.91-19.67L100,125.17A41.64,41.64,0,0,1,80,135.79Z\"></path><path class=\"cls-4\" d=\"M60,135.18a41.51,41.51,0,0,1-20-12.57v36.5a70.58,70.58,0,0,0,20,6.31,71.48,71.48,0,0,0,11.22.88,72.59,72.59,0,0,0,8.77-.53v-30a42.22,42.22,0,0,1-8.77.92A41.52,41.52,0,0,1,60,135.18Z\"></path><path class=\"cls-4\" d=\"M60,24.81a70.58,70.58,0,0,0-20,6.31V67.61A41.48,41.48,0,0,1,71.19,53.52a42.22,42.22,0,0,1,8.77.92v-30a72.58,72.58,0,0,0-8.77-.54A71.48,71.48,0,0,0,60,24.81Z\"></path><path class=\"cls-4\" d=\"M0,95v.23a70.94,70.94,0,0,0,20,49.34h0a71.28,71.28,0,0,0,20,14.54v-36.5a41.59,41.59,0,0,1,0-55V31.12A71.28,71.28,0,0,0,0,95Z\"></path></g></g></svg>",
  "paisagem-3cards-teal": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 465.04 153.85\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><rect class=\"cls-1\" x=\"310\" width=\"155.04\" height=\"153.85\"></rect><rect class=\"cls-1\" x=\"155\" width=\"155.04\" height=\"153.85\"></rect><rect class=\"cls-1\" width=\"155.04\" height=\"153.85\"></rect><path class=\"cls-2\" d=\"M114.81,12,113.1.32,103,14.68q-4.34,24.89-8.68,49.79L37.08,61.3,23.08,79l15.09.61-5.82,44.59,7.1,28.38h5.74V123.64l15.37-18.41H84.05L88.26,123l7.44,29.52H103l-3.21-28.38,16.38-41.22q-1.86-25.83-3.74-51.66l18.71-4.22V21.62Z\"></path><path class=\"cls-3\" d=\"M224.42,103.71h172A17.67,17.67,0,1,0,378.73,86V77.79A22.74,22.74,0,0,0,342,59.86a32.33,32.33,0,0,0-63.09,0c-14.62-11.46-36.78-1.35-36.78,17.93V86a17.67,17.67,0,1,0-17.67,17.69Z\"></path></g></g></svg>",
  "postcard-coracao": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 155.34 460.47\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><rect class=\"cls-1\" x=\"1.26\" width=\"154.08\" height=\"153.85\"></rect><rect class=\"cls-1\" x=\"1.26\" y=\"152.93\" width=\"154.08\" height=\"153.85\"></rect><path class=\"cls-2\" d=\"M155.24,246.53V460.47H0V246.53H31.87c6.6-17.63,24.59-30.28,45.75-30.28s39.15,12.65,45.74,30.28Z\"></path><path class=\"cls-3\" d=\"M51.63,351.33H52A37.7,37.7,0,0,1,89.7,389v71.43a0,0,0,0,1,0,0H14.2a0,0,0,0,1,0,0V388.75A37.42,37.42,0,0,1,51.63,351.33Z\"></path><path class=\"cls-3\" d=\"M32,270.13h0A18.87,18.87,0,0,1,50.89,289v42a0,0,0,0,1,0,0H14.1a0,0,0,0,1,0,0v-43A17.92,17.92,0,0,1,32,270.13Z\"></path><path class=\"cls-3\" d=\"M77.18,270.13h0A18.87,18.87,0,0,1,96.05,289v42a0,0,0,0,1,0,0H59.26a0,0,0,0,1,0,0v-43A17.92,17.92,0,0,1,77.18,270.13Z\"></path><path class=\"cls-3\" d=\"M121.83,270.13h0A18.87,18.87,0,0,1,140.7,289v42a0,0,0,0,1,0,0H103.9a0,0,0,0,1,0,0v-43A17.92,17.92,0,0,1,121.83,270.13Z\"></path><path class=\"cls-3\" d=\"M122.26,350.94h0a18.87,18.87,0,0,1,18.87,18.87v42a0,0,0,0,1,0,0h-36.8a0,0,0,0,1,0,0v-43A17.92,17.92,0,0,1,122.26,350.94Z\"></path><path class=\"cls-4\" d=\"M107.61,52A13,13,0,0,0,89.34,52l-6.53,6.53a2.92,2.92,0,0,1-4.1,0L72.18,52A13,13,0,0,0,53.91,70.36l24.8,24.81a2.92,2.92,0,0,0,4.1,0l24.8-24.81a13,13,0,0,0,0-18.33Z\"></path><path class=\"cls-4\" d=\"M104.2,105.13a11.34,11.34,0,0,0-16,0l-5.7,5.7a2.55,2.55,0,0,1-3.58,0l-5.7-5.7a11.31,11.31,0,0,0-15.95,16L79,142.79a2.55,2.55,0,0,0,3.58,0l21.65-21.66a11.35,11.35,0,0,0,0-16Z\"></path><path class=\"cls-4\" d=\"M97.51,151.82a8.11,8.11,0,0,0-11.4,0L82,155.86a1.82,1.82,0,0,1-2.56,0l-4.07-4.07A8.08,8.08,0,0,0,64,163.25l15.46,15.47a1.8,1.8,0,0,0,2.56,0l15.47-15.47a8.11,8.11,0,0,0,0-11.43Z\"></path></g></g></svg>",
  "shuttle-van": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 187.33 103.87\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><path class=\"cls-1\" d=\"M0,99.39H185.17a2.22,2.22,0,0,1,2.16,2.25h0a2.21,2.21,0,0,1-2.16,2.23H0V99.39Z\"></path><path class=\"cls-2\" d=\"M23.59,0H164.24A21.22,21.22,0,0,1,185.4,21.15V97.78A1.44,1.44,0,0,1,184,99.21H3.87a1.44,1.44,0,0,1-1.44-1.43V21.15A21.22,21.22,0,0,1,23.59,0Z\"></path><path class=\"cls-1\" d=\"M23.59,0H164.24A21.22,21.22,0,0,1,185.4,21.15V33H2.43V21.15A21.22,21.22,0,0,1,23.59,0Z\"></path><path class=\"cls-3\" d=\"M33,99.21V62.89A10.92,10.92,0,0,0,22.15,52h0A10.92,10.92,0,0,0,11.26,62.89V99.21Z\"></path><path class=\"cls-3\" d=\"M63.9,99.21V62.89A10.92,10.92,0,0,0,53,52h0A10.92,10.92,0,0,0,42.12,62.89V99.21Z\"></path><path class=\"cls-3\" d=\"M145.71,99.21V62.89A10.91,10.91,0,0,0,134.82,52h0a10.92,10.92,0,0,0-10.88,10.89V99.21Z\"></path><path class=\"cls-3\" d=\"M176.57,99.21V62.89A10.92,10.92,0,0,0,165.68,52h0a10.92,10.92,0,0,0-10.89,10.89V99.21Z\"></path><path class=\"cls-4\" d=\"M27.84,0h2L26.33,3.55l3.88,3.88,3.88-3.88L30.54,0h2l2.53,2.53L37.64,0h2L36.13,3.55,40,7.43l3.88-3.88L40.34,0h2l2.53,2.53L47.44,0h2L45.93,3.55l3.88,3.88,3.88-3.88L50.14,0h2l2.53,2.53L57.24,0h2L55.73,3.55l3.88,3.88,3.88-3.88L59.94,0H62l2.52,2.53L67,0h2L65.53,3.55l3.88,3.88,3.88-3.88L69.74,0h2.05l2.52,2.53L76.84,0h2L75.33,3.55l3.88,3.88,3.88-3.88L79.55,0h2l2.53,2.53L86.64,0h2L85.14,3.55,89,7.43,92.9,3.55,89.35,0h2l2.53,2.53L96.44,0h2L94.94,3.55l3.88,3.88,3.88-3.88L99.15,0h2l2.53,2.53L106.24,0h2.05l-3.55,3.55,3.88,3.88,3.88-3.88L109,0h2l2.53,2.53L116.05,0h2l-3.55,3.55,3.88,3.88,3.88-3.88L118.75,0h2l2.53,2.53L125.85,0h2l-3.55,3.55,3.88,3.88,3.88-3.88L128.55,0h2l2.53,2.53L135.65,0h2l-3.55,3.55L138,7.43l3.88-3.88L138.35,0h2.05l2.52,2.53L145.45,0h2l-3.55,3.55,3.88,3.88,3.88-3.88L148.15,0h2l2.52,2.53L155.25,0h2l-3.54,3.55,3.87,3.88,3.88-3.88L158,0h2l2.53,2.53L165,0c.63,0,1.26.07,1.88.15l-3.37,3.38,3.88,3.88,3.87-3.88L168.12.36a20.92,20.92,0,0,1,2.75.71l1.46,1.46.63-.64c.46.21.92.44,1.36.68l-1,1,3.88,3.88,1.58-1.58c.35.33.68.67,1,1l-1.57,1.57,3.88,3.88.89-.89q.34.68.66,1.38l-.53.53,1.18,1.18a20.92,20.92,0,0,1,.71,2.75l-2.91-2.91-3.88,3.88,3.88,3.88L185.28,19c.07.64.11,1.28.12,1.93l-2.25,2.25,2.25,2.25v2l-3.27-3.27-3.88,3.88,3.88,3.88,3.27-3.27v2L183.15,33l.09.09H181l.1-.09-3.88-3.88L173.35,33l.09.09h-2.23l.09-.09-3.87-3.88L163.55,33l.09.09h-2.23l.09-.09-3.88-3.88L153.75,33l.09.09h-2.23l.09-.09-3.88-3.88L143.94,33l.1.09h-2.23l.09-.09L138,29.07,134.14,33l.09.09H132l.09-.09-3.88-3.88L124.34,33l.09.09h-2.22l.09-.09-3.88-3.88L114.54,33l.09.09H112.4l.1-.09-3.88-3.88L104.74,33l.09.09h-2.22l.09-.09-3.88-3.88L94.94,33,95,33H92.8l.1-.09L89,29.07,85.14,33l.09.09H83l.09-.09-3.88-3.88L75.33,33l.1.09H73.2l.09-.09-3.88-3.88L65.53,33l.1.09H63.4l.09-.09-3.88-3.88L55.73,33l.1.09H53.6l.09-.09-3.88-3.88L45.93,33,46,33H43.8l.09-.09L40,29.07,36.13,33l.09.09H34l.09-.09-3.88-3.88L26.33,33l.09.09H24.19l.1-.09-3.88-3.88L16.53,33l.09.09H14.39l.1-.09-3.88-3.88L6.73,33l.09.09H4.59L4.68,33,2.43,30.7v-2l3.28,3.27,3.88-3.88L5.71,24.17,2.43,27.44v-2l2.25-2.25L2.44,20.9c0-.65,0-1.29.11-1.93l3.16,3.16,3.88-3.88L5.71,14.37,2.8,17.28a19.46,19.46,0,0,1,.71-2.75l1.17-1.18-.52-.53c.2-.47.42-.93.65-1.38l.9.89L9.59,8.45,8,6.88c.33-.36.67-.7,1-1l1.59,1.58,3.88-3.88-1-1c.45-.24.9-.47,1.36-.68l.64.64L17,1.07A21.48,21.48,0,0,1,19.72.36L16.53,3.55l3.88,3.88,3.88-3.88L20.91.17Q21.84,0,22.8,0l2.51,2.51L27.84,0ZM6.73,13.35l3.88-3.88,3.88,3.88-3.88,3.88L6.73,13.35Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L11.63,8.45Zm-4.9,14.7,3.88-3.88,3.88,3.88L10.61,27,6.73,23.15Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L21.43,8.45Zm-9.8,19.6,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88L20.41,27l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88L39,8.45l-3.88,3.88L31.23,8.45Zm-9.8,19.6,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88L30.21,27l-3.88-3.88Zm4.9-4.9,3.88-3.88L39,18.25l-3.88,3.88-3.88-3.88Zm4.9-4.9L40,9.47l3.88,3.88L40,17.23l-3.88-3.88ZM41,8.45l3.88-3.88,3.88,3.88-3.88,3.88L41,8.45Zm-9.8,19.6,3.88-3.88L39,28.05l-3.88,3.88-3.88-3.88Zm4.9-4.9L40,19.27l3.88,3.88L40,27l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L41,18.25Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L50.83,8.45ZM41,28.05l3.88-3.88,3.88,3.88-3.88,3.88L41,28.05Zm4.9-4.9,3.88-3.88,3.88,3.88L49.81,27l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L60.63,8.45Zm-9.8,19.6,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88L59.61,27l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L70.43,8.45Zm-9.8,19.6,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88L69.41,27l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.91-4.9,3.88-3.88L88,8.45l-3.87,3.88L80.24,8.45Zm-9.81,19.6,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88L79.21,27l-3.88-3.88Zm4.91-4.9,3.88-3.88L88,18.25l-3.87,3.88-3.88-3.88Zm4.9-4.9L89,9.47l3.88,3.88L89,17.23l-3.88-3.88ZM90,8.45l3.88-3.88L97.8,8.45l-3.88,3.88L90,8.45Zm-9.8,19.6,3.88-3.88L88,28.05l-3.88,3.88-3.88-3.88Zm4.9-4.9L89,19.27l3.88,3.88L89,27l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L90,18.25Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L99.84,8.45ZM90,28.05l3.88-3.88,3.88,3.88-3.88,3.88L90,28.05Zm4.9-4.9,3.88-3.88,3.88,3.88L98.82,27l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm-9.8,19.6,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88L108.62,27l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm-9.8,19.6,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88L118.42,27l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88L137,8.45l-3.88,3.88-3.88-3.88Zm-9.8,19.6,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88L128.22,27l-3.88-3.88Zm4.9-4.9,3.88-3.88L137,18.25l-3.88,3.88-3.88-3.88Zm4.9-4.9L138,9.47l3.88,3.88L138,17.23l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L139,8.45Zm-9.8,19.6,3.88-3.88L137,28.05l-3.88,3.88-3.88-3.88Zm4.9-4.9L138,19.27l3.88,3.88L138,27l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L139,18.25Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88ZM139,28.05l3.88-3.88,3.88,3.88-3.88,3.88L139,28.05Zm4.9-4.9,3.88-3.88,3.88,3.88L147.82,27l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.91-4.9,3.87-3.88,3.88,3.88-3.88,3.88-3.87-3.88Zm4.89-4.9,3.89-3.88,3.88,3.88-3.88,3.88-3.89-3.88Zm-9.8,19.6,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.91-4.9,3.87-3.88,3.88,3.88L157.62,27l-3.87-3.88Zm4.89-4.9,3.89-3.88,3.88,3.88-3.88,3.88-3.89-3.88Zm4.91-4.9,3.88-3.88,3.87,3.88-3.87,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm-9.81,19.6,3.89-3.88,3.88,3.88-3.88,3.88-3.89-3.88Zm4.91-4.9,3.88-3.88,3.87,3.88L167.43,27l-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm-4.9,14.7,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm4.9-4.9,3.88-3.88,3.88,3.88L177.23,27l-3.88-3.88Z\"></path><path class=\"cls-3\" d=\"M72.72,102.28h42.39V34.35a21.2,21.2,0,0,0-42.39,0v67.93Z\"></path><path class=\"cls-1\" d=\"M81.21,102.28h25.42V34.35a12.71,12.71,0,1,0-25.42,0v67.93Z\"></path><path class=\"cls-5\" d=\"M82.38,102.28h3.47l-.71-.72L89,97.68l3.88,3.88-.72.72h3.47l-.71-.72,3.88-3.88,3.88,3.88-.72.72h3.48l-.72-.72,1.89-1.89v-2l-2.91,2.91-3.88-3.88,3.88-3.88,2.91,2.91v-2l-1.89-1.89,1.89-1.89v-2l-2.91,2.91-3.88-3.88L103.72,83l2.91,2.91v-2L104.74,82l1.89-1.89V78l-2.91,2.91-3.88-3.88,3.88-3.88,2.91,2.91v-2l-1.89-1.89,1.89-1.89v-2l-2.91,2.91-3.88-3.88,3.88-3.88,2.91,2.91V64.24l-1.89-1.89,1.89-1.88v-2l-2.91,2.92-3.88-3.89,3.88-3.88,2.91,2.91v-2l-1.89-1.88,1.89-1.89V48.62l-2.91,2.91-3.88-3.88,3.88-3.88,2.91,2.91v-2l-1.89-1.89,1.89-1.89v-2l-2.91,2.91-3.88-3.88L103.72,34l2.91,2.91v-2L104.74,33l1.54-1.54a12.26,12.26,0,0,0-.49-1.56l-2.07,2.08-3.88-3.88,2.85-2.86a14.15,14.15,0,0,0-1.09-.94L98.82,27l-3.88-3.88,1.29-1.29a12.33,12.33,0,0,0-1.84-.2l-.47.47-.48-.47a12.48,12.48,0,0,0-1.84.2l1.3,1.29L89,27l-2.78-2.78a14.31,14.31,0,0,0-1.1.94L88,28.05l-3.88,3.88L82,29.85a12.21,12.21,0,0,0-.48,1.56L83.09,33l-1.88,1.89v2L84.12,34,88,37.85l-3.88,3.88-2.91-2.91v2l1.88,1.89-1.88,1.89v2l2.91-2.91L88,47.65l-3.88,3.88-2.91-2.91v2.05l1.88,1.89-1.88,1.88v2l2.91-2.91L88,57.45l-3.88,3.89-2.91-2.92v2l1.88,1.88-1.88,1.89v2.05l2.91-2.91L88,67.26l-3.88,3.88-2.91-2.91v2l1.88,1.89-1.88,1.89v2l2.91-2.91L88,77.06l-3.88,3.88L81.21,78v2L83.09,82l-1.88,1.88v2L84.12,83,88,86.86l-3.88,3.88-2.91-2.91v2l1.88,1.89-1.88,1.89v2l2.91-2.91L88,96.66l-3.88,3.88-2.91-2.91v2l1.88,1.89-.71.72ZM85.14,33,89,29.07,92.9,33,89,36.83,85.14,33Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L90,28.05Zm-4.9,14.7L89,38.87l3.88,3.88L89,46.63l-3.88-3.88Zm4.9-4.9L93.92,34l3.88,3.88-3.88,3.88L90,37.85Zm4.9-4.9,3.88-3.88L102.7,33l-3.88,3.88L94.94,33Zm-9.8,19.61L89,48.67l3.88,3.89L89,56.43l-3.88-3.87ZM90,47.65l3.88-3.88,3.88,3.88-3.88,3.88L90,47.65Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Zm-9.8,19.6L89,58.47l3.88,3.88L89,66.24l-3.88-3.89Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.89L90,57.45Zm4.9-4.89,3.88-3.89,3.88,3.89-3.88,3.87-3.88-3.87Zm-9.8,19.6L89,68.28l3.88,3.88L89,76l-3.88-3.87Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L90,67.26Zm4.9-4.91,3.88-3.88,3.88,3.88-3.88,3.89-3.88-3.89ZM85.14,82,89,78.08,92.9,82,89,85.84,85.14,82Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88L90,77.06Zm4.9-4.9,3.88-3.88,3.88,3.88L98.82,76l-3.88-3.87Zm-9.8,19.6L89,87.88l3.88,3.88L89,95.64l-3.88-3.88Zm4.9-4.9L93.92,83l3.88,3.88-3.88,3.88L90,86.86Zm4.9-4.9,3.88-3.88L102.7,82l-3.88,3.88L94.94,82ZM90,96.66l3.88-3.88,3.88,3.88-3.88,3.88L90,96.66Zm4.9-4.9,3.88-3.88,3.88,3.88-3.88,3.88-3.88-3.88Z\"></path></g></g></svg>",
  "templo-biblioteca": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 155.04 306.38\"><defs></defs><g id=\"Camada_2\" data-name=\"Camada 2\"><g id=\"Camada_1-2\" data-name=\"Camada 1\"><rect class=\"cls-1\" width=\"155.04\" height=\"153.85\"></rect><rect class=\"cls-1\" y=\"152.53\" width=\"155.04\" height=\"153.85\"></rect><polygon class=\"cls-2\" points=\"36.88 299.88 119.14 299.88 119.14 0.32 36.88 0.32 36.88 299.88 36.88 299.88\"></polygon><polygon class=\"cls-3\" points=\"46.41 31.98 73.38 31.98 73.38 49.78 46.41 49.78 46.41 31.98 46.41 31.98\"></polygon><polygon class=\"cls-3\" points=\"46.41 57.76 73.38 57.76 73.38 75.56 46.41 75.56 46.41 57.76 46.41 57.76\"></polygon><polygon class=\"cls-3\" points=\"46.41 83.55 73.38 83.55 73.38 101.34 46.41 101.34 46.41 83.55 46.41 83.55\"></polygon><polygon class=\"cls-3\" points=\"46.41 109.33 73.38 109.33 73.38 127.12 46.41 127.12 46.41 109.33 46.41 109.33\"></polygon><polygon class=\"cls-3\" points=\"46.41 135.1 73.38 135.1 73.38 152.9 46.41 152.9 46.41 135.1 46.41 135.1\"></polygon><polygon class=\"cls-3\" points=\"46.41 160.89 73.38 160.89 73.38 178.68 46.41 178.68 46.41 160.89 46.41 160.89\"></polygon><polygon class=\"cls-3\" points=\"46.41 186.67 73.38 186.67 73.38 204.46 46.41 204.46 46.41 186.67 46.41 186.67\"></polygon><polygon class=\"cls-3\" points=\"46.41 212.45 73.38 212.45 73.38 230.24 46.41 230.24 46.41 212.45 46.41 212.45\"></polygon><polygon class=\"cls-3\" points=\"82.64 31.98 109.61 31.98 109.61 49.78 82.64 49.78 82.64 31.98 82.64 31.98\"></polygon><polygon class=\"cls-3\" points=\"82.64 57.76 109.61 57.76 109.61 75.56 82.64 75.56 82.64 57.76 82.64 57.76\"></polygon><polygon class=\"cls-3\" points=\"82.64 83.55 109.61 83.55 109.61 101.34 82.64 101.34 82.64 83.55 82.64 83.55\"></polygon><polygon class=\"cls-3\" points=\"82.64 109.33 109.61 109.33 109.61 127.12 82.64 127.12 82.64 109.33 82.64 109.33\"></polygon><polygon class=\"cls-3\" points=\"82.64 135.1 109.61 135.1 109.61 152.9 82.64 152.9 82.64 135.1 82.64 135.1\"></polygon><polygon class=\"cls-3\" points=\"82.64 160.89 109.61 160.89 109.61 178.68 82.64 178.68 82.64 160.89 82.64 160.89\"></polygon><polygon class=\"cls-3\" points=\"82.64 186.67 109.61 186.67 109.61 204.46 82.64 204.46 82.64 186.67 82.64 186.67\"></polygon><polygon class=\"cls-3\" points=\"82.64 212.45 109.61 212.45 109.61 230.24 82.64 230.24 82.64 212.45 82.64 212.45\"></polygon><path class=\"cls-4\" d=\"M27.73,238.11H128.29a3.46,3.46,0,0,1,3.45,3.45h0a3.47,3.47,0,0,1-3.45,3.46H27.73a3.47,3.47,0,0,1-3.45-3.46h0a3.47,3.47,0,0,1,3.45-3.45Z\"></path><path class=\"cls-4\" d=\"M27.73,251.83H128.29a3.46,3.46,0,0,1,3.45,3.45h0a3.47,3.47,0,0,1-3.45,3.46H27.73a3.47,3.47,0,0,1-3.45-3.46h0a3.46,3.46,0,0,1,3.45-3.45Z\"></path><path class=\"cls-4\" d=\"M27.73,265.54H128.29a3.46,3.46,0,0,1,3.45,3.46h0a3.46,3.46,0,0,1-3.45,3.45H27.73A3.47,3.47,0,0,1,24.28,269h0a3.47,3.47,0,0,1,3.45-3.46Z\"></path><path class=\"cls-4\" d=\"M27.73,279.26H128.29a3.46,3.46,0,0,1,3.45,3.45h0a3.46,3.46,0,0,1-3.45,3.45H27.73a3.46,3.46,0,0,1-3.45-3.45h0a3.46,3.46,0,0,1,3.45-3.45Z\"></path><path class=\"cls-4\" d=\"M27.73,293H128.29a3.47,3.47,0,0,1,3.45,3.46h0a3.47,3.47,0,0,1-3.45,3.46H27.73a3.47,3.47,0,0,1-3.45-3.46h0A3.47,3.47,0,0,1,27.73,293Z\"></path></g></g></svg>"
};
window.WLC = {
  icon: n => window.WLC_ICONS[n] || '',
  element: n => window.WLC_ELEMENTS[n] || '',
  iconNames: ["araucaria-vermelha", "arvore-pinheiro", "bandeira-mastro", "bandeirinha", "binoculos", "cactus", "casa-tradicional", "cordilheira-bicolor", "cordilheira-vermelha", "escadaria", "estrela-bussola", "igreja-pampa", "lapide-pedra", "mapa-chile", "nuvem-vermelha", "panela", "predio", "silhueta-andes", "sombrinha-praia", "taca-vinho"],
  elementNames: ["bandeira-painel-multicor", "casa-painel-amarelo", "cozinha-gastronomia", "mosaico-geometrico-3cor", "painel-aviao-mapa-balao", "paisagem-3cards-teal", "postcard-coracao", "shuttle-van", "templo-biblioteca"]
};
})(); } catch (e) { __ds_ns.__errors.push({ path: "wlc-icons.js", error: String((e && e.message) || e) }); }

})();
