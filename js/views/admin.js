/* =========================================================
   Admin views. Every screen checks the admin's permissions;
   the Super Admin has all of them. Admins never get access
   to private chat content.
   ========================================================= */
(() => {
  const { esc, icon, thumb, money, dateTime, ago, badge, toast, modal, closeModal, empty } = App.ui;
  const S = App.store;
  const A = ["admin", "superadmin"];
  const PERMS = [["verifications", "Verifications"], ["shops", "Shops"], ["reports", "Reports"], ["appeals", "Appeals"], ["categories", "Categories"]];

  App.adminShell = (body, path) => {
    const u = S.me();
    const pending = S.data.shops.filter((s) => s.verification === "pending").length;
    const reports = S.data.reports.filter((r) => r.status === "open").length;
    const appeals = S.data.appeals.filter((a) => a.status === "open").length;
    const items = [
      S.can("verifications") && { href: "#/admin/verifications", label: "Verifications", icon: "shield", count: pending, mobile: true },
      S.can("shops") && { href: "#/admin/shops", label: "Shops", icon: "store", mobile: true },
      S.can("reports") && { href: "#/admin/reports", label: "Reports", icon: "flag", count: reports, mobile: true },
      S.can("appeals") && { href: "#/admin/appeals", label: "Appeals", icon: "doc", count: appeals, mobile: true },
      S.can("categories") && { href: "#/admin/categories", label: "Categories", icon: "tag", mobile: true },
      u.role === "superadmin" && { group: "Super Admin" },
      u.role === "superadmin" && { href: "#/admin/admins", label: "Admins & permissions", icon: "users" },
      u.role === "superadmin" && { href: "#/admin/audit", label: "Audit log", icon: "list" },
    ].filter(Boolean);
    return App.shells.officeShell(`<div data-title="Admin · Florist">${body}</div>`, path, items, "admin");
  };
  const view = (path, body) => App.adminShell(body, path);
  const noAccess = (path) => view(path, empty("No access", "The Super Admin hasn't given you permission for this section."));

  // Land on the first section this admin may use.
  App.route("/admin", A, () => {
    const first = PERMS.find(([p]) => S.can(p));
    location.replace(first ? `#/admin/${first[0]}` : S.me().role === "superadmin" ? "#/admin/admins" : "#/admin/none");
    return "";
  });
  App.route("/admin/none", A, () => noAccess("/admin/none"));

  // ---------- verifications ----------
  App.route("/admin/verifications", A, ({ query }) => {
    if (!S.can("verifications")) return noAccess("/admin/verifications");
    const f = query.f || "pending";
    const list = S.data.shops.filter((s) => (f === "all" ? true : s.verification === f)).sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));
    const sel = S.shop(query.id) || list[0];
    return view("/admin/verifications", `
      <div class="topline"><div><h1 class="h1">Florist verifications</h1><div class="small muted bold">Shops go live right after sign-up. Check documents here and restrict a shop only if something is wrong.</div></div>
        <div class="chips">${[["pending", "To review"], ["verified", "Verified"], ["all", "All"]].map(([k, l]) => `<a class="chip ${f === k ? "on" : ""}" href="#/admin/verifications?f=${k}">${l} · ${S.data.shops.filter((s) => k === "all" || s.verification === k).length}</a>`).join("")}</div></div>
      ${list.length ? `<div class="split">
        <div class="card" style="padding:6px"><div class="table-wrap"><table class="t">
          <thead><tr><th>Shop</th><th>Florist</th><th>Registered</th><th>Docs</th><th>Status</th></tr></thead>
          <tbody>${list.map((s) => `<tr class="click" data-act="goto" data-href="#/admin/verifications?f=${f}&id=${s.id}" style="${sel && sel.id === s.id ? "background:var(--bloom-soft)" : ""}">
            <td><div class="row">${thumb(s.art, 38, 999)}<b>${esc(s.name)}</b></div></td><td>${esc(S.user(s.ownerId).name)}</td><td class="small">${ago(s.registeredAt)}</td><td>${s.docs.length}</td>
            <td>${badge(s.verification)} ${s.status === "restricted" ? badge("restricted") : ""}</td></tr>`).join("")}</tbody></table></div></div>
        ${sel ? `<div class="card hard col" style="gap:12px">
          <div class="row between"><div class="h3">${esc(sel.name)}</div>${badge(sel.status === "active" ? "active" : "restricted")}</div>
          <div class="small muted">${esc(S.user(sel.ownerId).name)} · ${esc(sel.address)} · ${S.data.products.filter((p) => p.shopId === sel.id).length} products · ${S.data.suborders.filter((x) => x.shopId === sel.id).length} suborders</div>
          <div class="caps">Documents</div>
          ${sel.docs.map((d) => `<div class="row card flat" style="padding:10px">${icon("doc", "sm")}<span class="grow small bold">${esc(d)}</span><button class="link small" data-act="openDoc" data-name="${esc(d)}">Open</button></div>`).join("")}
          <div class="row wrap">
            ${S.can("shops") && sel.status === "active" ? `<button class="btn outline sm grow" data-act="restrict" data-id="${sel.id}">Restrict shop</button>` : ""}
            ${sel.verification !== "verified" ? `<button class="btn dark sm grow" data-act="verify" data-id="${sel.id}">Mark verified</button>` : `<span class="small muted bold">Verified</span>`}
          </div></div>` : ""}
      </div>` : empty("Nothing to review", "New florist documents will show up here.")}`);
  });
  App.actions.openDoc = ({ name }) => modal(`<div class="h2">${esc(name)}</div><div class="card" style="height:260px;display:grid;place-items:center;background:var(--cream)"><span class="muted bold">Document preview (signed URL from private object storage)</span></div><button class="btn outline" data-close>Close</button>`);
  App.actions.verify = ({ id }) => { S.verifyShop(id); toast("Shop verified"); };
  App.actions.restrict = ({ id }) => modal(`<form data-form="restrict" class="col" style="gap:14px"><div class="h2">Restrict ${esc(S.shop(id).name)}?</div>
    <p class="muted" style="margin:0">Their products disappear from the catalog. The florist can submit an appeal.</p>
    <input type="hidden" name="id" value="${id}">
    <label class="field"><span>Reason</span><select class="select" name="reason"><option>Documents don't match the shop</option><option>Repeated customer complaints</option><option>Asking customers to pay outside the app</option><option>Other policy violation</option></select></label>
    <div class="row"><button type="button" class="btn outline grow" data-close>Cancel</button><button class="btn grow">Restrict</button></div></form>`);
  App.forms.restrict = ({ id, reason }) => { S.restrictShop(id, reason); closeModal(); toast("Shop restricted"); };

  // ---------- shops ----------
  App.route("/admin/shops", A, () => {
    if (!S.can("shops")) return noAccess("/admin/shops");
    return view("/admin/shops", `<div class="topline"><h1 class="h1">Shops</h1></div>
      <div class="card" style="padding:6px"><div class="table-wrap"><table class="t"><thead><tr><th>Shop</th><th>Florist</th><th>Rating</th><th>Products</th><th>Verification</th><th>Status</th><th></th></tr></thead><tbody>
      ${S.data.shops.map((s) => `<tr><td><div class="row">${thumb(s.art, 38, 999)}<div><b>${esc(s.name)}</b><div class="small muted">${esc(s.address)}</div></div></div></td><td>${esc(S.user(s.ownerId).name)}</td><td>${s.rating}</td>
        <td>${S.data.products.filter((p) => p.shopId === s.id).length}</td><td>${badge(s.verification)}</td><td>${badge(s.status === "active" ? "active" : "restricted")}${s.restrictedReason ? `<div class="small muted">${esc(s.restrictedReason)}</div>` : ""}</td>
        <td>${s.status === "active" ? `<button class="btn sm outline" data-act="restrict" data-id="${s.id}">Restrict</button>` : `<button class="btn sm dark" data-act="reactivate" data-id="${s.id}">Reactivate</button>`}</td></tr>`).join("")}
      </tbody></table></div></div>`);
  });
  App.actions.reactivate = ({ id }) => { S.reactivateShop(id); toast("Shop is live again"); };

  // ---------- reports ----------
  const reportTarget = (r) => {
    if (r.targetType === "product") { const p = S.product(r.targetId); return p ? `<div class="row">${thumb(p.art, 52)}<div class="small"><b>${esc(p.name)}</b><br><span class="muted">${esc(S.shop(p.shopId).name)} · ${badge(p.status)}</span></div></div>` : ""; }
    if (r.targetType === "review") { const rv = S.data.reviews.find((x) => x.id === r.targetId); return rv ? `<div class="small card flat" style="background:var(--cream)">“${esc(rv.text)}”${rv.removed ? ` ${badge("dismissed", "Removed")}` : ""}</div>` : ""; }
    if (r.targetType === "chat") return `<div class="notice dark small">${icon("lock", "sm")}<span>Message content is hidden. Admins can't read private chats. Shop: ${esc(S.shop(r.targetId)?.name || "")}</span></div>`;
    return "";
  };
  const reportActions = { product: [["hide_product", "Hide product"]], review: [["remove_review", "Remove review"]], chat: [["warn_florist", "Warn florist"]] };
  App.route("/admin/reports", A, ({ query }) => {
    if (!S.can("reports")) return noAccess("/admin/reports");
    const f = query.f || "open";
    const list = S.data.reports.filter((r) => (f === "open" ? r.status === "open" : r.status !== "open"));
    return view("/admin/reports", `
      <div class="topline"><h1 class="h1">Reports</h1><div class="chips">${[["open", "Open"], ["closed", "Closed"]].map(([k, l]) => `<a class="chip ${f === k ? "on" : ""}" href="#/admin/reports?f=${k}">${l} · ${S.data.reports.filter((r) => (k === "open" ? r.status === "open" : r.status !== "open")).length}</a>`).join("")}</div></div>
      ${list.length ? `<div class="grid grid-3">${list.map((r) => `<div class="card col">
        <div class="row between">${badge({ product: "new", review: "offer_sent", chat: "preparing" }[r.targetType], r.targetType)}<span class="small muted">${ago(r.at)}</span></div>
        <b>${esc(r.reason)}</b>
        ${reportTarget(r)}
        <div class="small muted">Reported by ${esc(S.user(r.reporterId)?.name || "user")}</div>
        ${r.status === "open" ? `<div class="row"><button class="btn sm outline grow" data-act="resolve" data-id="${r.id}" data-a="dismiss">Dismiss</button>${(reportActions[r.targetType] || []).map(([a, l]) => `<button class="btn sm dark grow" data-act="resolve" data-id="${r.id}" data-a="${a}">${l}</button>`).join("")}</div>` : `<div>${badge(r.status)} <span class="small muted">${esc((r.action || "").replace("_", " "))}</span></div>`}
      </div>`).join("")}</div>` : empty("No reports", "Nothing needs moderation right now.")}`);
  });
  App.actions.resolve = ({ id, a }) => { S.resolveReport(id, a); toast("Report closed"); };

  // ---------- appeals ----------
  App.route("/admin/appeals", A, () => {
    if (!S.can("appeals")) return noAccess("/admin/appeals");
    const list = S.data.appeals;
    return view("/admin/appeals", `<div class="topline"><h1 class="h1">Appeals</h1></div>
      ${list.length ? `<div class="col">${list.map((a) => { const s = S.shop(a.shopId); return `<div class="card row wrap">
        ${thumb(s.art, 48, 999)}<div class="grow"><b>${esc(s.name)}</b> <span class="small muted">· ${ago(a.at)}</span><div class="small">Restricted for: ${esc(s.restrictedReason || "—")}</div><div style="margin-top:4px">“${esc(a.reason)}”</div></div>
        ${a.status === "open" ? `<div class="row"><button class="btn sm outline" data-act="appealDecide" data-id="${a.id}" data-ok="0">Reject</button><button class="btn sm dark" data-act="appealDecide" data-id="${a.id}" data-ok="1">Approve & reactivate</button></div>` : badge(a.status === "approved" ? "verified" : "restricted", a.status)}
      </div>`; }).join("")}</div>` : empty("No appeals", "Restricted florists can appeal from their dashboard.")}`);
  });
  App.actions.appealDecide = ({ id, ok }) => { S.decideAppeal(id, ok === "1"); toast(ok === "1" ? "Appeal approved" : "Appeal rejected"); };

  // ---------- categories ----------
  App.route("/admin/categories", A, () => {
    if (!S.can("categories")) return noAccess("/admin/categories");
    return view("/admin/categories", `<div class="topline"><h1 class="h1">Categories</h1>
      <form class="row" data-form="category"><input class="input" name="name" placeholder="New category" aria-label="New category name" style="width:220px"><button class="btn sm">${icon("plus", "sm")}Add</button></form></div>
      <div class="card list" style="max-width:640px">${S.data.categories.map((c) => `<div class="list-row"><span class="grow bold">${esc(c.name)}</span><span class="small muted">${S.data.products.filter((p) => p.categoryId === c.id).length} products</span><button class="toggle" data-act="cat" data-id="${c.id}" aria-pressed="${c.active}" aria-label="${esc(c.name)} active"></button></div>`).join("")}</div>`);
  });
  App.actions.cat = ({ id }) => S.toggleCategory(id);
  App.forms.category = ({ name }) => { S.addCategory(name.trim()); toast("Category added"); };

  // ---------- admins & permissions (Super Admin only) ----------
  App.route("/admin/admins", A, () => {
    if (S.me().role !== "superadmin") return noAccess("/admin/admins");
    const admins = S.data.users.filter((u) => u.role === "admin" || u.role === "superadmin");
    return view("/admin/admins", `
      <div class="topline"><div><h1 class="h1">Admins & permissions</h1><div class="small muted bold">Only you can add admins and change what they can access. 2FA is required for every admin.</div></div><button class="btn sm" data-act="addAdmin">${icon("plus", "sm")}Add admin</button></div>
      <div class="card" style="padding:6px"><div class="table-wrap"><table class="t">
        <thead><tr><th>Admin</th><th>2FA</th>${PERMS.map(([, l]) => `<th>${l}</th>`).join("")}<th></th></tr></thead>
        <tbody>${admins.map((a) => `<tr><td><div class="row"><span class="avatar" style="background:${a.role === "superadmin" ? "var(--lime)" : "var(--violet-soft)"}">${esc(App.ui.initials(a.name))}</span><div><b>${esc(a.name)}</b><div class="small muted">${esc(a.email)}</div></div></div></td>
          <td>${a.twoFA ? badge("verified", "On") : badge("pending", "Pending")}${a.status === "blocked" ? " " + badge("blocked") : ""}</td>
          ${a.role === "superadmin" ? `<td colspan="${PERMS.length + 1}" class="small muted bold">Full access, can't be changed</td>` : PERMS.map(([p, l]) => `<td><button class="toggle" data-act="perm" data-u="${a.id}" data-p="${p}" aria-pressed="${a.perms.includes(p)}" aria-label="${esc(a.name)}: ${l}"></button></td>`).join("") + `<td><button class="btn sm ${a.status === "blocked" ? "dark" : "outline"}" data-act="blockAdmin" data-u="${a.id}" data-b="${a.status === "blocked" ? "0" : "1"}">${a.status === "blocked" ? "Unblock" : "Block"}</button></td>`}
        </tr>`).join("")}</tbody></table></div></div>
      <div class="notice dark" style="margin-top:16px">${icon("lock", "sm")}<span>Every change is written to the audit log. After 5 failed logins an admin is locked out for 15 minutes.</span></div>`);
  });
  App.actions.perm = ({ u, p }) => S.togglePermission(u, p);
  App.actions.addAdmin = () => modal(`<form data-form="addAdmin" class="col" style="gap:14px"><div class="h2">Invite an admin</div>
    <label class="field"><span>Name</span><input class="input" name="name" required></label>
    <label class="field"><span>Email</span><input class="input" type="email" name="email" required></label>
    <div class="small muted">You'll get a temporary password to pass on. They set up 2FA on first sign-in and start with no permissions.</div>
    <div class="row"><button type="button" class="btn outline grow" data-close>Cancel</button><button class="btn grow">Create admin</button></div></form>`);
  App.forms.addAdmin = async ({ name, email }) => {
    const temp = await S.addAdmin(name.trim(), email.trim());
    modal(`<div class="h2">Admin account created</div>
      <p class="muted" style="margin:0">Send these details to ${esc(name)} over a secure channel. They set up 2FA on first sign-in and start with no permissions.</p>
      <div class="card flat col" style="gap:6px"><div class="row between"><span class="muted">Email</span><b>${esc(email.trim().toLowerCase())}</b></div><div class="row between"><span class="muted">Temporary password</span><code style="font-size:18px">${esc(temp)}</code></div></div>
      <button class="btn" data-close>Done</button>`);
  };
  App.actions.blockAdmin = ({ u, b }) => { S.setAdminBlocked(u, b === "1"); toast(b === "1" ? "Admin blocked" : "Admin unblocked"); };

  // ---------- audit log ----------
  App.route("/admin/audit", A, () => {
    if (S.me().role !== "superadmin") return noAccess("/admin/audit");
    return view("/admin/audit", `<div class="topline"><h1 class="h1">Audit log</h1></div>
      <div class="card" style="padding:6px"><div class="table-wrap"><table class="t"><thead><tr><th>When</th><th>Admin</th><th>Action</th><th>Target</th><th>Details</th></tr></thead><tbody>
      ${S.data.auditLogs.map((l) => `<tr><td class="small">${dateTime(l.at)}</td><td>${esc(S.user(l.adminId)?.name || "")}</td><td><code>${esc(l.action)}</code></td><td>${esc(l.target)}</td><td class="small muted">${esc(l.details)}</td></tr>`).join("")}
      </tbody></table></div></div>`);
  });
})();
