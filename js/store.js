/* =========================================================
   Store: application state + business rules.
   Mirrors the backend services described in the SAD so the
   UI can later swap these calls for REST requests (see api.js).
   ========================================================= */
window.App = window.App || {};

App.store = (() => {
  const KEY = "fsm-state-v1";
  const SESSION = "fsm-session-v1";
  const COMMISSION = 0.12; // platform fee used for payout accounting (real model is TBD in the SAD)
  const listeners = new Set();
  let data;
  let session = { userId: null };
  let actingAs = null; // used by the seed script

  // ---------- persistence ----------
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); localStorage.setItem(SESSION, JSON.stringify(session)); } catch (e) { /* storage may be unavailable */ } };
  const load = () => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      const s = JSON.parse(localStorage.getItem(SESSION) || "null");
      if (s) session = s;
      return d;
    } catch (e) { return null; }
  };
  const emit = () => { save(); listeners.forEach((fn) => fn()); };
  const subscribe = (fn) => listeners.add(fn);

  const id = (p) => `${p}${++data.seq}`;
  const nowIso = () => new Date().toISOString();
  const err = (msg) => { throw new Error(msg); };

  // ---------- users & auth ----------
  const userId = () => actingAs || session.userId;
  const me = () => data.users.find((u) => u.id === userId()) || null;
  const user = (uid) => data.users.find((u) => u.id === uid);
  const isAdmin = (u = me()) => !!u && (u.role === "admin" || u.role === "superadmin");
  const can = (perm, u = me()) => !!u && (u.role === "superadmin" || (u.role === "admin" && (u.perms || []).includes(perm)));
  const myShop = () => { const u = me(); return u && u.role === "florist" ? data.shops.find((s) => s.id === u.shopId) : null; };
  const requireRole = (...roles) => { const u = me(); if (!u || !roles.includes(u.role)) err("Not allowed"); return u; };
  const requireShop = (shopId) => { const s = myShop(); if (!s || s.id !== shopId) err("Not your shop"); return s; };
  const requirePerm = (perm) => { if (!can(perm)) err("You don't have permission for this"); return me(); };

  const login = (uid) => { session.userId = uid; emit(); };
  const logout = () => { session.userId = null; emit(); };

  // ---------- lookups ----------
  const shop = (sid) => data.shops.find((s) => s.id === sid);
  const product = (pid) => data.products.find((p) => p.id === pid);
  const variant = (p, vid) => p.variants.find((v) => v.id === vid);
  const category = (cid) => data.categories.find((c) => c.id === cid);
  const order = (oid) => data.orders.find((o) => o.id === oid);
  const subordersOf = (oid) => data.suborders.filter((s) => s.orderId === oid);
  const deliveryOf = (oid) => data.deliveries.find((d) => d.orderId === oid);
  const paymentOf = (oid) => data.payments.find((p) => p.orderId === oid);
  const minPrice = (p) => Math.min(...p.variants.map((v) => v.price));
  const compareAt = (p, price) => (p.discount ? Math.round(price / (1 - p.discount / 100)) : null);
  const isVisible = (p) => { const s = shop(p.shopId); return p.status === "published" && s && s.status === "active"; };

  const catalog = ({ q = "", cat = "", sort = "near", shopId = "" } = {}) => {
    const term = q.trim().toLowerCase();
    let list = data.products.filter(isVisible).filter((p) => (!cat || p.categoryId === cat) && (!shopId || p.shopId === shopId));
    if (term) list = list.filter((p) => [p.name, p.desc, shop(p.shopId).name, category(p.categoryId)?.name].join(" ").toLowerCase().includes(term));
    const by = { near: (a, b) => shop(a.shopId).dist - shop(b.shopId).dist, price: (a, b) => minPrice(a) - minPrice(b), rating: (a, b) => shop(b.shopId).rating - shop(a.shopId).rating };
    return list.sort(by[sort] || by.near);
  };

  // ---------- notifications ----------
  const notify = (uid, text, link) => data.notifications.unshift({ id: id("n"), userId: uid, text, link, at: nowIso(), read: false });
  const myNotifications = () => data.notifications.filter((n) => n.userId === userId());
  const markNotificationsRead = () => { myNotifications().forEach((n) => (n.read = true)); emit(); };

  // ---------- favorites ----------
  const isFav = (pid) => (data.favorites[userId()] || []).includes(pid);
  const toggleFav = (pid) => {
    requireRole("customer");
    const list = (data.favorites[userId()] ||= []);
    const i = list.indexOf(pid);
    i >= 0 ? list.splice(i, 1) : list.push(pid);
    emit();
    return i < 0;
  };

  // ---------- cart (cross-shop) ----------
  const cart = () => (data.carts[userId()] ||= []);
  const cartCount = () => (data.carts[userId()] || []).reduce((n, l) => n + l.qty, 0);
  const addToCart = (pid, vid, qty = 1) => {
    requireRole("customer");
    const p = product(pid); const v = p && variant(p, vid);
    if (!p || !v || !isVisible(p)) err("This product isn't available");
    if (v.stock === "out") err("This size is out of stock");
    const lines = cart();
    const line = lines.find((l) => l.productId === pid && l.variantId === vid);
    line ? (line.qty += qty) : lines.push({ productId: pid, variantId: vid, qty });
    emit();
  };
  const setQty = (pid, vid, qty) => {
    const lines = cart();
    const i = lines.findIndex((l) => l.productId === pid && l.variantId === vid);
    if (i < 0) return;
    qty <= 0 ? lines.splice(i, 1) : (lines[i].qty = Math.min(qty, 20));
    emit();
  };
  const cartGroups = () => {
    const groups = {};
    cart().forEach((l) => {
      const p = product(l.productId); const v = p && variant(p, l.variantId);
      if (!p || !v) return;
      (groups[p.shopId] ||= { shop: shop(p.shopId), lines: [], subtotal: 0 });
      groups[p.shopId].lines.push({ ...l, product: p, variant: v, total: v.price * l.qty });
      groups[p.shopId].subtotal += v.price * l.qty;
    });
    return Object.values(groups);
  };
  // One combined courier route: base fee + a small fee for each extra shop stop.
  const deliveryFee = (shopCount) => (shopCount ? 6 + (shopCount - 1) * 3 : 0);
  const cartTotals = (fulfillment = "delivery") => {
    const g = cartGroups();
    const subtotal = g.reduce((n, x) => n + x.subtotal, 0);
    const fee = fulfillment === "delivery" ? deliveryFee(g.length) : 0;
    return { groups: g, subtotal, fee, total: subtotal + fee };
  };

  // ---------- checkout: one Master Order + one Suborder per shop ----------
  const checkout = (form) => {
    const u = requireRole("customer");
    const { groups, subtotal, fee, total } = cartTotals(form.fulfillment);
    if (!groups.length) err("Your cart is empty");
    if (form.fulfillment === "delivery" && !form.address) err("Add a delivery address");
    if (form.fulfillment === "pickup") groups.forEach((g) => { if (!form.pickupSlots?.[g.shop.id]) err(`Choose a pickup time for ${g.shop.name}`); });
    if (!form.recipient) err("Add the recipient's name");

    const n = 2000 + data.orders.length + 48;
    const o = {
      id: id("o"), number: `FS-${n}`, customerId: u.id, fulfillment: form.fulfillment,
      recipient: form.recipient, phone: form.phone || "", address: form.fulfillment === "delivery" ? form.address : null,
      window: form.window || null, cardMessage: form.cardMessage || "", currency: "USD",
      subtotal, deliveryFee: fee, total, status: "active", needsDecision: false, notes: [], createdAt: nowIso(),
    };
    data.orders.unshift(o);

    groups.forEach((g, i) => {
      const so = {
        id: id("so"), number: `SO-${4800 + data.suborders.length + 21}`, orderId: o.id, shopId: g.shop.id, sellerId: g.shop.ownerId,
        items: g.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, name: l.product.name, size: l.variant.size, unitPrice: l.variant.price, qty: l.qty, art: l.product.art })),
        subtotal: g.subtotal, pickupSlot: form.fulfillment === "pickup" ? form.pickupSlots[g.shop.id] : null, status: "new", createdAt: nowIso(),
      };
      data.suborders.push(so);
      notify(g.shop.ownerId, `New suborder ${so.number} · ${g.lines.length} item(s)`, `#/florist/orders/${so.id}`);
    });

    if (form.fulfillment === "delivery") {
      data.deliveries.push({ id: id("d"), orderId: o.id, provider: "Delivery partner (TBD)", stops: groups.map((g) => g.shop.id), fee, status: "waiting_shops", eta: null, history: [] });
    }
    data.payments.push({ id: id("pay"), orderId: o.id, method: form.payment, amount: total, currency: "USD", status: form.payment === "card" ? "paid" : "cod_pending", at: nowIso(), refunds: [] });
    data.carts[u.id] = [];
    notify(u.id, `Order ${o.number} placed`, `#/orders/${o.id}`);
    emit();
    return o;
  };

  // Aggregated customer-facing status for a Master Order.
  const orderStatus = (o) => {
    if (o.status === "cancelled") return "cancelled";
    if (o.needsDecision) return "action_needed";
    const subs = subordersOf(o.id).filter((s) => s.status !== "cancelled");
    if (o.fulfillment === "delivery") {
      const d = deliveryOf(o.id);
      if (d && ["courier_assigned", "collected", "on_the_way", "delivered"].includes(d.status)) return d.status;
    } else {
      if (subs.length && subs.every((s) => s.status === "picked_up")) return "completed";
      if (subs.length && subs.every((s) => ["ready", "picked_up"].includes(s.status))) return "ready_for_pickup";
    }
    if (subs.some((s) => s.status !== "new")) return "preparing";
    return "placed";
  };
  const myOrders = () => data.orders.filter((o) => o.customerId === userId());

  // When every active suborder is Ready, the combined courier pickup starts.
  const checkCourierReadiness = (o) => {
    if (o.fulfillment !== "delivery" || o.status === "cancelled" || o.needsDecision) return;
    const subs = subordersOf(o.id).filter((s) => s.status !== "cancelled");
    const d = deliveryOf(o.id);
    if (d && d.status === "waiting_shops" && subs.length && subs.every((s) => s.status === "ready")) {
      d.status = "courier_assigned";
      d.courier = "Alex";
      d.eta = new Date(Date.now() + 45 * 60000).toISOString();
      d.history.push({ status: "courier_assigned", at: nowIso() });
      notify(o.customerId, `All shops are ready. A courier is collecting order ${o.number}`, `#/orders/${o.id}`);
      subs.forEach((s) => notify(s.sellerId, `Courier is coming for ${s.number}`, `#/florist/orders/${s.id}`));
    }
  };

  const setSuborderStatus = (soId, status) => {
    const so = data.suborders.find((s) => s.id === soId) || err("Suborder not found");
    requireShop(so.shopId);
    const o = order(so.orderId);
    if (o.status === "cancelled") err("This order was cancelled");
    const allowed = { new: ["preparing", "unavailable"], preparing: ["ready", "unavailable"], ready: ["preparing", "picked_up"] };
    if (!(allowed[so.status] || []).includes(status)) err(`Can't change from ${so.status} to ${status}`);
    if (status === "picked_up" && o.fulfillment !== "pickup") err("The courier marks delivery orders as collected");
    so.status = status;
    so[`${status}At`] = nowIso();
    if (status === "unavailable") {
      o.needsDecision = true;
      notify(o.customerId, `${shop(so.shopId).name} can't fulfil part of order ${o.number}. Choose what to do.`, `#/orders/${o.id}`);
    }
    if (status === "ready" && o.fulfillment === "pickup") notify(o.customerId, `${shop(so.shopId).name} is ready for pickup (${so.pickupSlot})`, `#/orders/${o.id}`);
    if (status === "picked_up") createPayout(so);
    checkCourierReadiness(o);
    emit();
  };

  const createPayout = (so) => {
    if (data.payouts.some((p) => p.suborderId === so.id)) return;
    const gross = so.subtotal;
    const fees = Math.round(gross * COMMISSION * 100) / 100;
    data.payouts.push({ id: id("po"), suborderId: so.id, floristId: so.sellerId, shopId: so.shopId, gross, fees, net: gross - fees, status: "scheduled", at: nowIso() });
  };

  // Demo stand-in for Delivery Partner webhooks.
  const advanceCourier = (oid) => {
    const o = order(oid); const d = deliveryOf(oid);
    if (!o || !d) err("No delivery for this order");
    const next = { courier_assigned: "collected", collected: "on_the_way", on_the_way: "delivered" }[d.status];
    if (!next) err("The courier is waiting for all shops to be ready");
    d.status = next;
    d.history.push({ status: next, at: nowIso() });
    if (next === "collected") subordersOf(oid).filter((s) => s.status === "ready").forEach((s) => { s.status = "picked_up"; createPayout(s); });
    if (next === "on_the_way") d.eta = new Date(Date.now() + 18 * 60000).toISOString();
    if (next === "delivered") {
      const pay = paymentOf(oid);
      if (pay.status === "cod_pending") { pay.status = "cod_collected"; pay.collectedAt = nowIso(); }
      notify(o.customerId, `Order ${o.number} was delivered`, `#/orders/${o.id}`);
    }
    emit();
  };

  const canCancel = (o) => {
    if (o.status === "cancelled" || o.customerId !== userId()) return false;
    const d = deliveryOf(o.id);
    if (d && ["collected", "on_the_way", "delivered"].includes(d.status)) return false; // after courier pickup: rules TBD
    if (subordersOf(o.id).some((s) => s.status === "picked_up")) return false;
    return true;
  };
  const cancelOrder = (oid, reason = "Cancelled by customer") => {
    const o = order(oid);
    if (!o || !canCancel(o)) err("This order can't be cancelled any more");
    o.status = "cancelled"; o.needsDecision = false; o.cancelledAt = nowIso(); o.notes.push(reason);
    subordersOf(oid).forEach((s) => { if (s.status !== "unavailable") s.status = "cancelled"; notify(s.sellerId, `${s.number} was cancelled`, `#/florist/orders/${s.id}`); });
    const d = deliveryOf(oid); if (d) d.status = "cancelled";
    const pay = paymentOf(oid);
    if (pay.status === "paid") { pay.status = "refunded"; pay.refunds.push({ amount: pay.amount, type: "full", at: nowIso() }); }
    if (pay.status === "cod_pending") pay.status = "cancelled";
    emit();
  };
  // Customer decision after a florist can't fulfil their part.
  const continueWithoutUnavailable = (oid) => {
    const o = order(oid);
    if (!o || o.customerId !== userId() || !o.needsDecision) err("Nothing to decide");
    const gone = subordersOf(oid).filter((s) => s.status === "unavailable");
    gone.forEach((s) => (s.status = "cancelled"));
    o.needsDecision = false;
    const refund = gone.reduce((n, s) => n + s.subtotal, 0);
    const pay = paymentOf(oid);
    if (pay.status === "paid") { pay.refunds.push({ amount: refund, type: "partial", status: "pending", at: nowIso() }); pay.status = "refund_pending"; }
    o.notes.push(`Continued without ${gone.map((s) => shop(s.shopId).name).join(", ")}. Partial refund of ${App.ui.money(refund)} is pending (partial refund rules are TBD).`);
    checkCourierReadiness(o);
    emit();
  };

  // ---------- reviews & reports ----------
  const canReview = (o, item) => orderStatus(o) === "delivered" || orderStatus(o) === "completed"
    ? !data.reviews.some((r) => r.customerId === userId() && r.productId === item.productId && r.orderId === o.id) : false;
  const addReview = (oid, productId, rating, text) => {
    const u = requireRole("customer"); const o = order(oid);
    if (!o || o.customerId !== u.id) err("Only verified buyers can review");
    const so = subordersOf(oid).find((s) => s.items.some((i) => i.productId === productId));
    if (!so || !canReview(o, { productId })) err("You already reviewed this");
    data.reviews.unshift({ id: id("rv"), customerId: u.id, productId, shopId: so.shopId, suborderId: so.id, orderId: oid, rating, text, at: nowIso() });
    emit();
  };
  const reviewsFor = (pid) => data.reviews.filter((r) => r.productId === pid && !r.removed);
  const report = (targetType, targetId, reason) => {
    const u = me(); if (!u) err("Sign in first");
    data.reports.unshift({ id: id("r"), reporterId: u.id, targetType, targetId, reason, status: "open", at: nowIso() });
    emit();
  };

  // ---------- chat (private: customer + florist only) ----------
  const conversation = (cid) => data.conversations.find((c) => c.id === cid);
  const canReadConversation = (c, u = me()) => !!u && !!c && (c.customerId === u.id || (u.role === "florist" && u.shopId === c.shopId));
  const messagesOf = (cid) => {
    const c = conversation(cid);
    if (!canReadConversation(c)) err("This conversation is private"); // admins included
    return data.messages.filter((m) => m.conversationId === cid);
  };
  const conversationFor = (contextType, contextId, customerId, shopId) => {
    let c = data.conversations.find((x) => x.contextType === contextType && x.contextId === contextId);
    if (!c) { c = { id: id("cv"), contextType, contextId, customerId, shopId, createdAt: nowIso() }; data.conversations.push(c); }
    return c;
  };
  const openOrderChat = (oid, shopId) => {
    const o = order(oid); const u = me();
    if (!o || (o.customerId !== u.id && !(u.role === "florist" && u.shopId === shopId))) err("Not allowed");
    const c = conversationFor("order", `${oid}:${shopId}`, o.customerId, shopId);
    emit();
    return c;
  };
  const sendMessage = (cid, text, extra = {}) => {
    const c = conversation(cid); const u = me();
    if (!canReadConversation(c, u)) err("This conversation is private");
    const body = String(text || "").trim();
    if (!body && !extra.offer) err("Write a message");
    data.messages.push({ id: id("m"), conversationId: cid, senderId: u.id, text: body, type: extra.type || "text", offer: extra.offer || null, at: nowIso() });
    const to = u.id === c.customerId ? shop(c.shopId).ownerId : c.customerId;
    notify(to, `New message from ${u.role === "florist" ? shop(c.shopId).name : u.name}`, u.id === c.customerId ? `#/florist/chats/${cid}` : `#/chats/${cid}`);
    emit();
  };
  const myConversations = () => {
    const u = me(); if (!u) return [];
    return data.conversations.filter((c) => canReadConversation(c, u))
      .map((c) => ({ ...c, last: data.messages.filter((m) => m.conversationId === c.id).slice(-1)[0] }))
      .sort((a, b) => new Date(b.last?.at || b.createdAt) - new Date(a.last?.at || a.createdAt));
  };
  const conversationTitle = (c) => {
    if (c.contextType === "custom") { const r = data.customRequests.find((x) => x.id === c.contextId); return `Custom request ${r?.number || ""}`; }
    const [oid] = c.contextId.split(":"); return `Order ${order(oid)?.number || ""}`;
  };

  // ---------- custom bouquets ----------
  const createCustomRequest = (form) => {
    const u = requireRole("customer");
    const s = shop(form.shopId);
    if (!s || s.status !== "active") err("Choose a florist");
    if (!form.desc || form.desc.trim().length < 10) err("Describe the bouquet in a few words");
    const r = { id: id("cb"), number: `CB-${110 + data.customRequests.length + 7}`, customerId: u.id, shopId: s.id, occasion: form.occasion, colors: form.colors || [],
      budget: form.budget, desc: form.desc.trim(), photos: form.photos || 0, status: "awaiting_offer", offer: null, createdAt: nowIso() };
    data.customRequests.unshift(r);
    const c = conversationFor("custom", r.id, u.id, s.id);
    data.messages.push({ id: id("m"), conversationId: c.id, senderId: u.id, type: "text", text: `${r.occasion}. ${r.desc}\nColors: ${r.colors.join(", ") || "any"} · Budget ${App.ui.money(r.budget[0])}–${App.ui.money(r.budget[1])}`, at: nowIso() });
    notify(s.ownerId, `New custom request ${r.number} from ${u.name}`, `#/florist/requests/${r.id}`);
    emit();
    return r;
  };
  const customRequest = (rid) => data.customRequests.find((r) => r.id === rid);
  const chatOfRequest = (rid) => data.conversations.find((c) => c.contextType === "custom" && c.contextId === rid);
  const sendOffer = (rid, offer) => {
    const r = customRequest(rid) || err("Request not found");
    requireShop(r.shopId);
    if (!(offer.price > 0)) err("Enter a price");
    if (!offer.name) err("Name the bouquet");
    if (r.status === "accepted") err("This offer was already accepted");
    r.offer = { ...offer, at: nowIso() }; r.status = "offer_sent";
    const c = chatOfRequest(rid);
    data.messages.push({ id: id("m"), conversationId: c.id, senderId: me().id, type: "offer", text: "", offer: r.offer, at: nowIso() });
    notify(r.customerId, `${shop(r.shopId).name} sent a price offer: ${App.ui.money(offer.price)}`, `#/custom/${r.id}`);
    emit();
  };
  const respondOffer = (rid, accept) => {
    const r = customRequest(rid) || err("Request not found");
    if (r.customerId !== userId() || r.status !== "offer_sent") err("No offer to answer");
    const c = chatOfRequest(rid);
    if (accept) {
      r.status = "accepted";
      const co = { id: id("co"), number: `CO-${r.number.slice(3)}`, requestId: r.id, customerId: r.customerId, shopId: r.shopId, name: r.offer.name, size: r.offer.size,
        price: r.offer.price, readyAt: r.offer.readyAt, fulfillment: "pickup", payment: "awaiting_payment", status: "awaiting_payment", createdAt: nowIso() };
      data.customOrders.unshift(co);
      data.messages.push({ id: id("m"), conversationId: c.id, senderId: "system", type: "system", text: `Offer accepted · separate order ${co.number} created`, at: nowIso() });
      notify(shop(r.shopId).ownerId, `Offer for ${r.number} accepted`, `#/florist/requests/${r.id}`);
    } else {
      r.status = "declined";
      data.messages.push({ id: id("m"), conversationId: c.id, senderId: "system", type: "system", text: "Offer declined. The florist can send a new one.", at: nowIso() });
      notify(shop(r.shopId).ownerId, `Offer for ${r.number} declined`, `#/florist/requests/${r.id}`);
    }
    emit();
  };
  const customOrderOf = (rid) => data.customOrders.find((o) => o.requestId === rid);
  const payCustomOrder = (coid, fulfillment) => {
    const co = data.customOrders.find((o) => o.id === coid) || err("Order not found");
    if (co.customerId !== userId()) err("Not allowed");
    co.fulfillment = fulfillment; co.payment = "paid"; co.status = "preparing"; co.paidAt = nowIso();
    notify(shop(co.shopId).ownerId, `Custom order ${co.number} paid`, `#/florist/requests/${co.requestId}`);
    emit();
  };
  const setCustomOrderStatus = (coid, status) => {
    const co = data.customOrders.find((o) => o.id === coid) || err("Order not found");
    requireShop(co.shopId);
    const allowed = { preparing: ["ready"], ready: ["completed"] };
    if (!(allowed[co.status] || []).includes(status)) err("Not allowed now");
    co.status = status;
    notify(co.customerId, `Custom order ${co.number}: ${status === "ready" ? "ready" : "completed"}`, `#/custom/${co.requestId}`);
    emit();
  };

  // ---------- florist: shop & products ----------
  const shopSuborders = (sid) => data.suborders.filter((s) => s.shopId === sid).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const saveProduct = (form) => {
    const s = myShop() || err("Florists only");
    if (s.status !== "active") err("Your shop is restricted. Products can't be changed until the appeal is resolved.");
    if (!form.name?.trim()) err("Add a name");
    const variants = (form.variants || []).filter((v) => v.size && v.price > 0);
    if (!variants.length) err("Add at least one size with a price");
    let p = form.id && product(form.id);
    if (p && p.shopId !== s.id) err("Not your product");
    if (!p) { p = { id: id("p"), shopId: s.id, status: "published" }; data.products.unshift(p); }
    Object.assign(p, { name: form.name.trim(), categoryId: form.categoryId, desc: form.desc || "", art: form.art || "mix", discount: +form.discount || 0,
      variants: variants.map((v) => ({ id: v.id || id("v"), size: v.size, price: +v.price, stock: v.stock || "in" })) });
    emit();
    return p;
  };
  const setProductField = (pid, patch) => {
    const p = product(pid) || err("Not found");
    requireShop(p.shopId);
    Object.assign(p, patch);
    emit();
  };
  const setVariantStock = (pid, vid, stock) => {
    const p = product(pid) || err("Not found");
    requireShop(p.shopId);
    variant(p, vid).stock = stock;
    emit();
  };
  const updateShop = (patch) => { const s = myShop() || err("Florists only"); Object.assign(s, patch); emit(); };
  const submitAppeal = (reason) => {
    const s = myShop() || err("Florists only");
    if (s.status !== "restricted") err("Your shop isn't restricted");
    if (data.appeals.some((a) => a.shopId === s.id && a.status === "open")) err("You already have an open appeal");
    data.appeals.unshift({ id: id("ap"), shopId: s.id, floristId: me().id, reason, status: "open", at: nowIso() });
    emit();
  };

  // ---------- admin ----------
  const audit = (action, target, details = "") => data.auditLogs.unshift({ id: id("al"), adminId: me().id, action, target, details, at: nowIso() });
  const verifyShop = (sid) => {
    requirePerm("verifications");
    const s = shop(sid); s.verification = "verified";
    audit("shop.verify", s.name, "Documents reviewed");
    notify(s.ownerId, "Your documents were verified", "#/florist");
    emit();
  };
  const restrictShop = (sid, reason) => {
    requirePerm("shops");
    if (!reason) err("Give a reason");
    const s = shop(sid); s.status = "restricted"; s.verification = s.verification === "verified" ? "verified" : "restricted"; s.restrictedReason = reason;
    audit("shop.restrict", s.name, reason);
    notify(s.ownerId, `Your shop was restricted: ${reason}. You can submit an appeal.`, "#/florist");
    emit();
  };
  const reactivateShop = (sid) => {
    requirePerm("shops");
    const s = shop(sid); s.status = "active"; delete s.restrictedReason;
    audit("shop.reactivate", s.name);
    notify(s.ownerId, "Your shop is active again", "#/florist");
    emit();
  };
  const decideAppeal = (aid, approve) => {
    requirePerm("appeals");
    const a = data.appeals.find((x) => x.id === aid);
    a.status = approve ? "approved" : "rejected"; a.reviewerId = me().id; a.decidedAt = nowIso();
    const s = shop(a.shopId);
    if (approve) { s.status = "active"; delete s.restrictedReason; }
    audit(`appeal.${a.status}`, s.name, a.reason);
    notify(s.ownerId, `Your appeal was ${a.status}`, "#/florist");
    emit();
  };
  const resolveReport = (rid, action) => {
    requirePerm("reports");
    const r = data.reports.find((x) => x.id === rid);
    r.status = action === "dismiss" ? "dismissed" : "resolved"; r.action = action; r.resolvedBy = me().id;
    if (action === "hide_product") product(r.targetId).status = "hidden";
    if (action === "remove_review") { const rv = data.reviews.find((x) => x.id === r.targetId); if (rv) rv.removed = true; }
    if (action === "warn_florist") notify(shop(r.targetId).ownerId, "Warning from moderators: keep all payments inside the app.", "#/florist");
    audit(`report.${action}`, `${r.targetType} ${r.targetId}`, r.reason);
    emit();
  };
  const togglePermission = (uid, perm) => {
    const u = me(); if (u.role !== "superadmin") err("Only the Super Admin can change permissions");
    const a = user(uid); if (a.role !== "admin") err("Not an admin account");
    a.perms = a.perms.includes(perm) ? a.perms.filter((p) => p !== perm) : [...a.perms, perm];
    audit("admin.permissions.set", a.name, a.perms.join(", ") || "none");
    emit();
  };
  const addAdmin = (name, email) => {
    if (me().role !== "superadmin") err("Only the Super Admin can add admins");
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) err("Enter a name and a valid email");
    const a = { id: id("u"), role: "admin", name, email, twoFA: false, invited: true, perms: [] };
    data.users.push(a);
    audit("admin.invite", name, email);
    emit();
  };
  const toggleCategory = (cid) => { requirePerm("categories"); const c = category(cid); c.active = !c.active; audit("category.toggle", c.name, c.active ? "active" : "inactive"); emit(); };
  const addCategory = (name) => { requirePerm("categories"); if (!name) err("Enter a name"); data.categories.push({ id: id("c"), name, active: true }); audit("category.create", name); emit(); };

  // ---------- boot ----------
  const reset = () => {
    data = App.seed();
    const prev = session.userId;
    App.seedActivity(api);
    session.userId = prev;
    data.notifications.forEach((n) => (n.read = true));
    emit();
  };
  const init = () => {
    data = load();
    if (!data) reset();
  };

  // helpers for the seed script only
  const _asUser = (uid, fn) => { const prev = actingAs; actingAs = uid; try { fn(); } finally { actingAs = prev; } };
  const _backdate = (oid, mins) => {
    const t = new Date(Date.now() - mins * 60000).toISOString();
    const o = order(oid); o.createdAt = t; subordersOf(oid).forEach((s) => (s.createdAt = t));
    const p = paymentOf(oid); if (p) p.at = t;
  };

  const api = {
    get data() { return data; }, subscribe, init, reset, emit,
    me, user, isAdmin, can, myShop, login, logout,
    shop, product, variant, category, order, subordersOf, deliveryOf, paymentOf, minPrice, compareAt, catalog, isVisible,
    notify, myNotifications, markNotificationsRead,
    isFav, toggleFav, cart, cartCount, addToCart, setQty, cartGroups, cartTotals, deliveryFee,
    checkout, orderStatus, myOrders, setSuborderStatus, advanceCourier, canCancel, cancelOrder, continueWithoutUnavailable,
    canReview, addReview, reviewsFor, report,
    conversation, canReadConversation, messagesOf, openOrderChat, sendMessage, myConversations, conversationTitle,
    createCustomRequest, customRequest, chatOfRequest, sendOffer, respondOffer, customOrderOf, payCustomOrder, setCustomOrderStatus,
    shopSuborders, saveProduct, setProductField, setVariantStock, updateShop, submitAppeal,
    verifyShop, restrictShop, reactivateShop, decideAppeal, resolveReport, togglePermission, addAdmin, toggleCategory, addCategory,
    _asUser, _backdate, COMMISSION,
  };
  return api;
})();
