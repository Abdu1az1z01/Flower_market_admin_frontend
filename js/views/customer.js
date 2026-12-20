/* =========================================================
   Customer views: home, catalog, product, shop, cart,
   checkout, orders, tracking, custom bouquet, chats, profile.
   ========================================================= */
(() => {
  const { esc, icon, art, thumb, money, time, dateTime, ago, badge, toast, modal, closeModal, empty } = App.ui;
  const S = App.store;
  const C = ["customer"];
  const page = (title, body, cls = "") => App.shells.customerShell(`<main class="page ${cls}" data-title="${esc(title)} · Flower Shop">${body}</main>`, location.hash.slice(1).split("?")[0] || "/");
  const back = (href, label = "Back") => `<a class="row bold" href="${href}" style="text-decoration:none;margin-bottom:12px;width:max-content">${icon("back", "sm")}${label}</a>`;

  // ---------- shared pieces ----------
  const productCard = (p) => {
    const s = S.shop(p.shopId); const price = S.minPrice(p); const fav = S.isFav(p.id);
    return `<div class="p-card">
      <a class="img" href="#/product/${p.id}" aria-label="${esc(p.name)}">${art(p.art)}${p.discount ? `<span class="badge lime tag">-${p.discount}%</span>` : ""}</a>
      <div class="row between top"><a href="#/product/${p.id}" style="text-decoration:none"><div class="bold">${esc(p.name)}</div><div class="small muted">${esc(s.name)} · ${s.dist} km</div></a>
        <button class="icon-btn" style="width:38px;height:38px;border-width:1.5px;${fav ? "background:var(--bloom);color:#fff" : ""}" data-act="fav" data-id="${p.id}" aria-pressed="${fav}" aria-label="Save ${esc(p.name)}">${icon("heart", "xs")}</button></div>
      <div class="row between"><span class="price">${p.variants.length > 1 ? "from " : ""}${money(price)}</span>
        <button class="add" data-act="quickAdd" data-id="${p.id}" aria-label="Add ${esc(p.name)} to cart">${icon("plus", "sm")}</button></div>
    </div>`;
  };
  App.productCard = productCard;

  // href(catId) builds the link for each category chip ("" = all)
  const catChips = (active, href = (c) => (c ? `#/search?cat=${c}` : "#/search")) => `<div class="chips scroll">
      <a class="chip ${!active ? "on" : ""}" href="${href("")}">All</a>
      ${S.data.categories.filter((c) => c.active).map((c) => `<a class="chip ${active === c.id ? "on" : ""}" href="${href(c.id)}">${esc(c.name)}</a>`).join("")}
    </div>`;

  App.actions.fav = ({ id }) => { const added = S.toggleFav(id); toast(added ? "Saved to favorites" : "Removed from favorites", "heart"); };
  App.actions.quickAdd = ({ id }) => {
    const p = S.product(id); const v = p.variants.find((x) => x.stock !== "out");
    if (!v) throw new Error("Sold out");
    if (p.variants.length > 1) return App.go(`#/product/${id}`);
    S.addToCart(id, v.id, 1); toast(`${p.name} added to cart`, "bag");
  };

  // ---------- home ----------
  App.route("/", C, () => {
    const u = S.me();
    const near = S.catalog({ sort: "near" }).slice(0, 8);
    const shops = [...S.data.shops].filter((s) => s.status === "active").sort((a, b) => a.dist - b.dist);
    const addr = u.addresses?.[0]?.line || "Set your address";
    return page("Home", `
      <section class="hero">
        <div class="copy">
          <span class="badge dark" style="align-self:flex-start">Same-day · ${shops.length} shops near you</span>
          <h1 class="display">Fresh flowers from local shops</h1>
          <p style="margin:0;font-weight:700;font-size:17px;max-width:46ch">Mix bouquets from different shops in one cart. One payment, one courier, one delivery.</p>
          <form class="search" data-form="search" style="background:#fff">${icon("search", "sm")}<input name="q" placeholder="Roses, peonies, a shop name…" aria-label="Search flowers"><button class="btn sm lime" style="box-shadow:none">Find</button></form>
          <div class="row small bold">${icon("pin", "sm")}Delivering to ${esc(addr)}</div>
        </div>
        <div class="pic">${art("peony")}</div>
      </section>

      <section style="margin-top:28px" class="col">
        <div class="row between"><h2 class="h2">Popular near you</h2><a class="link" href="#/search">See all</a></div>
        ${catChips("")}
        <div class="products" style="margin-top:6px">${near.map(productCard).join("")}</div>
      </section>

      <section class="card violet hard promo" style="margin-top:28px;border-radius:28px;padding:24px">
        <div class="burst">${icon("sparkle", "lg")}</div>
        <div class="grow"><div class="h2" style="color:#fff">Describe it. A florist makes it.</div><div style="margin-top:6px;font-weight:600">Share colors, budget and photos. The florist replies with a price offer in a private chat.</div></div>
        <a class="btn lime" href="#/custom/new">Start custom request</a>
      </section>

      <section style="margin-top:28px" class="col">
        <h2 class="h2">Shops near you</h2>
        <div class="grid grid-4 collapse">${shops.map((s) => `
          <a class="card row" href="#/shop/${s.id}" style="text-decoration:none">${thumb(s.art, 56, 16)}
            <div class="grow"><div class="bold">${esc(s.name)}</div><div class="small muted">${icon("star", "xs")} ${s.rating} · ${s.dist} km · ${s.open[0]}–${s.open[1]}</div></div></a>`).join("")}
        </div>
      </section>`);
  });

  // ---------- catalog / search ----------
  App.route("/search", C, ({ query }) => {
    const list = S.catalog(query);
    const qs = (patch) => "#/search?" + new URLSearchParams({ ...query, ...patch }).toString();
    return page("Search", `
      <h1 class="h1">${query.q ? `Results for “${esc(query.q)}”` : query.cat ? esc(S.category(query.cat)?.name || "Flowers") : "All flowers"}</h1>
      <form class="search show-m" data-form="search" style="margin-top:14px">${icon("search", "sm")}<input name="q" value="${esc(query.q || "")}" placeholder="Search" aria-label="Search"></form>
      <div class="row between wrap" style="margin:16px 0">
        ${catChips(query.cat || "", (c) => qs({ cat: c }))}
        <label class="row small bold">Sort
          <select class="select" style="min-height:44px;width:auto" data-change="sort">
            ${[["near", "Nearest"], ["price", "Lowest price"], ["rating", "Top rated"]].map(([v, l]) => `<option value="${v}" ${query.sort === v ? "selected" : ""}>${l}</option>`).join("")}
          </select></label>
      </div>
      <p class="muted small" style="margin:0 0 12px">${list.length} bouquet${list.length === 1 ? "" : "s"}</p>
      ${list.length ? `<div class="products">${list.map(productCard).join("")}</div>` : empty("Nothing found", "Try another word or category.", `<a class="btn outline" href="#/search">Clear search</a>`)}
    `);
  });
  App.actions.sort = ({ value }) => { const { query } = parseQuery(); App.go("#/search?" + new URLSearchParams({ ...query, sort: value })); };
  const parseQuery = () => ({ query: Object.fromEntries(new URLSearchParams(location.hash.split("?")[1] || "")) });

  // ---------- product ----------
  App.route("/product/:id", C, ({ params }) => {
    const p = S.product(params.id);
    if (!p || !S.isVisible(p)) return page("Not found", empty("This bouquet isn't available", "It may have been removed by the shop.", `<a class="btn" href="#/search">Browse flowers</a>`));
    const s = S.shop(p.shopId);
    const st = (App.view.pd ||= {});
    if (st.id !== p.id) Object.assign(st, { id: p.id, vid: (p.variants.find((v) => v.size === "M" && v.stock !== "out") || p.variants.find((v) => v.stock !== "out") || p.variants[0]).id, qty: 1 });
    const v = S.variant(p, st.vid);
    const was = S.compareAt(p, v.price);
    const reviews = S.reviewsFor(p.id);
    const more = S.catalog({ shopId: s.id }).filter((x) => x.id !== p.id).slice(0, 4);
    const fav = S.isFav(p.id);
    return page(p.name, `
      ${back("#/search", "All flowers")}
      <div class="pd">
        <div class="gallery">${art(p.art)}
          <button class="icon-btn" style="position:absolute;top:16px;right:16px;${fav ? "background:var(--bloom);color:#fff" : ""}" data-act="fav" data-id="${p.id}" aria-pressed="${fav}" aria-label="Save">${icon("heart", "sm")}</button>
          ${p.discount ? `<span class="badge lime" style="position:absolute;top:20px;left:16px;height:30px;font-size:13px">-${p.discount}%</span>` : ""}
        </div>
        <div class="col" style="gap:16px">
          <a class="chip" href="#/shop/${s.id}" style="align-self:flex-start">${icon("store", "xs")}${esc(s.name)} <span class="muted">· ${icon("star", "xs")}</span>${s.rating} · ${s.dist} km</a>
          <h1 class="h1">${esc(p.name)}</h1>
          <div class="row">${`<span class="price-lg">${money(v.price)}</span>`}${was ? `<span class="strike">${money(was)}</span>` : ""}${badge(v.stock)}</div>
          <div class="caps">Size</div>
          <div class="row" role="group" aria-label="Size">
            ${p.variants.map((x) => `<button class="size-opt" data-act="pickSize" data-vid="${x.id}" aria-pressed="${x.id === v.id}" ${x.stock === "out" ? "disabled" : ""}><b>${esc(x.size)}</b><span class="small">${x.stock === "out" ? "Sold out" : money(x.price)}</span></button>`).join("")}
          </div>
          <p class="muted" style="margin:0">${esc(p.desc)}</p>
          <div class="notice lime">${icon("truck", "sm")}<span>Delivery today until ${s.open[1] - 1}:00 · or pick up at ${esc(s.address)}</span></div>
          <div class="row sticky-bar card" style="padding:10px;border-radius:999px">
            <div class="stepper"><button data-act="pdQty" data-d="-1" aria-label="Less">${icon("minus", "sm")}</button><b>${st.qty}</b><button data-act="pdQty" data-d="1" aria-label="More">${icon("plus", "sm")}</button></div>
            <button class="btn grow" data-act="addToCart" data-id="${p.id}" ${v.stock === "out" ? "disabled" : ""}>Add to cart · ${money(v.price * st.qty)}</button>
          </div>
          <button class="link small" style="align-self:flex-start;min-height:44px" data-act="reportProduct" data-id="${p.id}">${icon("flag", "xs")} Report this product</button>
        </div>
      </div>

      <section style="margin-top:36px" class="col">
        <h2 class="h2">Reviews ${reviews.length ? `<span class="muted">(${reviews.length})</span>` : ""}</h2>
        ${reviews.length ? reviews.map((r) => `<div class="card flat"><div class="row between"><b>${esc(S.user(r.customerId)?.name.split(" ")[0] || "Customer")}</b><span class="row" style="gap:2px;color:var(--bloom)">${"★".repeat(r.rating)}<span class="muted">${"★".repeat(5 - r.rating)}</span></span></div><p style="margin:6px 0 0">${esc(r.text)}</p><div class="small muted">Verified purchase · ${ago(r.at)}</div></div>`).join("")
          : `<p class="muted" style="margin:0">No reviews yet. Only customers who bought this bouquet can review it.</p>`}
      </section>
      ${more.length ? `<section style="margin-top:36px" class="col"><h2 class="h2">More from ${esc(s.name)}</h2><div class="products">${more.map(productCard).join("")}</div></section>` : ""}
    `);
  });
  App.actions.pickSize = ({ vid }) => { App.view.pd.vid = vid; App.render(); };
  App.actions.pdQty = ({ d }) => { App.view.pd.qty = Math.max(1, Math.min(20, App.view.pd.qty + +d)); App.render(); };
  App.actions.addToCart = ({ id }) => {
    const st = App.view.pd; S.addToCart(id, st.vid, st.qty);
    toast(`Added to cart`, "bag"); st.qty = 1;
  };
  App.actions.reportProduct = ({ id }) => modal(`
    <form data-form="report" class="col" style="gap:14px">
      <div class="h2">Report this product</div>
      <input type="hidden" name="type" value="product"><input type="hidden" name="id" value="${id}">
      <label class="field"><span>Reason</span>
        <select class="select" name="reason"><option>Photo doesn't match the bouquet</option><option>Wrong price or description</option><option>Offensive content</option><option>Other</option></select></label>
      <div class="row"><button type="button" class="btn outline grow" data-close>Cancel</button><button class="btn grow">Send report</button></div>
    </form>`);
  App.forms.report = ({ type, id, reason }) => { S.report(type, id, reason); closeModal(); toast("Thanks. Our moderators will check it."); };

  // ---------- shop ----------
  App.route("/shop/:id", C, ({ params }) => {
    const s = S.shop(params.id);
    if (!s || s.status !== "active") return page("Shop", empty("Shop unavailable", "This shop isn't taking orders right now."));
    const list = S.catalog({ shopId: s.id });
    return page(s.name, `
      ${back("#/", "Home")}
      <section class="card hard row wrap" style="border-radius:28px;padding:20px;gap:18px">
        ${thumb(s.art, 96, 24)}
        <div class="grow"><h1 class="h1">${esc(s.name)}</h1><div class="muted bold">${icon("star", "xs")} ${s.rating} (${s.reviewCount}) · ${esc(s.address)} · ${s.dist} km · open ${s.open[0]}:00–${s.open[1]}:00</div><p style="margin:8px 0 0">${esc(s.about)}</p></div>
        <a class="btn dark" href="#/custom/new?shop=${s.id}">${icon("sparkle", "sm")}Custom bouquet</a>
      </section>
      <h2 class="h2" style="margin:28px 0 14px">Bouquets</h2>
      ${list.length ? `<div class="products">${list.map(productCard).join("")}</div>` : empty("No bouquets yet", "This shop hasn't published anything yet.")}
    `);
  });

  // ---------- favorites ----------
  App.route("/favorites", C, () => {
    const list = (S.data.favorites[S.me().id] || []).map(S.product).filter((p) => p && S.isVisible(p));
    return page("Favorites", `<h1 class="h1" style="margin-bottom:18px">Favorites</h1>
      ${list.length ? `<div class="products">${list.map(productCard).join("")}</div>` : empty("No favorites yet", "Tap the heart on any bouquet to save it here.", `<a class="btn" href="#/search">Browse flowers</a>`, "peony")}`);
  });

  // ---------- cart ----------
  App.route("/cart", C, () => {
    const { groups, subtotal, fee, total } = S.cartTotals("delivery");
    if (!groups.length) return page("Cart", empty("Your cart is empty", "Add bouquets from one or more shops. They'll arrive together.", `<a class="btn" href="#/search">Browse flowers</a>`, "sun"), "narrow");
    return page("Cart", `
      <h1 class="h1">Cart</h1>
      ${groups.length > 1 ? `<div class="notice lime" style="margin:16px 0">${icon("truck", "sm")}<span>${groups.length} shops · one courier picks up everything and delivers it together</span></div>` : `<div style="height:16px"></div>`}
      ${groups.map((g) => `
        <div class="card">
          <div class="row between"><a class="row bold" href="#/shop/${g.shop.id}" style="text-decoration:none">${icon("store", "sm")}${esc(g.shop.name)}</a><span class="small muted bold">${money(g.subtotal)}</span></div>
          <div class="list" style="margin-top:6px">${g.lines.map((l) => `
            <div class="list-row">
              <a href="#/product/${l.product.id}">${thumb(l.product.art, 64)}</a>
              <div class="grow"><div class="bold">${esc(l.product.name)}</div><div class="small muted">Size ${esc(l.variant.size)} · ${money(l.variant.price)}</div><div class="price" style="margin-top:2px">${money(l.total)}</div></div>
              <div class="stepper"><button data-act="cartQty" data-p="${l.productId}" data-v="${l.variantId}" data-q="${l.qty - 1}" aria-label="${l.qty === 1 ? "Remove" : "Less"}">${icon(l.qty === 1 ? "trash" : "minus", "xs")}</button><b class="small">${l.qty}</b><button data-act="cartQty" data-p="${l.productId}" data-v="${l.variantId}" data-q="${l.qty + 1}" aria-label="More">${icon("plus", "xs")}</button></div>
            </div>`).join("")}</div>
        </div>`).join("")}
      <div class="card flat col" style="gap:8px;margin-top:14px">
        <div class="row between"><span class="muted">Subtotal</span><b>${money(subtotal)}</b></div>
        <div class="row between"><span class="muted">Delivery (one combined route)</span><b>${money(fee)}</b></div>
        <div class="row between"><span class="bold" style="font-size:17px">Total with delivery</span><span class="price-lg">${money(total)}</span></div>
        <div class="small muted">Prices include tax. Choose pickup at checkout to skip the delivery fee.</div>
      </div>
      <div class="sticky-bar" style="margin-top:16px"><a class="btn block" href="#/checkout">Checkout</a></div>
    `, "narrow");
  });
  App.actions.cartQty = ({ p, v, q }) => S.setQty(p, v, +q);

  // ---------- checkout ----------
  const slotsFor = (s) => {
    const out = []; const now = new Date();
    for (let day = 0; day < 2; day++) {
      for (let h = s.open[0]; h < s.open[1]; h++) {
        if (day === 0 && h < now.getHours() + 2) continue;
        out.push(`${day ? "Tomorrow" : "Today"} · ${String(h).padStart(2, "0")}:00`);
      }
    }
    return out;
  };
  App.route("/checkout", C, () => {
    const u = S.me();
    const st = (App.view.checkout ||= { fulfillment: "delivery", payment: "card", form: {} });
    const f = st.form;
    const { groups, subtotal, fee, total } = S.cartTotals(st.fulfillment);
    if (!groups.length) return page("Checkout", empty("Nothing to check out", "Your cart is empty.", `<a class="btn" href="#/search">Browse flowers</a>`), "narrow");
    const windows = ["Today · 14:00–16:00", "Today · 16:00–18:00", "Today · 18:00–20:00", "Tomorrow · 10:00–12:00", "Tomorrow · 12:00–14:00"];
    return page("Checkout", `
      ${back("#/cart", "Cart")}
      <h1 class="h1" style="margin-bottom:16px">Checkout</h1>
      <form data-form="checkout" id="checkoutForm" class="col" style="gap:18px">
        <div class="seg" role="group" aria-label="Delivery or pickup">
          <button type="button" data-act="coMode" data-v="delivery" aria-pressed="${st.fulfillment === "delivery"}">${icon("truck", "sm")}Delivery</button>
          <button type="button" data-act="coMode" data-v="pickup" aria-pressed="${st.fulfillment === "pickup"}">${icon("store", "sm")}Pickup</button>
        </div>
        <label class="field"><span>Recipient name</span><input class="input" name="recipient" required value="${esc(f.recipient ?? u.name)}" autocomplete="name"></label>
        <label class="field"><span>Recipient phone</span><input class="input" name="phone" type="tel" value="${esc(f.phone ?? u.phone ?? "")}" autocomplete="tel"></label>
        ${st.fulfillment === "delivery" ? `
          <label class="field"><span>Address</span>
            <select class="select" name="address">${(u.addresses || []).map((a) => `<option ${f.address === a.line ? "selected" : ""}>${esc(a.line)}</option>`).join("")}</select></label>
          <label class="field"><span>Delivery window</span><select class="select" name="window">${windows.map((w) => `<option ${f.window === w ? "selected" : ""}>${w}</option>`).join("")}</select></label>
          <label class="field"><span>Card message (optional)</span><input class="input" name="cardMessage" maxlength="140" value="${esc(f.cardMessage || "")}" placeholder="Happy birthday!"></label>
          ${groups.length > 1 ? `<div class="notice violet">${icon("truck", "sm")}<span>${groups.length} shops prepare their part. One courier collects everything once all shops are ready.</span></div>` : ""}
        ` : `
          <div class="caps">Pickup time for each shop</div>
          ${groups.map((g) => `<div class="card flat col" style="gap:10px">
            <div class="row">${icon("store", "sm")}<div class="grow"><div class="bold">${esc(g.shop.name)}</div><div class="small muted">${esc(g.shop.address)} · open ${g.shop.open[0]}:00–${g.shop.open[1]}:00</div></div></div>
            <select class="select" name="slot_${g.shop.id}" aria-label="Pickup time at ${esc(g.shop.name)}">${slotsFor(g.shop).map((x) => `<option ${f["slot_" + g.shop.id] === x ? "selected" : ""}>${x}</option>`).join("")}</select>
          </div>`).join("")}
        `}
        <div class="caps">Payment</div>
        <div class="col" role="group" aria-label="Payment">
          <button type="button" class="option" data-act="coPay" data-v="card" aria-pressed="${st.payment === "card"}"><span class="thumb" style="width:40px;height:40px;border:0;background:var(--bloom-soft);display:grid;place-items:center;color:var(--bloom)">${icon("card", "sm")}</span><span><b>Card</b><br><span class="small muted">Visa •• 4821</span></span><span class="radio"></span></button>
          ${st.fulfillment === "delivery" ? `<button type="button" class="option" data-act="coPay" data-v="cod" aria-pressed="${st.payment === "cod"}"><span class="thumb" style="width:40px;height:40px;border:0;background:var(--cream);display:grid;place-items:center">${icon("cash", "sm")}</span><span><b>Cash on delivery</b><br><span class="small muted">Pay the courier</span></span><span class="radio"></span></button>` : ""}
        </div>
        <div class="card flat col" style="gap:8px">
          ${groups.map((g) => `<div class="row between small"><span>${esc(g.shop.name)} · ${g.lines.reduce((n, l) => n + l.qty, 0)} item(s)</span><b>${money(g.subtotal)}</b></div>`).join("")}
          ${st.fulfillment === "delivery" ? `<div class="row between small"><span>Delivery</span><b>${money(fee)}</b></div>` : ""}
          <div class="row between"><span class="bold">Total</span><span class="price-lg">${money(total)}</span></div>
          <div class="small muted">One payment for all shops.</div>
        </div>
        <div class="sticky-bar"><button class="btn block">${st.payment === "card" ? `Pay ${money(total)}` : `Place order · ${money(total)}`}</button></div>
      </form>
    `, "narrow");
  });
  const keepForm = () => { const el = document.getElementById("checkoutForm"); if (el) Object.assign(App.view.checkout.form, Object.fromEntries(new FormData(el))); };
  App.actions.coMode = ({ v }) => { keepForm(); App.view.checkout.fulfillment = v; if (v === "pickup") App.view.checkout.payment = "card"; App.render(); };
  App.actions.coPay = ({ v }) => { keepForm(); App.view.checkout.payment = v; App.render(); };
  App.forms.checkout = (form) => {
    const st = App.view.checkout;
    const pickupSlots = {};
    Object.keys(form).filter((k) => k.startsWith("slot_")).forEach((k) => (pickupSlots[k.slice(5)] = form[k]));
    const o = S.checkout({ ...form, fulfillment: st.fulfillment, payment: st.payment, pickupSlots });
    App.view.checkout = null;
    toast(`Order ${o.number} placed`);
    App.go(`#/orders/${o.id}`);
  };

  // ---------- orders ----------
  App.route("/orders", C, () => {
    const orders = S.myOrders();
    const customs = S.data.customRequests.filter((r) => r.customerId === S.me().id);
    return page("Orders", `
      <h1 class="h1" style="margin-bottom:18px">Your orders</h1>
      ${orders.length ? `<div class="col">${orders.map((o) => {
        const subs = S.subordersOf(o.id); const items = subs.flatMap((s) => s.items);
        return `<a class="card row" href="#/orders/${o.id}" style="text-decoration:none;gap:14px">
          <div class="row" style="gap:4px">${items.slice(0, 3).map((i) => thumb(i.art, 52)).join("")}</div>
          <div class="grow"><div class="row wrap"><b>${o.number}</b>${badge(S.orderStatus(o))}</div>
          <div class="small muted">${subs.length} shop${subs.length > 1 ? "s" : ""} · ${items.length} item${items.length > 1 ? "s" : ""} · ${o.fulfillment === "delivery" ? "Delivery" : "Pickup"} · ${dateTime(o.createdAt)}</div></div>
          <span class="price">${money(o.total)}</span>${icon("next", "sm")}</a>`; }).join("")}</div>`
        : empty("No orders yet", "Your orders will show up here.", `<a class="btn" href="#/search">Browse flowers</a>`)}
      ${customs.length ? `<h2 class="h2" style="margin:28px 0 14px">Custom bouquets</h2><div class="col">${customs.map((r) => {
        const co = S.customOrderOf(r.id);
        return `<a class="card row" href="#/custom/${r.id}" style="text-decoration:none">${thumb("tulip", 52)}<div class="grow"><div class="row wrap"><b>${r.number}</b>${badge(co ? co.status : r.status, co ? { awaiting_payment: "Awaiting payment", preparing: "Preparing", ready: "Ready", completed: "Completed" }[co.status] : null)}</div><div class="small muted">${esc(S.shop(r.shopId).name)} · ${esc(r.occasion)} · ${dateTime(r.createdAt)}</div></div>${r.offer ? `<span class="price">${money(r.offer.price)}</span>` : ""}${icon("next", "sm")}</a>`; }).join("")}</div>` : ""}
    `, "narrow");
  });

  // ---------- order detail / tracking ----------
  const mapSvg = (o, subs, d) => {
    const stops = subs.map((s, i) => ({ x: 60 + i * 70, y: 175 - i * 40, s }));
    const home = { x: 320, y: 50 };
    const st = d?.status;
    const pts = [...stops, home];
    const path = pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
    const courierAt = st === "delivered" ? home : st === "on_the_way" ? { x: (stops[stops.length - 1].x + home.x) / 2, y: (stops[stops.length - 1].y + home.y) / 2 } : st === "collected" ? stops[stops.length - 1] : st === "courier_assigned" ? { x: stops[0].x - 30, y: stops[0].y + 20 } : null;
    return `<div class="map"><svg viewBox="0 0 380 230" role="img" aria-label="Map of the courier route">
      <g stroke="#fff" stroke-width="10" fill="none"><path d="M-10 55H400M-10 160H400M75-10V260M220-10V260M-10 230 380 20"/></g>
      <path d="${path}" stroke="#FF2E6E" stroke-width="4" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/>
      ${stops.map((p) => `<g><circle cx="${p.x}" cy="${p.y}" r="17" fill="${p.s.status === "ready" || p.s.status === "picked_up" ? "#D4FF3A" : "#fff"}" stroke="#0E0E10" stroke-width="2"/><path d="M${p.x - 7} ${p.y - 1}l2-6h10l2 6v8H${p.x - 7}z" fill="none" stroke="#0E0E10" stroke-width="2" stroke-linejoin="round"/></g>`).join("")}
      <circle cx="${home.x}" cy="${home.y}" r="18" fill="#FF2E6E" stroke="#0E0E10" stroke-width="2"/><path d="M${home.x - 7} ${home.y + 1}l7-6 7 6v7h-14z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
      ${courierAt ? `<g><circle cx="${courierAt.x}" cy="${courierAt.y}" r="15" fill="#0E0E10"/><text x="${courierAt.x}" y="${courierAt.y + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#D4FF3A" font-family="Manrope, sans-serif">A</text></g>` : ""}
    </svg></div>`;
  };
  App.route("/orders/:id", C, ({ params }) => {
    const o = S.order(params.id);
    if (!o || o.customerId !== S.me().id) return page("Order", empty("Order not found", "", `<a class="btn" href="#/orders">Your orders</a>`));
    const subs = S.subordersOf(o.id); const d = S.deliveryOf(o.id); const pay = S.paymentOf(o.id); const status = S.orderStatus(o);
    const activeSubs = subs.filter((s) => s.status !== "cancelled");
    const readyCount = activeSubs.filter((s) => ["ready", "picked_up"].includes(s.status)).length;
    const steps = o.fulfillment === "delivery"
      ? [["Order placed", true], [`Shops preparing · ${readyCount}/${activeSubs.length} ready`, readyCount === activeSubs.length && activeSubs.length > 0, readyCount < activeSubs.length], ["Courier collecting from every shop", ["collected", "on_the_way", "delivered"].includes(d?.status), d?.status === "courier_assigned"], ["On the way to you", ["delivered"].includes(d?.status), d?.status === "on_the_way" || d?.status === "collected"], ["Delivered", d?.status === "delivered"]]
      : [["Order placed", true], [`Shops preparing · ${readyCount}/${activeSubs.length} ready`, readyCount === activeSubs.length, readyCount < activeSubs.length], ["Picked up from every shop", status === "completed", status === "ready_for_pickup"]];
    const firstNow = steps.findIndex((s) => !s[1]);
    const headline = { placed: "Waiting for the shops to accept", preparing: "Your flowers are being prepared", courier_assigned: "Courier is collecting your flowers", collected: "Courier has everything", on_the_way: `Arriving ${d?.eta ? "around " + time(d.eta) : "soon"}`, delivered: "Delivered", ready_for_pickup: "Ready for pickup", completed: "All picked up", cancelled: "Order cancelled", action_needed: "Your decision is needed" }[status];
    const unavailable = subs.filter((s) => s.status === "unavailable");
    return page(o.number, `
      ${back("#/orders", "Orders")}
      <div class="row between wrap" style="margin-bottom:16px"><h1 class="h1">Order ${o.number}</h1>${badge(status)}</div>
      <div class="split">
        <div class="col" style="gap:16px">
          ${o.fulfillment === "delivery" && status !== "cancelled" ? mapSvg(o, activeSubs.length ? activeSubs : subs, d) : ""}
          <div class="card ink hard col" style="gap:6px;border-radius:24px">
            ${badge(status)}<div class="h2" style="color:#fff">${headline}</div>
            <div class="small" style="color:#cfc8d4">${o.fulfillment === "delivery" ? `${esc(o.address || "")} · ${esc(o.window || "")}` : "Pick up at each shop at the time you chose"}</div>
          </div>
          ${o.needsDecision ? `<div class="card hard col" style="background:var(--danger-soft)">
            <div class="h3">${unavailable.map((s) => esc(S.shop(s.shopId).name)).join(", ")} can't fulfil their part</div>
            <p style="margin:0">You can cancel the whole order, or continue with the items from the other shops.</p>
            <div class="row wrap"><button class="btn outline grow" data-act="decideCancel" data-id="${o.id}">Cancel entire order</button><button class="btn dark grow" data-act="decideContinue" data-id="${o.id}">Continue with the rest</button></div></div>` : ""}
          ${status !== "cancelled" ? `<div class="card timeline">${steps.map(([t, done], i) => `<div class="tl ${done ? "done" : i === firstNow ? "now" : ""}"><span class="dot">${done ? icon("check", "xs") : ""}</span><span class="grow ${done || i === firstNow ? "bold" : ""}">${t}</span></div>`).join("")}</div>` : ""}
          ${o.notes.length ? o.notes.map((n) => `<div class="notice amber">${icon("doc", "sm")}<span>${esc(n)}</span></div>`).join("") : ""}
          ${d && ["courier_assigned", "collected", "on_the_way"].includes(d.status) ? `<div class="card flat row wrap" style="border-style:dashed"><span class="grow small muted"><b>Demo only:</b> in production the delivery partner moves the courier via webhooks.</span><button class="btn sm outline" data-act="advanceCourier" data-id="${o.id}">Move courier forward</button></div>` : ""}
        </div>
        <div class="col" style="gap:14px">
          ${subs.map((s) => { const shop = S.shop(s.shopId); return `<div class="card col" style="gap:10px">
            <div class="row between"><a class="row bold" href="#/shop/${shop.id}" style="text-decoration:none">${icon("store", "sm")}${esc(shop.name)}</a>${badge(s.status)}</div>
            ${s.pickupSlot ? `<div class="small bold">${icon("clock", "xs")} Pickup ${esc(s.pickupSlot)} · ${esc(shop.address)}</div>` : ""}
            ${s.items.map((i) => `<div class="row">${thumb(i.art, 48)}<div class="grow"><div class="bold small">${esc(i.name)}</div><div class="small muted">Size ${esc(i.size)} · ×${i.qty}</div></div><span class="small bold">${money(i.unitPrice * i.qty)}</span>
              ${S.canReview(o, i) ? `<button class="btn sm outline" data-act="review" data-o="${o.id}" data-p="${i.productId}">Rate</button>` : ""}</div>`).join("")}
            ${s.status !== "cancelled" ? `<button class="btn sm outline" data-act="orderChat" data-o="${o.id}" data-s="${shop.id}">${icon("chat", "sm")}Chat with ${esc(shop.name)}</button>` : ""}
          </div>`; }).join("")}
          <div class="card flat col" style="gap:6px">
            <div class="row between small"><span class="muted">Subtotal</span><b>${money(o.subtotal)}</b></div>
            ${o.deliveryFee ? `<div class="row between small"><span class="muted">Delivery</span><b>${money(o.deliveryFee)}</b></div>` : ""}
            <div class="row between"><b>Total</b><span class="price">${money(o.total)}</span></div>
            <div class="row between small"><span class="muted">${pay.method === "card" ? "Card" : "Cash on delivery"}</span>${badge(pay.status)}</div>
            ${o.cardMessage ? `<div class="small muted">Card: “${esc(o.cardMessage)}”</div>` : ""}
          </div>
          ${S.canCancel(o) && !o.needsDecision ? `<button class="btn danger" data-act="cancelOrder" data-id="${o.id}">Cancel order</button>` : ""}
        </div>
      </div>
    `);
  });
  App.actions.advanceCourier = ({ id }) => S.advanceCourier(id);
  App.actions.cancelOrder = ({ id }) => {
    const pay = S.paymentOf(id);
    modal(`<div class="h2">Cancel this order?</div><p class="muted" style="margin:0">All shops will stop preparing it.${pay.status === "paid" ? ` You'll get a full refund of ${money(pay.amount)} to your card.` : ""}</p>
      <div class="row"><button class="btn outline grow" data-close>Keep order</button><button class="btn grow" data-act="cancelConfirm" data-id="${id}">Cancel order</button></div>`);
  };
  App.actions.cancelConfirm = ({ id }) => { S.cancelOrder(id); closeModal(); toast("Order cancelled"); };
  App.actions.decideCancel = ({ id }) => { S.cancelOrder(id, "Cancelled after a shop couldn't fulfil its part"); toast("Order cancelled"); };
  App.actions.decideContinue = ({ id }) => { S.continueWithoutUnavailable(id); toast("Continuing with the other shops"); };
  App.actions.orderChat = ({ o, s }) => { const c = S.openOrderChat(o, s); App.go(`#/chats/${c.id}`); };
  App.actions.review = ({ o, p }) => modal(`
    <form data-form="review" class="col" style="gap:14px">
      <div class="h2">Rate ${esc(S.product(p).name)}</div>
      <input type="hidden" name="o" value="${o}"><input type="hidden" name="p" value="${p}">
      <div class="seg" role="radiogroup" aria-label="Rating">${[1, 2, 3, 4, 5].map((n) => `<label style="flex:1;text-align:center"><input type="radio" name="rating" value="${n}" ${n === 5 ? "checked" : ""} style="accent-color:var(--bloom)"> ${n}★</label>`).join("")}</div>
      <label class="field"><span>Your review</span><textarea class="textarea" name="text" maxlength="500" placeholder="How were the flowers?"></textarea></label>
      <div class="row"><button type="button" class="btn outline grow" data-close>Cancel</button><button class="btn grow">Post review</button></div>
    </form>`);
  App.forms.review = ({ o, p, rating, text }) => { S.addReview(o, p, +rating, text || ""); closeModal(); toast("Thanks for your review!", "star"); };

  // ---------- custom bouquet: new request ----------
  const OCCASIONS = ["Birthday", "Anniversary", "Thank you", "Sympathy", "Just because"];
  const COLORS = [["Blush", "#FFE1EA"], ["Pink", "#FF2E6E"], ["Red", "#C8102E"], ["White", "#FFFFFF"], ["Yellow", "#FFC300"], ["Lime", "#D4FF3A"], ["Violet", "#6C3BFF"]];
  App.route("/custom/new", C, ({ query }) => {
    const st = (App.view.custom ||= { occasion: "Birthday", colors: ["Blush", "Pink"], form: {} });
    if (query.shop && !st.form.shopId) st.form.shopId = query.shop;
    const shops = S.data.shops.filter((s) => s.status === "active");
    const f = st.form;
    return page("Custom bouquet", `
      <h1 class="h1">Custom bouquet</h1>
      <p class="muted" style="margin:6px 0 18px">Tell a florist what you want. They'll reply with a price offer in a private chat. Accepting it creates a separate order.</p>
      <form data-form="customNew" id="customForm" class="col" style="gap:18px">
        <label class="field"><span>Florist</span><select class="select" name="shopId">${shops.map((s) => `<option value="${s.id}" ${f.shopId === s.id ? "selected" : ""}>${esc(s.name)} · ${s.rating}★ · ${s.dist} km</option>`).join("")}</select></label>
        <div class="field"><span>Occasion</span><div class="chips">${OCCASIONS.map((o) => `<button type="button" class="chip" data-act="cOcc" data-v="${o}" aria-pressed="${st.occasion === o}">${o}</button>`).join("")}</div></div>
        <div class="field"><span>Colors</span><div class="row wrap">${COLORS.map(([n, hex]) => `<button type="button" class="swatch" style="background:${hex}" data-act="cColor" data-v="${n}" aria-pressed="${st.colors.includes(n)}" aria-label="${n}" title="${n}"></button>`).join("")}</div></div>
        <div class="row top"><label class="field grow"><span>Budget from</span><select class="select" name="min">${[30, 40, 60, 80, 100].map((n) => `<option value="${n}" ${+(f.min || 60) === n ? "selected" : ""}>${money(n)}</option>`).join("")}</select></label>
          <label class="field grow"><span>Budget to</span><select class="select" name="max">${[50, 70, 90, 120, 150, 200].map((n) => `<option value="${n}" ${+(f.max || 90) === n ? "selected" : ""}>${money(n)}</option>`).join("")}</select></label></div>
        <label class="field"><span>Describe it</span><textarea class="textarea" name="desc" required minlength="10" placeholder="Soft pastel tulips and roses, no lilies, a bit of eucalyptus…">${esc(f.desc || "")}</textarea></label>
        <label class="field"><span>Reference photos (optional)</span><input class="input" type="file" name="photos" accept="image/*" multiple></label>
        <div class="sticky-bar"><button class="btn block">Send request</button></div>
      </form>
    `, "narrow");
  });
  const keepCustom = () => { const el = document.getElementById("customForm"); if (el) { const fd = new FormData(el); fd.delete("photos"); Object.assign(App.view.custom.form, Object.fromEntries(fd)); } };
  App.actions.cOcc = ({ v }) => { keepCustom(); App.view.custom.occasion = v; App.render(); };
  App.actions.cColor = ({ v }) => { keepCustom(); const c = App.view.custom.colors; const i = c.indexOf(v); i >= 0 ? c.splice(i, 1) : c.push(v); App.render(); };
  App.forms.customNew = (form, el) => {
    const st = App.view.custom;
    const min = +form.min, max = +form.max;
    if (min > max) throw new Error("Budget 'from' must be lower than 'to'");
    const photos = el.querySelector('input[type="file"]').files.length;
    const r = S.createCustomRequest({ shopId: form.shopId, occasion: st.occasion, colors: st.colors, budget: [min, max], desc: form.desc, photos });
    App.view.custom = null;
    toast("Request sent to the florist");
    App.go(`#/custom/${r.id}`);
  };

  // ---------- chat (shared by customer + florist) ----------
  const messageHtml = (m, meId, ctx) => {
    if (m.type === "system") return `<div class="msg system">${esc(m.text)}</div>`;
    const mine = m.senderId === meId;
    if (m.type === "offer") {
      const r = ctx.request; const latest = r && r.offer && r.offer.at === m.offer.at;
      const canAnswer = latest && r.status === "offer_sent" && r.customerId === meId;
      return `<div class="offer-card" style="${mine ? "align-self:flex-end" : ""}">
        <div class="row between"><span class="row caps" style="color:var(--ink)">${icon("sparkle", "sm")}Price offer</span><span class="price-lg">${money(m.offer.price)}</span></div>
        <div class="bold">${esc(m.offer.name)} · Size ${esc(m.offer.size)}</div>
        <div class="small bold">Ready ${esc(m.offer.readyAt)}${m.offer.note ? ` · ${esc(m.offer.note)}` : ""}</div>
        ${canAnswer ? `<div class="row"><button class="btn sm outline grow" data-act="offer" data-id="${r.id}" data-a="0">Decline</button><button class="btn sm dark grow" data-act="offer" data-id="${r.id}" data-a="1">Accept · ${money(m.offer.price)}</button></div>` : ""}
        ${!latest ? `<div class="small muted">Replaced by a newer offer</div>` : ""}
        <div class="small">${time(m.at)}</div></div>`;
    }
    return `<div class="msg ${mine ? "me" : ""}">${esc(m.text)}<small>${time(m.at)}</small></div>`;
  };
  App.chatHtml = (cid) => {
    const c = S.conversation(cid); const msgs = S.messagesOf(cid); const meId = S.me().id;
    const request = c.contextType === "custom" ? S.customRequest(c.contextId) : null;
    return `<div class="notice" style="background:#fff;border:1.5px solid var(--line);align-self:center;font-size:13px">${icon("shield", "sm")}<span>Private chat · only the customer and ${esc(S.shop(c.shopId).name)} can read it. Admins can't.</span></div>
      <div class="chat" style="margin-top:12px">${msgs.map((m) => messageHtml(m, meId, { request })).join("")}<span data-scroll-end></span></div>
      <form class="composer" data-form="sendMessage"><input type="hidden" name="cid" value="${cid}">
        <input class="input" name="text" placeholder="Message…" autocomplete="off" aria-label="Message" style="border-radius:999px">
        <button class="icon-btn" style="background:var(--bloom);color:#fff;width:52px;height:52px;box-shadow:3px 3px 0 var(--ink)" aria-label="Send">${icon("send", "sm")}</button></form>`;
  };
  App.forms.sendMessage = ({ cid, text }) => { S.sendMessage(cid, text); setTimeout(() => document.querySelector('.composer input[name="text"]')?.focus(), 0); };
  App.actions.offer = ({ id, a }) => {
    S.respondOffer(id, a === "1");
    toast(a === "1" ? "Offer accepted · separate order created" : "Offer declined");
  };

  App.route("/chats", C, () => {
    const list = S.myConversations();
    return page("Chats", `<h1 class="h1" style="margin-bottom:18px">Chats</h1>
      ${list.length ? `<div class="card list">${list.map((c) => `<a class="list-row" href="#/chats/${c.id}">${thumb(S.shop(c.shopId).art, 48, 999)}<div class="grow"><div class="row between"><b>${esc(S.shop(c.shopId).name)}</b><span class="small muted">${c.last ? ago(c.last.at) : ""}</span></div><div class="small muted">${esc(S.conversationTitle(c))} · ${esc(c.last ? (c.last.type === "offer" ? "Price offer " + money(c.last.offer.price) : c.last.text).slice(0, 60) : "")}</div></div></a>`).join("")}</div>`
        : empty("No chats yet", "Chats open from an order or a custom bouquet request.")}`, "narrow");
  });
  App.route("/chats/:id", C, ({ params }) => {
    const c = S.conversation(params.id);
    if (!c || !S.canReadConversation(c)) return page("Chat", empty("Chat not found", "This conversation is private."));
    if (c.contextType === "custom") { location.replace(`#/custom/${c.contextId}`); return ""; }
    const s = S.shop(c.shopId);
    return page("Chat", `${back("#/chats", "Chats")}
      <div class="row" style="margin-bottom:12px">${thumb(s.art, 48, 999)}<div><h1 class="h3">${esc(s.name)}</h1><div class="small muted">${esc(S.conversationTitle(c))}</div></div></div>
      <div class="col">${App.chatHtml(c.id)}</div>`, "narrow");
  });

  // ---------- custom request detail (summary + chat + payment) ----------
  App.route("/custom/:id", C, ({ params }) => {
    const r = S.customRequest(params.id);
    if (!r || r.customerId !== S.me().id) return page("Custom bouquet", empty("Request not found", ""));
    const s = S.shop(r.shopId); const c = S.chatOfRequest(r.id); const co = S.customOrderOf(r.id);
    const st = (App.view.co ||= { fulfillment: "pickup" });
    return page(r.number, `${back("#/orders", "Orders")}
      <div class="row between wrap" style="margin-bottom:14px"><div class="row">${thumb(s.art, 48, 999)}<div><h1 class="h3">${esc(s.name)}</h1><div class="small muted">Custom request ${r.number}</div></div></div>${badge(r.status)}</div>
      ${co ? `<div class="card hard col" style="gap:12px;margin-bottom:16px">
        <div class="row between"><div><div class="caps">Separate order</div><div class="h2">${esc(co.name)}</div><div class="small muted">${co.number} · Size ${esc(co.size)} · ready ${esc(co.readyAt)}</div></div><span class="price-lg">${money(co.price)}</span></div>
        ${co.status === "awaiting_payment" ? `
          <div class="seg"><button type="button" data-act="coFul" data-v="pickup" aria-pressed="${st.fulfillment === "pickup"}">${icon("store", "sm")}Pickup</button><button type="button" data-act="coFul" data-v="delivery" aria-pressed="${st.fulfillment === "delivery"}">${icon("truck", "sm")}Delivery</button></div>
          <div class="notice violet">${icon("clock", "sm")}<span>${st.fulfillment === "pickup" ? `Pick up ${esc(co.readyAt)} at ${esc(s.address)}` : "Delivery details for custom orders are still being defined (TBD). The florist will confirm in chat."}</span></div>
          <button class="btn block" data-act="payCustom" data-id="${co.id}">Pay ${money(co.price)}</button>
          <div class="small muted">Paid separately. It isn't added to your cart.</div>`
        : `<div class="row">${badge(co.status, { preparing: "Paid · preparing", ready: "Ready", completed: "Completed" }[co.status])}<span class="small muted">${co.fulfillment === "pickup" ? `Pickup at ${esc(s.address)}` : "Delivery"}</span></div>`}
      </div>` : ""}
      <div class="col">${App.chatHtml(c.id)}</div>`, "narrow");
  });
  App.actions.coFul = ({ v }) => { App.view.co.fulfillment = v; App.render(); };
  App.actions.payCustom = ({ id }) => { S.payCustomOrder(id, App.view.co.fulfillment); toast("Paid. The florist is preparing your bouquet."); };

  // ---------- profile ----------
  App.route("/profile", C, () => {
    const u = S.me();
    return page("Profile", `
      <div class="row" style="margin-bottom:20px"><span class="avatar" style="width:64px;height:64px;font-size:20px;background:var(--lime)">${esc(App.ui.initials(u.name))}</span><div><h1 class="h1">${esc(u.name)}</h1><div class="muted">${esc(u.email)}</div></div></div>
      <div class="card list">
        <a class="list-row" href="#/orders">${icon("bag", "sm")}<span class="grow bold">Orders</span>${icon("next", "sm")}</a>
        <a class="list-row" href="#/favorites">${icon("heart", "sm")}<span class="grow bold">Favorites</span>${icon("next", "sm")}</a>
        <a class="list-row" href="#/chats">${icon("chat", "sm")}<span class="grow bold">Chats</span>${icon("next", "sm")}</a>
        <a class="list-row" href="#/notifications">${icon("bell", "sm")}<span class="grow bold">Notifications</span>${icon("next", "sm")}</a>
      </div>
      <h2 class="h2" style="margin:24px 0 12px">Saved addresses</h2>
      <div class="card list">${(u.addresses || []).map((a) => `<div class="list-row">${icon("pin", "sm")}<div class="grow"><div class="bold">${esc(a.label)}</div><div class="small muted">${esc(a.line)}</div></div></div>`).join("")}</div>
      <div class="col" style="margin-top:24px">
        <a class="btn outline" href="#/login">${icon("users", "sm")}Switch demo account</a>
        <button class="btn danger" data-act="resetDemo">Reset demo data</button>
      </div>`, "narrow");
  });
})();
