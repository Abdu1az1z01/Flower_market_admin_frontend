/* =========================================================
   Shared views: demo sign-in and notifications.
   ========================================================= */
(() => {
  const { esc, icon, art, ago, empty } = App.ui;
  const S = App.store;

  // Demo sign-in. A real build calls POST /auth/login and stores the JWT pair.
  App.route("/login", null, () => {
    const roleLabel = { customer: "Customer", florist: "Florist", admin: "Admin", superadmin: "Super Admin" };
    const tone = { customer: "var(--bloom-soft)", florist: "var(--lime)", admin: "var(--violet-soft)", superadmin: "var(--ink);color:var(--lime)" };
    const group = (title, roles) => `<div class="caps" style="margin-top:6px">${title}</div>` +
      S.data.users.filter((u) => roles.includes(u.role)).map((u) => {
        const sub = u.role === "florist" ? S.shop(u.shopId)?.name : u.role === "admin" ? `Can manage: ${u.perms.join(", ") || "nothing yet"}` : u.role === "superadmin" ? "All permissions" : u.email;
        return `<button class="option role-card" data-act="login" data-uid="${u.id}">
          <span class="avatar" style="background:${tone[u.role]}">${esc(App.ui.initials(u.name))}</span>
          <span class="grow"><b>${esc(u.name)}</b> <span class="badge neutral">${roleLabel[u.role]}</span><br><span class="small muted">${esc(sub || "")}</span></span>${icon("next", "sm")}</button>`;
      }).join("");
    return `<div class="login" data-title="Sign in · Flower Shop">
      <div class="side-art">${art("peony")}</div>
      <main class="form">
        <a class="logo"><i></i>flower.shop</a>
        <h1 class="display" style="font-size:clamp(30px,4vw,44px)">Pick a demo account</h1>
        <p class="muted" style="margin:0">This front end runs on sample data saved in your browser. Each account sees the screens for its role.</p>
        ${group("Customers", ["customer"])}
        ${group("Florists", ["florist"])}
        ${group("Admins", ["superadmin", "admin"])}
        <button class="link small" style="align-self:flex-start;min-height:44px" data-act="resetDemo">Reset demo data</button>
      </main></div>`;
  });

  App.route("/notifications", null, () => {
    const u = S.me();
    const list = S.myNotifications();
    const unread = list.filter((n) => !n.read).length;
    const body = `
      <div class="row between wrap" style="margin-bottom:16px"><h1 class="h1">Notifications</h1>${unread ? `<button class="btn sm outline" data-act="readAll">Mark all as read</button>` : ""}</div>
      ${list.length ? `<div class="card list">${list.map((n) => `<a class="list-row" href="${n.link || "#"}" data-act="openNote" data-id="${n.id}" data-link="${esc(n.link || "")}">
          <span class="icon-btn" style="width:36px;height:36px;border-width:1.5px;${n.read ? "" : "background:var(--lime)"}">${icon("bell", "xs")}</span>
          <span class="grow"><span class="${n.read ? "" : "bold"}">${esc(n.text)}</span><br><span class="small muted">${ago(n.at)}</span></span>${icon("next", "sm")}</a>`).join("")}</div>`
        : empty("All caught up", "New orders, offers and messages will show up here.")}`;
    if (u.role === "customer") return App.shells.customerShell(`<main class="page narrow" data-title="Notifications">${body}</main>`, "/notifications");
    return u.role === "florist" ? App.floristShell(body, "/notifications") : App.adminShell(body, "/notifications");
  });
  App.actions.readAll = () => S.markNotificationsRead();
  App.actions.openNote = ({ id, link }) => { const n = S.data.notifications.find((x) => x.id === id); if (n) n.read = true; S.emit(); if (link) App.go(link); };
})();
