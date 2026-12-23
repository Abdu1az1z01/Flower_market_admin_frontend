/* =========================================================
   Shared views: notifications.
   ========================================================= */
(() => {
  const { esc, icon, ago, empty } = App.ui;
  const S = App.store;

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
