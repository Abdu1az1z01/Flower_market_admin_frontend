/* =========================================================
   UI helpers: escaping, icons, bouquet art, formatting,
   status badges, toasts and modals.
   ========================================================= */
window.App = window.App || {};

App.ui = (() => {
  // Escape any value before it goes into HTML.
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Icons (24px line icons, same set as the Figma file) ----------
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    heart: '<path d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10z"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    next: '<path d="m9 18 6-6-6-6"/>',
    star: '<path d="M12 3l2.8 5.8 6.2.8-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.8z"/>',
    pin: '<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    truck: '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7.5" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>',
    store: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9v11h16V9"/><path d="M10 20v-5h4v5"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    send: '<path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    package: '<path d="M12 3 3 7.5v9L12 21l9-4.5v-9z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
    chart: '<path d="M3 20h18M6 20v-6M11 20V8M16 20v-9"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 4 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
    grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    dots: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
    card: '<path d="M3 6h18v12H3zM3 10h18"/>',
    cash: '<path d="M3 7h18v10H3z"/><circle cx="12" cy="12" r="2.5"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    lock: '<path d="M5 11h14v10H5z"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    wallet: '<path d="M3 7h16v13H3z"/><path d="M3 7l12-4v4M15 13h2"/>',
    tag: '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    logout: '<path d="M15 4h4v16h-4M10 17l-5-5 5-5M5 12h11"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 7L2 7"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 20h1M17 20h1"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    flower: '<circle cx="12" cy="12" r="3"/><path d="M12 7.5a4.5 4.5 0 1 1 4.5 4.5M12 7.5A4.5 4.5 0 1 0 7.5 12M12 7.5V9m-4.5 3a4.5 4.5 0 1 0 4.5 4.5M7.5 12H9m7.5 0a4.5 4.5 0 1 1-4.5 4.5m4.5-4.5H15m-3 4.5V15"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  };
  const icon = (name, cls = "") =>
    `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;

  // ---------- Bouquet illustrations (placeholders for real product photos) ----------
  const ART = {
    peony: { bg: "#F7E6E3", wrap: "#C9D8CE", f: ["#F2A9BC", "#E98FA8", "#F7C6D3", "#FFFFFF"], c: "#E3A1B4" },
    roses: { bg: "#F5EDE6", wrap: "#F3E7DA", f: ["#F0B2AA", "#E79A92", "#F6CFC6", "#FFFFFF"], c: "#D98278" },
    sun: { bg: "#FBF1E1", wrap: "#EADBC8", f: ["#F6D58A", "#F2C36B", "#FAE3AE", "#FFFFFF"], c: "#C98A2B", vase: true },
    tulip: { bg: "#FBEDE6", wrap: "#D9B99A", f: ["#F39A82", "#F6B59E", "#F28A70", "#FBD3C4"], c: "#E07A62", tulip: true },
    lily: { bg: "#EEEAF4", wrap: "#FFFFFF", f: ["#FFFFFF", "#E9E1F2", "#D9CCEA", "#FFFFFF"], c: "#E6C46A", vase: true },
    mix: { bg: "#E6EFEA", wrap: "#F3E7DA", f: ["#F2A9BC", "#FFFFFF", "#D9CCEA", "#F6C59E"], c: "#D98278" },
  };
  const SPOTS = [[100, 62], [72, 74], [128, 74], [86, 96], [116, 96], [100, 80], [60, 100], [140, 100], [100, 108]];
  const EDGE = "rgba(30,42,36,.16)";
  const flower = (x, y, col, cen, tulip) => {
    if (tulip) {
      return `<path d="M${x - 12} ${y + 4}Q${x - 13} ${y - 14} ${x} ${y - 16}Q${x + 13} ${y - 14} ${x + 12} ${y + 4}Q${x} ${y + 12} ${x - 12} ${y + 4}z" fill="${col}" stroke="${EDGE}" stroke-width="1"/><path d="M${x} ${y - 14}V${y + 6}" stroke="rgba(255,255,255,.5)" stroke-width="2"/>`;
    }
    let s = "";
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      s += `<circle cx="${(x + Math.cos(a) * 9).toFixed(1)}" cy="${(y + Math.sin(a) * 9).toFixed(1)}" r="9.5" fill="${col}" stroke="${EDGE}" stroke-width=".8"/>`;
    }
    return s + `<circle cx="${x}" cy="${y}" r="6.5" fill="${cen}"/><circle cx="${x - 2}" cy="${y - 2}" r="2.2" fill="rgba(255,255,255,.55)"/>`;
  };
  const art = (kind) => {
    const d = ART[kind] || ART.mix;
    let s = `<svg class="art" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="200" fill="${d.bg}"/><circle cx="168" cy="34" r="60" fill="#fff" opacity=".35"/><ellipse cx="102" cy="186" rx="50" ry="6" fill="#1E2A24" opacity=".07"/>`;
    s += `<g fill="#8FB09C" stroke="${EDGE}" stroke-width=".8"><ellipse cx="56" cy="88" rx="16" ry="6.5" transform="rotate(-30 56 88)"/><ellipse cx="146" cy="86" rx="16" ry="6.5" transform="rotate(30 146 86)"/><ellipse cx="100" cy="42" rx="6.5" ry="14"/><ellipse cx="72" cy="52" rx="5" ry="12" transform="rotate(-25 72 52)" fill="#A9C4B2"/><ellipse cx="130" cy="52" rx="5" ry="12" transform="rotate(25 130 52)" fill="#A9C4B2"/></g>`;
    if (d.vase) {
      s += `<path d="M80 118h40l-5 62H85z" fill="${d.wrap}" stroke="${EDGE}" stroke-width="1"/><path d="M92 120v56M108 120v56" stroke="#8FB09C" stroke-width="3"/>`;
    } else {
      s += `<path d="M50 104h100l-32 74h-36z" fill="${d.wrap}" stroke="${EDGE}" stroke-width="1"/><path d="M50 104l50 24 50-24" fill="none" stroke="${EDGE}" stroke-width="1"/><path d="M86 156h28" stroke="${kind === "tulip" ? "#B98B66" : "#E9B9C2"}" stroke-width="6" stroke-linecap="round"/>`;
    }
    SPOTS.forEach((p, i) => (s += flower(p[0], p[1], d.f[i % d.f.length], d.c, d.tulip)));
    return s + "</svg>";
  };
  const thumb = (kind, size = 56, radius = 14) =>
    `<div class="thumb" style="width:${size}px;height:${size}px;border-radius:${radius}px">${art(kind)}</div>`;

  // ---------- Formatting ----------
  const money = (n) => "$" + (Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const pad = (n) => String(n).padStart(2, "0");
  const time = (iso) => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const date = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const dateTime = (iso) => `${date(iso)}, ${time(iso)}`;
  const ago = (iso) => {
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    if (m < 1) return "just now";
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} h ago`;
    return date(iso);
  };
  const initials = (name) => String(name).replace(/\(.*?\)/g, "").replace(/[^\p{L}\s]/gu, "").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  // ---------- Status badges ----------
  const STATUS = {
    // master order
    placed: ["Placed", "pink"], preparing: ["Preparing", "amber"], ready_for_pickup: ["Ready for pickup", "green"],
    courier_assigned: ["Courier on the way to shops", "violet"], collected: ["Collected", "dark"], on_the_way: ["On the way", "lime"],
    delivered: ["Delivered", "green"], completed: ["Completed", "green"], cancelled: ["Cancelled", "red"], action_needed: ["Action needed", "red"],
    // suborder
    new: ["New", "pink"], ready: ["Ready", "green"], picked_up: ["Picked up", "dark"], unavailable: ["Can't fulfil", "red"],
    // payment
    paid: ["Paid", "green"], cod_pending: ["Cash on delivery", "amber"], cod_collected: ["Cash collected", "green"], refunded: ["Refunded", "violet"], refund_pending: ["Refund pending", "amber"], awaiting_payment: ["Awaiting payment", "amber"],
    // custom
    awaiting_offer: ["Awaiting offer", "amber"], offer_sent: ["Offer received", "lime"], accepted: ["Accepted", "green"], declined: ["Declined", "neutral"],
    // admin
    pending: ["To review", "amber"], verified: ["Verified", "green"], restricted: ["Restricted", "red"], active: ["Live", "green"], blocked: ["Blocked", "red"],
    open: ["Open", "pink"], resolved: ["Resolved", "neutral"], dismissed: ["Dismissed", "neutral"],
    published: ["Published", "green"], hidden: ["Hidden", "neutral"],
    in: ["In stock", "green"], low: ["Low", "amber"], out: ["Out", "red"],
  };
  const badge = (status, label) => {
    const [text, tone] = STATUS[status] || [status, "neutral"];
    return `<span class="badge ${tone}">${esc(label || text)}</span>`;
  };

  // ---------- Toasts ----------
  const toast = (text, ic = "check") => {
    let box = document.querySelector(".toasts");
    if (!box) {
      box = document.createElement("div");
      box.className = "toasts";
      box.setAttribute("role", "status");
      document.body.appendChild(box);
    }
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `${icon(ic, "sm")}<span>${esc(text)}</span>`;
    box.appendChild(el);
    while (box.children.length > 2) box.firstElementChild.remove();
    setTimeout(() => el.remove(), 2800);
  };

  // ---------- Modal ----------
  const modal = (html, onMount) => {
    closeModal();
    const bg = document.createElement("div");
    bg.className = "modal-bg";
    bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
    bg.addEventListener("click", (e) => { if (e.target === bg || e.target.closest("[data-close]")) closeModal(); });
    document.body.appendChild(bg);
    const first = bg.querySelector("input,textarea,select,button");
    if (first) first.focus();
    if (onMount) onMount(bg.querySelector(".modal"));
  };
  const closeModal = () => document.querySelectorAll(".modal-bg").forEach((m) => m.remove());
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  const empty = (title, text, actionHtml = "", kind = "tulip") => `
    <div class="empty">
      <div class="art-circle" style="position:relative">${art(kind)}</div>
      <div class="h2">${esc(title)}</div>
      <p class="muted" style="margin:0;max-width:40ch">${esc(text)}</p>
      ${actionHtml}
    </div>`;

  return { esc, icon, art, thumb, money, time, date, dateTime, ago, initials, badge, toast, modal, closeModal, empty, STATUS };
})();
