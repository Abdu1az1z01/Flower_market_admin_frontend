/* =========================================================
   REST client for the Go backend (not used by the demo).

   The demo keeps everything in App.store (browser storage).
   When the backend is ready, replace store actions with these
   calls one module at a time. Endpoint names follow the SAD
   modules; adjust to the final OpenAPI spec.
   ========================================================= */
window.App = window.App || {};

App.api = (() => {
  const BASE = "/api/v1";
  let tokens = { access: null, refresh: null };

  const request = async (method, path, body, retry = true) => {
    const res = await fetch(BASE + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(tokens.access ? { Authorization: `Bearer ${tokens.access}` } : {}),
        // Idempotency key for checkout / payment creation (SAD 9).
        ...(method === "POST" && /checkout|payments/.test(path) ? { "Idempotency-Key": crypto.randomUUID() } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401 && retry && tokens.refresh) {
      await refresh();
      return request(method, path, body, false);
    }
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`);
    return data;
  };
  const refresh = async () => {
    const r = await fetch(BASE + "/auth/refresh", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken: tokens.refresh }) });
    if (!r.ok) { tokens = { access: null, refresh: null }; throw new Error("Session expired"); }
    tokens = await r.json();
  };

  const get = (p) => request("GET", p);
  const post = (p, b) => request("POST", p, b);
  const patch = (p, b) => request("PATCH", p, b);
  const del = (p) => request("DELETE", p);

  return {
    // Authentication & Account
    login: async (email, password) => { tokens = await post("/auth/login", { email, password }); return tokens; },
    logout: () => post("/auth/logout").finally(() => (tokens = { access: null, refresh: null })),
    me: () => get("/me"),

    // Catalog & Search
    products: (q = {}) => get("/products?" + new URLSearchParams(q)),
    product: (id) => get(`/products/${id}`),
    shops: (q = {}) => get("/shops?" + new URLSearchParams(q)),
    categories: () => get("/categories"),

    // Cart & Favorites
    cart: () => get("/cart"),
    addToCart: (productId, variantId, qty) => post("/cart/items", { productId, variantId, qty }),
    setCartQty: (itemId, qty) => patch(`/cart/items/${itemId}`, { qty }),
    toggleFavorite: (productId) => post(`/favorites/${productId}/toggle`),

    // Orders (Master Order + Suborders), Delivery, Payment
    checkout: (form) => post("/checkout", form),
    orders: () => get("/orders"),
    order: (id) => get(`/orders/${id}`),
    cancelOrder: (id) => post(`/orders/${id}/cancel`),
    continueOrder: (id) => post(`/orders/${id}/continue-without-unavailable`),

    // Florist
    shopSuborders: (q = {}) => get("/florist/suborders?" + new URLSearchParams(q)),
    setSuborderStatus: (id, status) => patch(`/florist/suborders/${id}`, { status }),
    saveProduct: (p) => (p.id ? patch(`/florist/products/${p.id}`, p) : post("/florist/products", p)),

    // Custom Bouquet & Chat
    createCustomRequest: (form) => post("/custom-requests", form),
    sendOffer: (id, offer) => post(`/custom-requests/${id}/offers`, offer),
    respondOffer: (id, accept) => post(`/custom-requests/${id}/${accept ? "accept" : "decline"}`),
    messages: (conversationId) => get(`/conversations/${conversationId}/messages`),
    sendMessage: (conversationId, text) => post(`/conversations/${conversationId}/messages`, { text }),

    // Admin
    verifications: () => get("/admin/verifications"),
    verifyShop: (shopId) => post(`/admin/shops/${shopId}/verify`),
    restrictShop: (shopId, reason) => post(`/admin/shops/${shopId}/restrict`, { reason }),
    reports: (status) => get(`/admin/reports?status=${status}`),
    resolveReport: (id, action) => post(`/admin/reports/${id}/resolve`, { action }),
    setPermissions: (adminId, perms) => patch(`/admin/admins/${adminId}/permissions`, { perms }),
    auditLog: () => get("/admin/audit-log"),
  };
})();
