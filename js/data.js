/* =========================================================
   Seed data for the demo. In production this comes from the
   Go REST API (MongoDB collections named in the SAD, section 5.1).
   ========================================================= */
window.App = window.App || {};

App.seed = () => {
  const now = Date.now();
  const minsAgo = (m) => new Date(now - m * 60000).toISOString();

  return {
    seq: 100,
    security: { failed: {}, resets: [] },
    users: [
      { id: "u1", role: "customer", name: "Anna Petrova", email: "anna@example.com", passwordHash: "23c2d1c27c52c589b82ac0751a8b41ecf980ab45408ca56fa04373972c968919", phone: "+7 900 000-00-01",
        addresses: [{ id: "a1", label: "Home", line: "Tverskaya St 12, apt 4" }, { id: "a2", label: "Work", line: "Myasnitskaya St 24, office 310" }] },
      { id: "u6", role: "customer", name: "Max Kuznetsov", email: "max@example.com", phone: "+7 900 000-00-06", addresses: [{ id: "a3", label: "Home", line: "Lesnaya St 7" }] },
      { id: "u2", role: "florist", name: "Irina Sokolova", email: "irina@bloom.example", passwordHash: "3a1bf48fb2fe8ee1af0b141b27e292d6e7ede3b9a577448746e908deedde9c79", phone: "+7 900 000-00-02", shopId: "s1" },
      { id: "u3", role: "florist", name: "Pavel Orlov", email: "pavel@petal.example", shopId: "s2" },
      { id: "u4", role: "florist", name: "Dina Karimova", email: "dina@verde.example", shopId: "s3" },
      { id: "u5", role: "florist", name: "Oleg Ivanov", email: "oleg@rosehill.example", shopId: "s4" },
      { id: "u9", role: "superadmin", name: "Alexei Volkov", email: "admin@flowershop.example", passwordHash: "42073446b1fd928952f64bde8f80b7ac1ad9ff1073499fded978dcd1739c1b85", twoFA: true },
      { id: "u10", role: "admin", name: "Kate Morozova", email: "kate@flowershop.example", twoFA: true, perms: ["verifications", "shops", "reports", "appeals"] },
      { id: "u11", role: "admin", name: "Daniil Rybakov", email: "daniil@flowershop.example", twoFA: true, perms: ["categories"] },
    ],

    shops: [
      { id: "s1", ownerId: "u2", name: "Bloom Studio", address: "Arbat St 5", dist: 1.2, rating: 4.9, reviewCount: 212, open: [9, 21], art: "tulip",
        about: "Hand-tied seasonal bouquets. Peonies are our thing.", status: "active", verification: "verified", registeredAt: minsAgo(60 * 24 * 90),
        docs: ["Business registration.pdf", "ID document.jpg", "Shop lease.pdf"] },
      { id: "s2", ownerId: "u3", name: "Petal & Stem", address: "Pokrovka St 20", dist: 2.0, rating: 4.8, reviewCount: 140, open: [10, 20], art: "roses",
        about: "Classic roses and modern wraps.", status: "active", verification: "verified", registeredAt: minsAgo(60 * 24 * 60),
        docs: ["Business registration.pdf", "ID document.jpg"] },
      { id: "s3", ownerId: "u4", name: "Verde", address: "Patriarshy Ln 3", dist: 3.1, rating: 4.7, reviewCount: 58, open: [9, 20], art: "lily",
        about: "Calm whites and greens, sustainable wraps.", status: "active", verification: "pending", registeredAt: minsAgo(60 * 9),
        docs: ["Business registration.pdf", "ID document.jpg", "Shop lease.pdf"] },
      { id: "s4", ownerId: "u5", name: "Rose Hill", address: "Lenina Ave 44", dist: 4.5, rating: 4.6, reviewCount: 31, open: [10, 22], art: "mix",
        about: "Big statement bouquets for big days.", status: "active", verification: "pending", registeredAt: minsAgo(60 * 30),
        docs: ["Business registration.pdf", "ID document.jpg"] },
    ],

    categories: [
      { id: "c1", name: "Roses", active: true }, { id: "c2", name: "Peonies", active: true }, { id: "c3", name: "Tulips", active: true },
      { id: "c4", name: "Mixed", active: true }, { id: "c5", name: "Seasonal", active: true }, { id: "c6", name: "Lilies", active: true },
    ],

    products: [
      { id: "p1", shopId: "s1", categoryId: "c2", name: "Pink Peony Cloud", art: "peony", status: "published", discount: 15,
        desc: "15 pink peonies and garden roses, hand-tied and wrapped in kraft paper. Made to order on the day of delivery.",
        variants: [{ id: "v1", size: "S", price: 38, stock: "in" }, { id: "v2", size: "M", price: 48, stock: "in" }, { id: "v3", size: "L", price: 62, stock: "low" }] },
      { id: "p2", shopId: "s2", categoryId: "c1", name: "Midnight Roses", art: "roses", status: "published",
        desc: "Deep red roses in black paper with a satin ribbon.", variants: [{ id: "v4", size: "M", price: 64, stock: "in" }, { id: "v5", size: "L", price: 89, stock: "in" }] },
      { id: "p3", shopId: "s1", categoryId: "c5", name: "Sunny Wild Mix", art: "sun", status: "published",
        desc: "Sunflowers, ranunculus and field flowers in a glass vase.", variants: [{ id: "v6", size: "S", price: 34, stock: "in" }, { id: "v7", size: "M", price: 44, stock: "in" }] },
      { id: "p4", shopId: "s3", categoryId: "c3", name: "Pastel Tulips", art: "tulip", status: "published",
        desc: "Coral and white tulips wrapped in cream paper.", variants: [{ id: "v8", size: "S", price: 29, stock: "in" }, { id: "v9", size: "M", price: 41, stock: "in" }, { id: "v10", size: "L", price: 55, stock: "in" }] },
      { id: "p5", shopId: "s2", categoryId: "c1", name: "Red Classic 25", art: "roses", status: "published",
        desc: "Twenty-five long-stem red roses.", variants: [{ id: "v11", size: "M", price: 79, stock: "in" }] },
      { id: "p6", shopId: "s4", categoryId: "c4", name: "Rose Hill Garden", art: "mix", status: "published",
        desc: "A generous mixed garden bouquet.", variants: [{ id: "v12", size: "M", price: 52, stock: "in" }, { id: "v13", size: "L", price: 70, stock: "in" }] },
      { id: "p7", shopId: "s1", categoryId: "c2", name: "Blush Peony Box", art: "peony", status: "published",
        desc: "Peonies arranged in a round hat box.", variants: [{ id: "v14", size: "M", price: 72, stock: "low" }] },
      { id: "p8", shopId: "s3", categoryId: "c6", name: "White Lily Calm", art: "lily", status: "published",
        desc: "White lilies and eucalyptus.", variants: [{ id: "v15", size: "M", price: 46, stock: "in" }] },
      { id: "p9", shopId: "s2", categoryId: "c3", name: "Coral Tulip Wrap", art: "tulip", status: "published", discount: 10,
        desc: "Fifteen coral tulips in a paper wrap.", variants: [{ id: "v16", size: "M", price: 39, stock: "in" }] },
      { id: "p10", shopId: "s4", categoryId: "c1", name: "Velvet Rose Dome", art: "roses", status: "published",
        desc: "Fifty roses in a dome shape for big moments.", variants: [{ id: "v17", size: "L", price: 120, stock: "in" }] },
      { id: "p11", shopId: "s3", categoryId: "c5", name: "Sunflower Jar", art: "sun", status: "published",
        desc: "Three sunflowers in a jar.", variants: [{ id: "v18", size: "S", price: 27, stock: "in" }] },
      { id: "p12", shopId: "s1", categoryId: "c4", name: "Spring Mix", art: "mix", status: "published",
        desc: "A bright mix of whatever is best this week.", variants: [{ id: "v19", size: "S", price: 30, stock: "in" }, { id: "v20", size: "M", price: 42, stock: "out" }] },
    ],

    reviews: [
      { id: "rv1", customerId: "u6", productId: "p1", shopId: "s1", suborderId: "seed", rating: 5, text: "Stunning and fresh for a week!", at: minsAgo(60 * 24 * 6) },
      { id: "rv2", customerId: "u1", productId: "p2", shopId: "s2", suborderId: "seed", rating: 4, text: "Beautiful roses, delivery was a bit late. Call me on +7 9•• for…", at: minsAgo(60 * 5) },
    ],

    carts: {},
    favorites: { u1: ["p2", "p4"] },
    orders: [], suborders: [], deliveries: [], payments: [], payouts: [],
    customRequests: [], customOrders: [],
    conversations: [], messages: [], notifications: [],

    reports: [
      { id: "r1", reporterId: "u6", targetType: "product", targetId: "p2", reason: "Photo doesn't match the bouquet I received", status: "open", at: minsAgo(120) },
      { id: "r2", reporterId: "u6", targetType: "review", targetId: "rv2", reason: "Review contains a phone number", status: "open", at: minsAgo(300) },
      { id: "r3", reporterId: "u1", targetType: "chat", targetId: "s4", reason: "Florist asked me to pay outside the app", status: "open", at: minsAgo(60 * 20) },
    ],
    appeals: [],
    auditLogs: [
      { id: "al1", adminId: "u9", action: "admin.permissions.set", target: "Kate Morozova", details: "verifications, shops, reports, appeals", at: minsAgo(60 * 24 * 3) },
      { id: "al2", adminId: "u10", action: "shop.verify", target: "Petal & Stem", details: "Documents OK", at: minsAgo(60 * 24 * 2) },
    ],
  };
};

// Orders and requests are created through the real store actions
// so the seed data follows the same rules as the app.
App.seedActivity = (S) => {
  // 1. Anna: delivery order from two shops (Petal & Stem already ready)
  S._asUser("u1", () => {
    S.addToCart("p1", "v2", 1);
    S.addToCart("p3", "v6", 1);
    S.addToCart("p2", "v4", 1);
    const o = S.checkout({ fulfillment: "delivery", recipient: "Anna Petrova", phone: "+7 900 000-00-01", address: "Tverskaya St 12, apt 4", window: "Today · 16:00–18:00", payment: "card", cardMessage: "Happy birthday, Mom!" });
    S._backdate(o.id, 42);
  });
  S._asUser("u3", () => { const so = S.data.suborders.find((s) => s.shopId === "s2"); S.setSuborderStatus(so.id, "preparing"); S.setSuborderStatus(so.id, "ready"); });

  // 2. Max: pickup order from Bloom Studio
  S._asUser("u6", () => {
    S.addToCart("p7", "v14", 1);
    const o = S.checkout({ fulfillment: "pickup", recipient: "Max Kuznetsov", phone: "+7 900 000-00-06", pickupSlots: { s1: "Today · 15:30" }, payment: "card" });
    S._backdate(o.id, 25);
  });

  // 3. Anna: an older, delivered order (so reviews can be left)
  S._asUser("u1", () => {
    S.addToCart("p4", "v9", 1);
    const o = S.checkout({ fulfillment: "delivery", recipient: "Anna Petrova", phone: "+7 900 000-00-01", address: "Tverskaya St 12, apt 4", window: "Yesterday · 12:00–14:00", payment: "cod" });
    S._backdate(o.id, 60 * 26);
  });
  S._asUser("u4", () => { const so = S.data.suborders.find((s) => s.shopId === "s3"); S.setSuborderStatus(so.id, "preparing"); S.setSuborderStatus(so.id, "ready"); });
  const old = S.data.orders[0]; // newest first
  ["collected", "on_the_way", "delivered"].forEach(() => S.advanceCourier(old.id));

  // 4. Max: a custom bouquet request waiting for Bloom Studio's offer
  S._asUser("u6", () => {
    S.createCustomRequest({ shopId: "s1", occasion: "Anniversary", colors: ["Red", "White"], budget: [100, 150], desc: "Big romantic bouquet for our 10th anniversary. Red and white, no carnations." });
  });
};
