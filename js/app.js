/* =========================================================
   App bootstrap: hash router, role-based shells, and
   delegated event handling (data-act / data-form).
   ========================================================= */
window.App = window.App || {};
(() => {
  const { esc, icon, toast } = App.ui;
  const S = App.store;

  // ---------- registries used by the view modules ----------
  App.routes = [];      // { pattern, role, view }
  App.actions = {};     // click handlers:  <button data-act="name" data-x="..">
  App.forms = {};       // submit handlers: <form data-form="name">
  App.view = {};        // transient UI state that should survive re-renders (tabs, filters)
  App.route = (pattern, roles, view) => {
    const keys = [];
    const rx = new RegExp("^" + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), "([^/]+)")) + "$");
    App.routes.push({ rx, keys, roles, view });
  };
  App.go = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };

  const parse = () => {
    const raw = location.hash.slice(1) || "/";
    const [path, qs = ""] = raw.split("?");
    return { path, query: Object.fromEntries(new URLSearchParams(qs)) };
  };

  const homeFor = (u) => (!u ? "#/login" : u.role === "florist" ? "#/florist" : S.isAdmin(u) ? "#/admin" : "#/");

  // ---------- shells ----------
  const customerShell = (content, path) => {
    const u = S.me(); const unread = S.myNotifications().filter((n) => !n.read).length; const count = S.cartCount();
    const nav = [["#/", "Home", "home"], ["#/search", "Shops & flowers", "search"], ["#/custom/new", "Custom bouquet", "sparkle"], ["#/orders", "Orders", "bag"]];
    const on = (h) => (h === "#/" ? path === "/" : ("#" + path).startsWith(h));
    return `
      <div class="shell">
        <header class="header"><div class="inner">
          <a class="logo" href="#/"><i></i>flower.shop</a>
          <form class="search" data-form="search" role="search">${icon("search", "sm")}<input name="q" placeholder="Bouquets, shops, flowers…" aria-label="Search" value="${esc(parse().query.q || "")}"></form>
          <nav>${nav.slice(1).map(([h, l]) => `<a href="${h}" class="${on(h) ? "on" : ""}">${l}</a>`).join("")}</nav>
          <div class="row" style="margin-left:auto">
            <a class="icon-btn hide-m" href="#/favorites" aria-label="Favorites">${icon("heart", "sm")}</a>
            <a class="icon-btn" href="#/chats" aria-label="Chats">${icon("chat", "sm")}</a>
            <a class="icon-btn" href="#/notifications" aria-label="Notifications">${icon("bell", "sm")}${unread ? `<span class="dot">${unread}</span>` : ""}</a>
            <a class="icon-btn" href="#/cart" aria-label="Cart">${icon("bag", "sm")}${count ? `<span class="dot">${count}</span>` : ""}</a>
            <a class="icon-btn hide-m" href="#/profile" aria-label="Profile" title="${esc(u.name)}">${icon("user", "sm")}</a>
          </div>
        </div></header>
        ${content}
        <nav class="tabbar" aria-label="Main">
          ${[...nav, ["#/profile", "Profile", "user"]].map(([h, l, ic]) => `<a href="${h}" class="${on(h) ? "on" : ""}" aria-label="${l}">${icon(ic, "sm")}<span>${l.split(" ")[0]}</span></a>`).join("")}
        </nav>
      </div>`;
  };

  const officeShell = (content, path, items, title) => {
    const u = S.me(); const unread = S.myNotifications().filter((n) => !n.read).length;
    const on = (h) => ("#" + path === h) || (h.split("/").length > 2 && ("#" + path).startsWith(h + "/"));
    const link = (it) => it.group ? `<div class="group">${it.group}</div>` :
      `<a href="${it.href}" class="${on(it.href) ? "on" : ""}">${icon(it.icon, "sm")}${it.label}${it.count ? `<span class="count">${it.count}</span>` : ""}</a>`;
    const mobile = items.filter((i) => i.href && i.mobile);
    return `
      <div class="office">
        <aside class="sidebar">
          <a class="logo" href="${homeFor(u)}"><i></i>${title}</a>
          ${items.map(link).join("")}
          <div class="foot">
            <div class="row"><span class="avatar" style="background:var(--lime);color:var(--ink)">${esc(App.ui.initials(u.name))}</span><div class="grow"><div class="bold small">${esc(u.name)}</div><div class="small" style="color:#a9a2ae">${esc(u.role === "superadmin" ? "Super Admin" : u.role === "admin" ? "Admin" : S.myShop()?.name || "")}</div></div></div>
            <a href="#/notifications">${icon("bell", "sm")}Notifications${unread ? `<span class="count">${unread}</span>` : ""}</a>
            <a href="#/login">${icon("logout", "sm")}Switch account</a>
          </div>
        </aside>
        <main>
          <div class="row between show-m" style="margin-bottom:14px">
            <a class="logo" href="${homeFor(u)}"><i></i>${title}</a>
            <div class="row"><a class="icon-btn" href="#/notifications" aria-label="Notifications">${icon("bell", "sm")}${unread ? `<span class="dot">${unread}</span>` : ""}</a><a class="icon-btn" href="#/login" aria-label="Switch account">${icon("logout", "sm")}</a></div>
          </div>
          ${content}
        </main>
        <nav class="tabbar office-tabs" aria-label="Main">
          ${mobile.map((it) => `<a href="${it.href}" class="${on(it.href) ? "on" : ""}" aria-label="${it.label}">${icon(it.icon, "sm")}<span>${it.label.split(" ")[0]}</span>${it.count ? '<i class="dot"></i>' : ""}</a>`).join("")}
        </nav>
      </div>`;
  };
  App.shells = { customerShell, officeShell };

  // ---------- render ----------
  const root = () => document.getElementById("app");
  let lastPath = null;
  const render = () => {
    const { path, query } = parse();
    const u = S.me();
    if (!u && path !== "/login") { location.replace("#/login"); return; }
    let match = null, params = {};
    for (const r of App.routes) {
      const m = path.match(r.rx);
      if (m) { match = r; r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1]))); break; }
    }
    if (!match) { location.replace(homeFor(u)); return; }
    if (match.roles && u && !match.roles.includes(u.role)) { location.replace(homeFor(u)); return; }
    let html;
    try { html = match.view({ params, query, path }); }
    catch (e) { console.error(e); html = `<div class="page">${App.ui.empty("Something went wrong", e.message, `<a class="btn" href="${homeFor(u)}">Go home</a>`)}</div>`; }
    const y = path === lastPath ? scrollY : 0;
    root().innerHTML = html;
    document.title = (document.querySelector("[data-title]")?.dataset.title || "Flower Shop Marketplace");
    scrollTo(0, y);
    if (path !== lastPath) { const h = root().querySelector("h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    lastPath = path;
    root().querySelectorAll("[data-scroll-end]").forEach((el) => el.scrollIntoView({ block: "end" }));
  };
  App.render = render;

  // ---------- event delegation ----------
  const run = (fn) => { try { fn(); } catch (e) { toast(e.message, "x"); } };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el) return;
    const fn = App.actions[el.dataset.act];
    if (!fn) return;
    e.preventDefault();
    run(() => fn(el.dataset, el, e));
  });
  document.addEventListener("submit", (e) => {
    const form = e.target.closest("form[data-form]");
    if (!form) return;
    e.preventDefault();
    const fn = App.forms[form.dataset.form];
    if (fn) run(() => fn(Object.fromEntries(new FormData(form)), form));
  });
  document.addEventListener("change", (e) => {
    const el = e.target.closest("[data-change]");
    if (el && App.actions[el.dataset.change]) run(() => App.actions[el.dataset.change]({ ...el.dataset, value: el.value }, el, e));
  });

  // shared actions
  App.forms.search = ({ q }) => App.go(`#/search?q=${encodeURIComponent(q || "")}`);
  App.actions.login = ({ uid }) => { S.login(uid); location.hash = homeFor(S.me()); };
  App.actions.resetDemo = () => { App.ui.modal(`<div class="h2">Reset demo data?</div><p class="muted" style="margin:0">All orders, chats and changes you made will be replaced with the starting sample data.</p><div class="row"><button class="btn outline grow" data-close>Keep</button><button class="btn grow" data-act="resetConfirm">Reset</button></div>`); };
  App.actions.resetConfirm = () => { S.reset(); App.ui.closeModal(); toast("Demo data reset"); App.go(homeFor(S.me())); };

  // ---------- start ----------
  addEventListener("hashchange", render);
  S.subscribe(render);
  addEventListener("DOMContentLoaded", () => { S.init(); render(); });
})();
