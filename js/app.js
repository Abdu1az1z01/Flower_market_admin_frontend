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

  const AREA = (App.config && App.config.area) || "client";
  // One shared sign-in for every role (hi-fi): the app finds the role and opens its space.
  const loginHash = () => "#/login";
  const homeFor = (u) => (!u ? (AREA === "admin" ? "#/login" : "#/welcome") : S.isAdmin(u) ? "#/admin" : "#/"); // customers and sellers land on the marketplace
  App.homeFor = homeFor; App.loginHash = loginHash;
  const logoHtml = (href, tag = "") => `<a class="logo" href="${href}"><i></i>Florist${tag ? ` <span class="badge pink">${tag}</span>` : ""}</a>`;
  App.logo = logoHtml;

  // ---------- shells ----------
  const customerShell = (content, path) => {
    const u = S.me(); const unread = u ? S.myNotifications().filter((n) => !n.read).length : 0; const count = S.cartCount();
    const chats = u ? (S.myConversations ? S.myConversations().filter((c) => c.unread).length : 0) : 0;
    const nav = [["#/search", "Shops & flowers"], ["#/custom/new", "Custom bouquet"], ["#/orders", "Orders"]];
    const tabs = [["#/", "Home", "home"], ["#/search", "Search", "search"], ["#/custom/new", "Custom", "sparkle"], ["#/orders", "Orders", "package"], u ? ["#/profile", "Profile", "user"] : ["#/login", "Sign in", "user"]];
    const on = (h) => (h === "#/" ? path === "/" : ("#" + path).startsWith(h));
    return `
      <div class="shell">
        <header class="header"><div class="inner">
          ${logoHtml("#/")}
          <form class="search" data-form="search" role="search">${icon("search", "sm")}<input name="q" placeholder="Search bouquets, shops, flowers…" aria-label="Search" value="${esc(parse().query.q || "")}"></form>
          <nav aria-label="Main">${nav.map(([h, l]) => `<a href="${h}" class="${on(h) ? "on" : ""}">${l}</a>`).join("")}</nav>
          <div class="row" style="margin-left:auto">
            ${App.i18n.switcher("hide-m")}
            ${u ? `<a class="icon-btn hide-m" href="#/favorites" aria-label="Favorites" data-tip="Favorites">${icon("heart", "sm")}</a>
            <a class="icon-btn hide-m" href="#/chats" aria-label="Chats" data-tip="Chats">${icon("chat", "sm")}${chats ? `<span class="dot">${chats}</span>` : ""}</a>
            <a class="icon-btn" href="#/notifications" aria-label="Notifications" data-tip="Notifications">${icon("bell", "sm")}${unread ? `<span class="dot">${unread}</span>` : ""}</a>` : ""}
            <a class="icon-btn" href="#/cart" aria-label="Cart" data-tip="Cart">${icon("bag", "sm")}${count ? `<span class="dot">${count}</span>` : ""}</a>
            ${u ? `<a class="avatar hide-m" href="#/profile" aria-label="Profile" data-tip="Profile">${esc(App.ui.initials(u.name))}</a>` : `<a class="btn sm" href="#/login" style="min-height:44px;padding:0 20px">Sign in</a>`}
          </div>
        </div></header>
        ${content}
        <footer class="footer"><div class="inner">
          <a class="logo" href="#/"><i></i>Florist</a>
          <nav aria-label="Footer"><a href="#/welcome">About</a><a href="#/search">Shops</a><a href="#/notifications">Help</a></nav>${App.i18n.switcher("on-dark")}
          <span class="small">© 2026 Florist</span>
        </div></footer>
        <nav class="tabbar" aria-label="Main">
          ${tabs.map(([h, l, ic]) => `<a href="${h}" class="${on(h) ? "on" : ""}" aria-label="${l}">${icon(ic, "sm")}<span>${l}</span></a>`).join("")}
        </nav>
      </div>`;
  };

  const officeShell = (content, path, items, title) => {
    const u = S.me(); const unread = S.myNotifications().filter((n) => !n.read).length;
    const on = (h) => ("#" + path === h) || (h.split("/").length > 2 && ("#" + path).startsWith(h + "/"));
    const link = (it) => it.group ? `<div class="group">${it.group}</div>` :
      `<a href="${it.href}" class="${on(it.href) ? "on" : ""}">${icon(it.icon, "sm")}${it.label}${it.count ? `<span class="count">${it.count}</span>` : ""}</a>`;
    const mobile = items.filter((i) => i.href && i.mobile);
    const isAdm = S.isAdmin(u);
    const sub = u.role === "superadmin" ? "Super Admin" : u.role === "admin" ? "Admin" : S.myShop()?.name || "";
    const av = `<span class="avatar" style="${isAdm ? "background:var(--green);color:#fff" : ""}">${esc(App.ui.initials(u.name))}</span>`;
    return `
      <div class="office">
        <aside class="sidebar">
          ${logoHtml(isAdm ? homeFor(u) : "#/florist", isAdm ? "Admin" : "Seller")}
          ${isAdm ? "" : `<a href="#/" class="back-market">${icon("back", "sm")}Back to Marketplace</a>`}
          ${items.map(link).join("")}
          <div class="foot">
            <div style="padding:6px 12px">${App.i18n.switcher()}</div>
            <a href="#/notifications" class="${path === "/notifications" ? "on" : ""}">${icon("bell", "sm")}Notifications${unread ? `<span class="count">${unread}</span>` : ""}</a>
            <div class="me">${av}<div class="grow"><div class="bold small">${esc(u.name)}</div><div class="small muted">${esc(sub)}</div></div><a href="#/logout" aria-label="Sign out" data-tip="Sign out" data-tip-pos="top" style="padding:6px;color:var(--muted)">${icon("logout", "sm")}</a></div>
          </div>
        </aside>
        <main>
          <div class="topbar">
            <form class="search" data-form="${isAdm ? "noop" : "search"}" role="search">${icon("search", "sm")}<input name="q" placeholder="Search…" aria-label="Search"></form>
            <span class="grow"></span>
            <a class="icon-btn" href="#/notifications" aria-label="Notifications" data-tip="Notifications">${icon("bell", "sm")}${unread ? `<span class="dot">${unread}</span>` : ""}</a>
            ${av}
          </div>
          <div class="row between show-m" style="margin-bottom:16px">
            ${logoHtml(isAdm ? homeFor(u) : "#/florist", isAdm ? "Admin" : "Seller")}
            <div class="row">${App.i18n.switcher("sm")}${isAdm ? "" : `<a class="icon-btn" href="#/" aria-label="Back to Marketplace" data-tip="Back to Marketplace">${icon("home", "sm")}</a>`}<a class="icon-btn" href="#/notifications" aria-label="Notifications" data-tip="Notifications">${icon("bell", "sm")}${unread ? `<span class="dot">${unread}</span>` : ""}</a><a class="icon-btn" href="#/logout" aria-label="Sign out" data-tip="Sign out">${icon("logout", "sm")}</a></div>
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
    if (path === "/logout") { location.replace(AREA === "admin" ? "#/login" : "#/welcome"); S.logout(); return; }
    if (path === "/" && !S.me() && AREA !== "admin" && !sessionStorage.getItem("florist.browse")) { location.replace("#/welcome"); return; }
    if (path === "/" && AREA === "admin") { location.replace(S.me() ? homeFor(S.me()) : "#/login"); return; }
    const u = S.me();
    let match = null, params = {};
    for (const r of App.routes) {
      const m = path.match(r.rx);
      if (m) { match = r; r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1]))); break; }
    }
    if (!match) { location.replace(homeFor(u)); return; }
    if (match.roles && !u && !match.roles.includes("guest")) { location.replace(loginHash() + "?next=" + encodeURIComponent(location.hash.slice(1))); return; }
    if (match.roles && u && !match.roles.includes(u.role)) { location.replace(homeFor(u)); return; }
    let html;
    try { html = match.view({ params, query, path }); }
    catch (e) { console.error(e); html = `<div class="page">${App.ui.empty("Something went wrong", e.message, `<a class="btn" href="${homeFor(u)}">Go home</a>`)}</div>`; }
    const y = path === lastPath ? scrollY : 0;
    root().innerHTML = html;
    document.title = (document.querySelector("[data-title]")?.dataset.title || "Florist");
    scrollTo(0, y);
    if (path !== lastPath) { const h = root().querySelector("h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    lastPath = path;
    root().querySelectorAll("[data-scroll-end]").forEach((el) => el.scrollIntoView({ block: "end" }));
  };
  App.render = render;

  // ---------- event delegation ----------
  const run = (fn) => {
    try { const r = fn(); if (r && typeof r.catch === "function") r.catch((e) => toast(e.message, "x")); }
    catch (e) { toast(e.message, "x"); }
  };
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
  App.actions.goto = ({ href }, el, e) => { if (e.target.closest("button")) return; App.go(href); };
  App.forms.noop = () => {};
  App.actions.lang = () => App.i18n.toggle();
  App.forms.search = ({ q }) => App.go(`#/search?q=${encodeURIComponent(q || "")}`);
  App.actions.resetDemo = () => { App.ui.modal(`<div class="h2">Reset demo data?</div><p class="muted" style="margin:0">All orders, chats and changes you made will be replaced with the starting sample data.</p><div class="row"><button class="btn outline grow" data-close>Keep</button><button class="btn grow" data-act="resetConfirm">Reset</button></div>`); };
  App.actions.resetConfirm = () => { S.reset(); App.ui.closeModal(); toast("Demo data reset"); App.go(homeFor(S.me())); };

  // ---------- start ----------
  addEventListener("hashchange", render);
  S.subscribe(render);
  addEventListener("DOMContentLoaded", () => { S.init(); render(); });
})();
