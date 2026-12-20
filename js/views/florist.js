/* =========================================================
   Florist views (one shop per florist): dashboard,
   suborders, products, custom requests, chats, shop, payouts.
   ========================================================= */
(() => {
  const { esc, icon, art, thumb, money, time, dateTime, ago, badge, toast, modal, closeModal, empty } = App.ui;
  const S = App.store;
  const F = ["florist"];

  App.floristShell = (body, path) => {
    const s = S.myShop();
    const newSubs = S.shopSuborders(s.id).filter((x) => x.status === "new").length;
    const reqs = S.data.customRequests.filter((r) => r.shopId === s.id && r.status === "awaiting_offer").length;
    const items = [
      { href: "#/florist", label: "Dashboard", icon: "chart", mobile: true },
      { href: "#/florist/orders", label: "Suborders", icon: "package", count: newSubs, mobile: true },
      { href: "#/florist/products", label: "Products", icon: "grid", mobile: true },
      { href: "#/florist/requests", label: "Custom requests", icon: "sparkle", count: reqs, mobile: true },
      { href: "#/florist/chats", label: "Chats", icon: "chat", mobile: true },
      { group: "Shop" },
      { href: "#/florist/shop", label: "Shop profile", icon: "store" },
      { href: "#/florist/payouts", label: "Payouts", icon: "wallet" },
    ];
    return App.shells.officeShell(`<div data-title="${esc(s.name)} · Florist">${body}</div>`, path, items, "florist");
  };
  const view = (path, body) => App.floristShell(body, path);
  const restrictedBanner = (s) => s.status !== "restricted" ? "" : `
    <div class="card hard col" style="background:var(--danger-soft);margin-bottom:18px">
      <div class="h3">Your shop is restricted</div><div>Reason: ${esc(s.restrictedReason || "")}. Customers can't see your products until this is resolved.</div>
      ${S.data.appeals.some((a) => a.shopId === s.id && a.status === "open") ? `<div class="badge amber" style="align-self:flex-start">Appeal under review</div>` : `<button class="btn dark sm" style="align-self:flex-start" data-act="appeal">Submit an appeal</button>`}
    </div>`;
  App.actions.appeal = () => modal(`<form data-form="appeal" class="col" style="gap:14px"><div class="h2">Appeal the restriction</div>
    <label class="field"><span>Explain what happened</span><textarea class="textarea" name="reason" required minlength="10"></textarea></label>
    <div class="row"><button type="button" class="btn outline grow" data-close>Cancel</button><button class="btn grow">Send appeal</button></div></form>`);
  App.forms.appeal = ({ reason }) => { S.submitAppeal(reason); closeModal(); toast("Appeal sent to the admins"); };

  const subRow = (so) => {
    const o = S.order(so.orderId);
    return `<tr class="click" data-act="goto" data-href="#/florist/orders/${so.id}">
      <td><b>${so.number}</b><div class="small muted">${ago(so.createdAt)}</div></td>
      <td>${so.items.map((i) => `${esc(i.name)} <span class="muted">${esc(i.size)} ×${i.qty}</span>`).join("<br>")}</td>
      <td>${o.fulfillment === "delivery" ? badge("courier_assigned", `Courier · ${S.subordersOf(o.id).length} shop${S.subordersOf(o.id).length > 1 ? "s" : ""}`) : badge("neutral", "Pickup")}</td>
      <td class="small bold">${o.fulfillment === "pickup" ? esc(so.pickupSlot) : esc(o.window || "")}</td>
      <td>${badge(o.status === "cancelled" ? "cancelled" : so.status)}</td>
      <td style="text-align:right">${nextAction(so, true)}</td></tr>`;
  };
  // Compact version for the dashboard
  const subCard = (so) => {
    const o = S.order(so.orderId); const n = S.subordersOf(o.id).length;
    return `<div class="list-row wrap" style="flex-wrap:wrap">
      <a href="#/florist/orders/${so.id}" class="grow" style="text-decoration:none;min-width:220px">
        <div class="row wrap"><b>${so.number}</b>${badge(so.status)}${o.fulfillment === "delivery" ? badge("courier_assigned", `Courier · ${n} shop${n > 1 ? "s" : ""}`) : badge("neutral", "Pickup")}</div>
        <div class="small">${so.items.map((i) => `${esc(i.name)} ${esc(i.size)} ×${i.qty}`).join(", ")}</div>
        <div class="small muted bold">${esc(o.fulfillment === "pickup" ? so.pickupSlot : o.window || "")} · ${ago(so.createdAt)}</div></a>
      ${nextAction(so, true)}</div>`;
  };
  App.actions.goto = ({ href }, el, e) => { if (e.target.closest("button")) return; App.go(href); };
  const nextAction = (so, small) => {
    const o = S.order(so.orderId);
    if (o.status === "cancelled") return "";
    const b = (st, label, cls = "") => `<button class="btn ${small ? "sm" : "block"} ${cls}" data-act="subStatus" data-id="${so.id}" data-st="${st}">${label}</button>`;
    if (so.status === "new") return b("preparing", "Start preparing", "dark");
    if (so.status === "preparing") return b("ready", "Mark as ready");
    if (so.status === "ready" && o.fulfillment === "pickup") return b("picked_up", "Customer picked up", "dark");
    if (so.status === "ready") return `<span class="small muted bold">${S.deliveryOf(o.id)?.status === "courier_assigned" ? "Courier on the way" : "Waiting for other shops"}</span>`;
    return "";
  };
  App.actions.subStatus = ({ id, st }) => {
    S.setSuborderStatus(id, st);
    toast({ preparing: "Marked as preparing", ready: "Marked as ready", picked_up: "Marked as picked up", unavailable: "Customer notified" }[st]);
  };

  // ---------- dashboard ----------
  App.route("/florist", F, () => {
    const s = S.myShop(); const subs = S.shopSuborders(s.id);
    const today = subs.filter((x) => new Date(x.createdAt).toDateString() === new Date().toDateString());
    const active = subs.filter((x) => ["new", "preparing", "ready"].includes(x.status) && S.order(x.orderId).status !== "cancelled");
    const reqs = S.data.customRequests.filter((r) => r.shopId === s.id && r.status === "awaiting_offer");
    const payouts = S.data.payouts.filter((p) => p.shopId === s.id);
    const lowStock = S.data.products.filter((p) => p.shopId === s.id).flatMap((p) => p.variants.filter((v) => v.stock !== "in").map((v) => ({ p, v })));
    return view("/florist", `
      ${restrictedBanner(s)}
      <div class="topline"><div><div class="small muted bold">${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</div><h1 class="h1">${esc(s.name)}</h1></div>
        <div class="row">${badge(s.status === "active" ? "active" : "restricted", s.status === "active" ? `Open · ${s.open[0]}–${s.open[1]}` : "Restricted")}${s.verification === "pending" ? badge("pending", "Documents in review") : ""}<a class="btn sm" href="#/florist/products/new">${icon("plus", "sm")}New product</a></div></div>
      <div class="grid grid-4">
        <div class="stat ink"><span class="caps">Today's suborders</span><b>${today.length}</b><span class="small">${active.length} still open</span></div>
        <div class="stat pink"><span class="caps">Net payouts</span><b>${money(payouts.reduce((n, p) => n + p.net, 0))}</b><span class="small">after ${Math.round(S.COMMISSION * 100)}% fee</span></div>
        <div class="stat"><span class="caps">Rating</span><b>${s.rating}</b><span class="small muted">${s.reviewCount} reviews</span></div>
        <a class="stat violet" href="#/florist/requests" style="text-decoration:none"><span class="caps">Custom requests</span><b>${reqs.length}</b><span class="small">waiting for your offer</span></a>
      </div>
      <div class="split" style="margin-top:22px">
        <div class="card" style="padding:8px 8px 0">
          <div class="row between" style="padding:8px 12px"><h2 class="h3">Needs action</h2><a class="link small" href="#/florist/orders">All suborders</a></div>
          ${active.length ? `<div class="list" style="padding:0 12px">${active.map(subCard).join("")}</div>` : `<p class="muted" style="padding:0 12px 16px">Nothing to prepare right now.</p>`}
        </div>
        <div class="col" style="gap:16px">
          <div class="card violet-soft col">
            <div class="row between"><h2 class="h3">Custom requests</h2>${reqs.length ? badge("offer_sent", `${reqs.length} new`) : ""}</div>
            ${reqs.length ? reqs.map((r) => `<a class="row card flat" href="#/florist/requests/${r.id}" style="text-decoration:none;padding:10px">
              <span class="avatar" style="background:var(--bloom-soft)">${esc(App.ui.initials(S.user(r.customerId).name))}</span>
              <span class="grow"><b>${esc(S.user(r.customerId).name)}</b><br><span class="small muted">${esc(r.occasion)} · ${money(r.budget[0])}–${money(r.budget[1])}</span></span><span class="btn sm dark">Offer</span></a>`).join("") : `<p class="muted small" style="margin:0">No new requests.</p>`}
          </div>
          <div class="card col">
            <h2 class="h3">Stock to check</h2>
            ${lowStock.length ? lowStock.map(({ p, v }) => `<a class="row" href="#/florist/products/${p.id}" style="text-decoration:none">${thumb(p.art, 44, 10)}<span class="grow"><b class="small">${esc(p.name)}</b><br><span class="small muted">Size ${esc(v.size)}</span></span>${badge(v.stock)}</a>`).join("") : `<p class="muted small" style="margin:0">Everything is in stock.</p>`}
          </div>
        </div>
      </div>`);
  });

  // ---------- suborders ----------
  App.route("/florist/orders", F, ({ query }) => {
    const s = S.myShop(); const f = query.f || "open";
    const all = S.shopSuborders(s.id);
    const groups = { open: (x) => ["new", "preparing", "ready"].includes(x.status) && S.order(x.orderId).status !== "cancelled", done: (x) => x.status === "picked_up", cancelled: (x) => ["cancelled", "unavailable"].includes(x.status) || S.order(x.orderId).status === "cancelled", all: () => true };
    const list = all.filter(groups[f]);
    return view("/florist/orders", `
      <div class="topline"><h1 class="h1">Suborders</h1>
        <div class="chips">${[["open", "Open"], ["done", "Handed over"], ["cancelled", "Cancelled"], ["all", "All"]].map(([k, l]) => `<a class="chip ${f === k ? "on" : ""}" href="#/florist/orders?f=${k}">${l} · ${all.filter(groups[k]).length}</a>`).join("")}</div></div>
      <div class="card" style="padding:6px">
        ${list.length ? `<div class="table-wrap"><table class="t"><thead><tr><th>Suborder</th><th>Items</th><th>Fulfilment</th><th>Time</th><th>Status</th><th></th></tr></thead><tbody>${list.map(subRow).join("")}</tbody></table></div>` : empty("Nothing here", "Suborders appear when a customer orders from your shop.")}
      </div>`);
  });

  App.route("/florist/orders/:id", F, ({ params }) => {
    const s = S.myShop(); const so = S.data.suborders.find((x) => x.id === params.id);
    if (!so || so.shopId !== s.id) return view("/florist/orders", empty("Suborder not found", "It belongs to another shop."));
    const o = S.order(so.orderId); const others = S.subordersOf(o.id).filter((x) => x.id !== so.id); const d = S.deliveryOf(o.id);
    const payout = S.data.payouts.find((p) => p.suborderId === so.id);
    const fee = Math.round(so.subtotal * S.COMMISSION * 100) / 100;
    return view("/florist/orders", `
      <a class="row bold" href="#/florist/orders" style="text-decoration:none;margin-bottom:12px;width:max-content">${icon("back", "sm")}Suborders</a>
      <div class="topline"><div><h1 class="h1">Suborder ${so.number}</h1><div class="muted small bold">Part of order ${o.number} · ${dateTime(so.createdAt)}</div></div>
        <div class="row">${o.fulfillment === "delivery" ? badge("courier_assigned", "Delivery · combined") : badge("neutral", "Pickup")}${badge(o.status === "cancelled" ? "cancelled" : so.status)}</div></div>
      <div class="split">
        <div class="col" style="gap:16px">
          ${o.status === "cancelled" ? `<div class="notice red">${icon("x", "sm")}<span>The customer cancelled this order. Don't prepare it.</span></div>` : ""}
          ${o.fulfillment === "delivery" && o.status !== "cancelled" ? `<div class="notice lime">${icon("truck", "sm")}<span>${others.length ? `One courier collects from ${others.length + 1} shops once everyone is ready. ${others.filter((x) => x.status === "ready" || x.status === "picked_up").length}/${others.length} other shop(s) ready.` : "The courier comes as soon as you mark this ready."}${d?.status === "courier_assigned" ? " The courier is on the way to you." : ""}</span></div>` : ""}
          <div class="card col"><div class="caps">Items to prepare</div>
            ${so.items.map((i) => `<div class="row">${thumb(i.art, 64)}<div class="grow"><b>${esc(i.name)}</b><div class="small muted">Size ${esc(i.size)} · ×${i.qty}</div></div><span class="price">${money(i.unitPrice * i.qty)}</span></div>`).join("")}
          </div>
          <div class="card flat col" style="gap:8px">
            <div class="row between"><span class="muted">${o.fulfillment === "pickup" ? "Customer pickup" : "Delivery window"}</span><b>${esc(o.fulfillment === "pickup" ? so.pickupSlot : o.window)}</b></div>
            <div class="row between"><span class="muted">Recipient</span><b>${esc(o.recipient)}</b></div>
            ${o.cardMessage ? `<div class="row between"><span class="muted">Card message</span><b>“${esc(o.cardMessage)}”</b></div>` : ""}
            <div class="row between"><span class="muted">Your payout</span><b>${money(so.subtotal - fee)} <span class="small muted">(${money(so.subtotal)} − ${money(fee)} fee)</span></b></div>
            ${payout ? `<div class="row between"><span class="muted">Payout status</span>${badge("neutral", payout.status)}</div>` : ""}
          </div>
        </div>
        <div class="col" style="gap:12px">
          ${nextAction(so, false)}
          ${o.status !== "cancelled" && ["new", "preparing"].includes(so.status) ? `<button class="btn danger block" data-act="cantFulfil" data-id="${so.id}">I can't fulfil this</button>` : ""}
          ${so.status === "ready" && o.fulfillment === "delivery" ? `<button class="btn outline block" data-act="subStatus" data-id="${so.id}" data-st="preparing">Undo ready</button>` : ""}
          ${o.status !== "cancelled" ? `<button class="btn outline block" data-act="floristOrderChat" data-o="${o.id}">${icon("chat", "sm")}Chat with customer</button>` : ""}
        </div>
      </div>`);
  });
  App.actions.cantFulfil = ({ id }) => modal(`<div class="h2">Can't fulfil this suborder?</div><p class="muted" style="margin:0">The customer will be asked to cancel the whole order or continue with the other shops.</p>
    <div class="row"><button class="btn outline grow" data-close>Back</button><button class="btn grow" data-act="cantFulfilConfirm" data-id="${id}">Notify customer</button></div>`);
  App.actions.cantFulfilConfirm = ({ id }) => { S.setSuborderStatus(id, "unavailable"); closeModal(); toast("Customer notified"); };
  App.actions.floristOrderChat = ({ o }) => { const c = S.openOrderChat(o, S.myShop().id); App.go(`#/florist/chats/${c.id}`); };

  // ---------- products ----------
  App.route("/florist/products", F, () => {
    const s = S.myShop(); const list = S.data.products.filter((p) => p.shopId === s.id);
    return view("/florist/products", `
      <div class="topline"><h1 class="h1">Products</h1><a class="btn sm" href="#/florist/products/new">${icon("plus", "sm")}New product</a></div>
      <div class="card" style="padding:6px"><div class="table-wrap"><table class="t">
        <thead><tr><th>Product</th><th>Category</th><th>Sizes & stock</th><th>Visible</th><th></th></tr></thead>
        <tbody>${list.map((p) => `<tr>
          <td><div class="row">${thumb(p.art, 48, 12)}<div><b>${esc(p.name)}</b><div class="small muted">from ${money(S.minPrice(p))}${p.discount ? ` · -${p.discount}%` : ""}</div></div></div></td>
          <td>${esc(S.category(p.categoryId)?.name || "")}</td>
          <td><div class="col" style="gap:6px">${p.variants.map((v) => `<label class="row small"><b style="width:18px">${esc(v.size)}</b>${money(v.price)}
            <select class="select" style="min-height:36px;width:auto;padding:4px 10px;font-size:13px" data-change="stock" data-p="${p.id}" data-v="${v.id}" aria-label="Stock for ${esc(p.name)} ${esc(v.size)}">${["in", "low", "out"].map((x) => `<option value="${x}" ${v.stock === x ? "selected" : ""}>${{ in: "In stock", low: "Low", out: "Out" }[x]}</option>`).join("")}</select></label>`).join("")}</div></td>
          <td><button class="toggle" data-act="publish" data-id="${p.id}" aria-pressed="${p.status === "published"}" aria-label="Visible to customers"></button></td>
          <td><a class="btn sm outline" href="#/florist/products/${p.id}">${icon("edit", "xs")}Edit</a></td></tr>`).join("")}</tbody></table></div></div>
      <p class="demo-note">Stock is set by hand, as agreed in the SRS. Publishing is immediate.</p>`);
  });
  App.actions.stock = ({ p, v, value }) => { S.setVariantStock(p, v, value); toast("Stock updated"); };
  App.actions.publish = ({ id }) => { const p = S.product(id); S.setProductField(id, { status: p.status === "published" ? "hidden" : "published" }); };

  const productForm = (p) => {
    const st = (App.view.pf ||= { id: p?.id || "new", variants: p ? p.variants.map((v) => ({ ...v })) : [{ size: "M", price: "", stock: "in" }] });
    if (st.id !== (p?.id || "new")) Object.assign(st, { id: p?.id || "new", variants: p ? p.variants.map((v) => ({ ...v })) : [{ size: "M", price: "", stock: "in" }] });
    const arts = ["peony", "roses", "tulip", "sun", "lily", "mix"];
    const f = st.form || {};
    const val = (k, def) => (k in f ? f[k] : def);
    const artSel = val("art", p?.art || "mix");
    return `
      <a class="row bold" href="#/florist/products" style="text-decoration:none;margin-bottom:12px;width:max-content">${icon("back", "sm")}Products</a>
      <h1 class="h1" style="margin-bottom:18px">${p ? "Edit product" : "New product"}</h1>
      <form data-form="product" id="productForm" class="split">
        <div class="col" style="gap:16px">
          ${p ? `<input type="hidden" name="id" value="${p.id}">` : ""}
          <label class="field"><span>Name</span><input class="input" name="name" required value="${esc(val("name", p?.name || ""))}"></label>
          <label class="field"><span>Category</span><select class="select" name="categoryId">${S.data.categories.filter((c) => c.active).map((c) => `<option value="${c.id}" ${val("categoryId", p?.categoryId) === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
          <label class="field"><span>Description</span><textarea class="textarea" name="desc">${esc(val("desc", p?.desc || ""))}</textarea></label>
          <div class="field"><span>Sizes</span>
            ${st.variants.map((v, i) => `<div class="row">
              <select class="select" name="size_${i}" style="width:90px">${["S", "M", "L", "XL"].map((z) => `<option ${v.size === z ? "selected" : ""}>${z}</option>`).join("")}</select>
              <input class="input" name="price_${i}" type="number" min="1" step="1" placeholder="Price" value="${esc(v.price)}" aria-label="Price">
              <select class="select" name="stock_${i}" style="width:130px">${["in", "low", "out"].map((x) => `<option value="${x}" ${v.stock === x ? "selected" : ""}>${{ in: "In stock", low: "Low", out: "Out" }[x]}</option>`).join("")}</select>
              <input type="hidden" name="vid_${i}" value="${v.id || ""}">
              ${st.variants.length > 1 ? `<button type="button" class="icon-btn" data-act="pfDel" data-i="${i}" aria-label="Remove size">${icon("trash", "xs")}</button>` : ""}
            </div>`).join("")}
            <button type="button" class="btn sm outline" style="align-self:flex-start" data-act="pfAdd">${icon("plus", "xs")}Add size</button>
          </div>
          <label class="field"><span>Discount %</span><input class="input" name="discount" type="number" min="0" max="80" value="${esc(val("discount", p?.discount || 0))}"></label>
        </div>
        <div class="col" style="gap:16px">
          <div class="field"><span>Photo</span>
            <div class="row wrap">${arts.map((a) => `<label style="cursor:pointer"><input type="radio" name="art" value="${a}" data-change="pfArt" ${artSel === a ? "checked" : ""} style="position:absolute;opacity:0"><span class="thumb" style="display:block;width:64px;height:64px;${artSel === a ? "box-shadow:0 0 0 3px var(--bloom)" : ""}">${art(a)}</span></label>`).join("")}</div>
            <span class="small muted" style="text-transform:none;letter-spacing:0;font-weight:600">Demo uses illustrations. The real app uploads photos to object storage.</span></div>
          <button class="btn block">${p ? "Save changes" : "Publish product"}</button>
          <div class="small muted">Products go live right away. Admins can hide them later if they break the rules.</div>
        </div>
      </form>`;
  };
  const keepPF = () => {
    const el = document.getElementById("productForm"); if (!el) return;
    const fd = Object.fromEntries(new FormData(el));
    App.view.pf.form = fd;
    App.view.pf.variants = App.view.pf.variants.map((v, i) => ({ id: fd[`vid_${i}`] || v.id, size: fd[`size_${i}`], price: fd[`price_${i}`], stock: fd[`stock_${i}`] }));
  };
  App.actions.pfArt = () => { keepPF(); App.render(); };
  App.actions.pfAdd = () => { keepPF(); App.view.pf.variants.push({ size: "L", price: "", stock: "in" }); App.render(); };
  App.actions.pfDel = ({ i }) => { keepPF(); App.view.pf.variants.splice(+i, 1); App.render(); };
  App.forms.product = (fd) => {
    const variants = App.view.pf.variants.map((_, i) => ({ id: fd[`vid_${i}`] || null, size: fd[`size_${i}`], price: +fd[`price_${i}`], stock: fd[`stock_${i}`] }));
    const p = S.saveProduct({ ...fd, variants });
    App.view.pf = null;
    toast(fd.id ? "Product saved" : "Product published");
    App.go(`#/florist/products`);
    return p;
  };
  App.route("/florist/products/new", F, () => view("/florist/products", productForm(null)));
  App.route("/florist/products/:id", F, ({ params }) => {
    const p = S.product(params.id);
    if (!p || p.shopId !== S.myShop().id) return view("/florist/products", empty("Product not found", ""));
    return view("/florist/products", productForm(p));
  });

  // ---------- custom requests ----------
  App.route("/florist/requests", F, () => {
    const s = S.myShop(); const list = S.data.customRequests.filter((r) => r.shopId === s.id);
    return view("/florist/requests", `
      <div class="topline"><h1 class="h1">Custom requests</h1></div>
      ${list.length ? `<div class="grid grid-3">${list.map((r) => { const co = S.customOrderOf(r.id); return `
        <a class="card col" href="#/florist/requests/${r.id}" style="text-decoration:none">
          <div class="row between"><b>${esc(S.user(r.customerId).name)}</b>${badge(co ? co.status : r.status, co ? { awaiting_payment: "Awaiting payment", preparing: "Paid · prepare", ready: "Ready", completed: "Completed" }[co.status] : null)}</div>
          <div class="small muted">${r.number} · ${esc(r.occasion)} · ${ago(r.createdAt)}</div>
          <p style="margin:0" class="small">${esc(r.desc.slice(0, 120))}${r.desc.length > 120 ? "…" : ""}</p>
          <div class="row between"><span class="small bold">Budget ${money(r.budget[0])}–${money(r.budget[1])}</span>${r.offer ? `<span class="price">${money(r.offer.price)}</span>` : ""}</div>
        </a>`; }).join("")}</div>` : empty("No custom requests yet", "Customers can ask you for a bouquet that isn't in your catalog.")}`);
  });
  App.route("/florist/requests/:id", F, ({ params }) => {
    const r = S.customRequest(params.id);
    if (!r || r.shopId !== S.myShop().id) return view("/florist/requests", empty("Request not found", ""));
    const c = S.chatOfRequest(r.id); const co = S.customOrderOf(r.id); const cust = S.user(r.customerId);
    const tomorrow = new Date(Date.now() + 86400000).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    return view("/florist/requests", `
      <a class="row bold" href="#/florist/requests" style="text-decoration:none;margin-bottom:12px;width:max-content">${icon("back", "sm")}Custom requests</a>
      <div class="topline"><div><h1 class="h1">Request ${r.number}</h1><div class="muted small bold">From ${esc(cust.name)} · ${dateTime(r.createdAt)}</div></div>${badge(r.status)}</div>
      <div class="split">
        <div class="col"><div class="card" style="background:var(--cream);border-style:dashed">${App.chatHtml(c.id)}</div></div>
        <div class="col" style="gap:16px">
          <div class="card col">
            <div class="row between"><b>${esc(r.occasion)}</b><span class="price">${money(r.budget[0])}–${money(r.budget[1])}</span></div>
            <p style="margin:0">${esc(r.desc)}</p>
            <div class="small muted">Colors: ${esc(r.colors.join(", ") || "any")}${r.photos ? ` · ${r.photos} reference photo(s)` : ""}</div>
          </div>
          ${co ? `<div class="card hard col"><div class="caps">Separate order ${co.number}</div><div class="row between"><b>${esc(co.name)}</b><span class="price">${money(co.price)}</span></div>
              <div class="row">${badge(co.status, { awaiting_payment: "Awaiting payment", preparing: "Paid · prepare it", ready: "Ready", completed: "Completed" }[co.status])}<span class="small muted">${co.fulfillment === "pickup" ? "Pickup" : "Delivery (TBD)"} · ${esc(co.readyAt)}</span></div>
              ${co.status === "preparing" ? `<button class="btn block" data-act="coStatus" data-id="${co.id}" data-st="ready">Mark as ready</button>` : ""}
              ${co.status === "ready" ? `<button class="btn dark block" data-act="coStatus" data-id="${co.id}" data-st="completed">Handed over</button>` : ""}</div>`
          : `<form class="card col" data-form="offer" style="gap:14px"><div class="h3">${r.status === "offer_sent" ? "Update your offer" : r.status === "declined" ? "Send a new offer" : "Send a price offer"}</div>
              <input type="hidden" name="rid" value="${r.id}">
              <label class="field"><span>Bouquet name</span><input class="input" name="name" required value="${esc(r.offer?.name || "")}" placeholder="Pastel Tulip Garden"></label>
              <div class="row top"><label class="field grow"><span>Price</span><input class="input" type="number" name="price" min="1" required value="${esc(r.offer?.price || "")}"></label>
                <label class="field" style="width:110px"><span>Size</span><select class="select" name="size">${["S", "M", "L", "XL"].map((z) => `<option ${(r.offer?.size || "L") === z ? "selected" : ""}>${z}</option>`).join("")}</select></label></div>
              <label class="field"><span>Ready</span><input class="input" name="readyAt" required value="${esc(r.offer?.readyAt || tomorrow + ", 12:00")}"></label>
              <label class="field"><span>Note (optional)</span><input class="input" name="note" value="${esc(r.offer?.note || "")}" placeholder="Includes eucalyptus"></label>
              <button class="btn block">${icon("send", "sm")}Send offer</button></form>`}
        </div>
      </div>`);
  });
  App.forms.offer = ({ rid, name, price, size, readyAt, note }) => { S.sendOffer(rid, { name, price: +price, size, readyAt, note }); toast("Offer sent to the customer"); };
  App.actions.coStatus = ({ id, st }) => { S.setCustomOrderStatus(id, st); toast("Status updated"); };

  // ---------- chats ----------
  App.route("/florist/chats", F, () => {
    const list = S.myConversations();
    return view("/florist/chats", `<div class="topline"><h1 class="h1">Chats</h1></div>
      ${list.length ? `<div class="card list">${list.map((c) => `<a class="list-row" href="${c.contextType === "custom" ? `#/florist/requests/${c.contextId}` : `#/florist/chats/${c.id}`}"><span class="avatar" style="background:var(--bloom-soft)">${esc(App.ui.initials(S.user(c.customerId).name))}</span><div class="grow"><div class="row between"><b>${esc(S.user(c.customerId).name)}</b><span class="small muted">${c.last ? ago(c.last.at) : ""}</span></div><div class="small muted">${esc(S.conversationTitle(c))} · ${esc(c.last ? (c.last.type === "offer" ? "Price offer " + money(c.last.offer.price) : c.last.text).slice(0, 70) : "")}</div></div></a>`).join("")}</div>`
        : empty("No chats yet", "Customers can message you about their orders and custom requests.")}`);
  });
  App.route("/florist/chats/:id", F, ({ params }) => {
    const c = S.conversation(params.id);
    if (!c || !S.canReadConversation(c)) return view("/florist/chats", empty("Chat not found", ""));
    if (c.contextType === "custom") { location.replace(`#/florist/requests/${c.contextId}`); return ""; }
    return view("/florist/chats", `<a class="row bold" href="#/florist/chats" style="text-decoration:none;margin-bottom:12px;width:max-content">${icon("back", "sm")}Chats</a>
      <h1 class="h2" style="margin-bottom:12px">${esc(S.user(c.customerId).name)} · ${esc(S.conversationTitle(c))}</h1><div class="col" style="max-width:760px">${App.chatHtml(c.id)}</div>`);
  });

  // ---------- shop profile & payouts ----------
  App.route("/florist/shop", F, () => {
    const s = S.myShop();
    return view("/florist/shop", `${restrictedBanner(s)}<div class="topline"><h1 class="h1">Shop profile</h1>${badge(s.verification)}</div>
      <form data-form="shop" class="split"><div class="col" style="gap:16px">
        <label class="field"><span>Shop name</span><input class="input" name="name" value="${esc(s.name)}" required></label>
        <label class="field"><span>Address</span><input class="input" name="address" value="${esc(s.address)}" required></label>
        <div class="row top"><label class="field grow"><span>Opens</span><input class="input" type="number" min="0" max="23" name="openFrom" value="${s.open[0]}"></label><label class="field grow"><span>Closes</span><input class="input" type="number" min="1" max="24" name="openTo" value="${s.open[1]}"></label></div>
        <label class="field"><span>About</span><textarea class="textarea" name="about">${esc(s.about)}</textarea></label>
        <button class="btn" style="align-self:flex-start">Save</button></div>
        <div class="card col"><div class="h3">Verification documents</div>${s.docs.map((d) => `<div class="row">${icon("doc", "sm")}<span class="grow small bold">${esc(d)}</span></div>`).join("")}<div class="small muted">Your shop went live right after sign-up. Admins check documents afterwards.</div></div>
      </form>`);
  });
  App.forms.shop = ({ name, address, openFrom, openTo, about }) => {
    if (+openFrom >= +openTo) throw new Error("Closing time must be after opening time");
    S.updateShop({ name, address, about, open: [+openFrom, +openTo] }); toast("Shop saved");
  };
  App.route("/florist/payouts", F, () => {
    const s = S.myShop(); const list = S.data.payouts.filter((p) => p.shopId === s.id);
    return view("/florist/payouts", `<div class="topline"><h1 class="h1">Payouts</h1></div>
      <div class="notice violet" style="margin-bottom:16px">${icon("wallet", "sm")}<span>Payouts are recorded for each handed-over suborder. How money is actually split and sent to florists is still TBD in the architecture.</span></div>
      <div class="card" style="padding:6px">${list.length ? `<div class="table-wrap"><table class="t"><thead><tr><th>Suborder</th><th>Gross</th><th>Platform fee</th><th>Net</th><th>Status</th></tr></thead><tbody>
        ${list.map((p) => `<tr><td><b>${esc(S.data.suborders.find((x) => x.id === p.suborderId)?.number)}</b></td><td>${money(p.gross)}</td><td>−${money(p.fees)}</td><td><b>${money(p.net)}</b></td><td>${badge("neutral", p.status)}</td></tr>`).join("")}</tbody></table></div>` : empty("No payouts yet", "They appear when the courier or customer collects a suborder.")}</div>`);
  });
})();
