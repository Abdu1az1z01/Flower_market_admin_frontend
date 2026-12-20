# Flower Shop Marketplace — Front end (HTML · CSS · JavaScript)

A working front end for the Flower Shop Marketplace described in the SAD v1.0.
Plain HTML, CSS and JavaScript, no build step and no framework. It runs on sample
data saved in the browser (localStorage), so every flow works without a backend.

## Run it

Open `index.html` in a browser. That's it.

If your browser blocks local files, serve the folder:

```bash
cd flower-shop-frontend
python3 -m http.server 8080
# open http://localhost:8080
```

Pick a demo account on the sign-in screen. "Reset demo data" (sign-in screen or
Profile) restores the starting data.

| Account | Role | What to try |
|---|---|---|
| Anna Petrova | Customer | Cart from 2 shops → checkout → track the courier → review |
| Max Kuznetsov | Customer | Has a pickup order and a custom bouquet request |
| Irina Sokolova | Florist, Bloom Studio | Prepare suborders, send a price offer, add products |
| Pavel Orlov / Dina Karimova / Oleg Ivanov | Florists | Other shops in the same orders |
| Alexei | Super Admin | Everything, plus admins & permissions and audit log |
| Kate Morozova | Admin | Verifications, shops, reports, appeals only |
| Daniil Rybakov | Admin | Categories only |

## Business rules implemented (from the SAD)

- **Cross-shop cart → one Master Order + one Suborder per shop**, with item snapshots (name, size, price, qty) so later catalog edits don't change past orders.
- **Delivery:** one combined courier route. The courier is assigned only when *every* suborder is Ready. Delivery fee = base + small fee per extra shop.
- **Pickup:** a separate pickup time for each shop, limited to its opening hours.
- **One payment** for the whole order (card or cash on delivery). COD is marked collected when the order is delivered.
- **Cancellation** before courier pickup → full refund for card payments. After pickup it's blocked (rules TBD in the SAD).
- **Florist can't fulfil** → customer chooses *Cancel entire order* or *Continue with the rest* (partial refund recorded as pending, rules TBD).
- **Custom bouquet:** request → florist price offer in a private chat → accept creates a **separate** custom order, paid separately.
- **Private chat** for orders and custom requests. Admins can't read message content (enforced in `store.messagesOf`, not just hidden in the UI).
- **Florist onboarding:** shop is live immediately; admins verify documents afterwards, can restrict a shop; florist can appeal.
- **Admin permissions:** one Super Admin assigns per-section permissions to admins; every admin action goes to the audit log. 2FA status shown.
- **Verified-purchase reviews** (one per customer + product + order) and **reports** with moderation actions.
- **Payout accounting** per handed-over suborder (gross, 12% platform fee, net). The real split/settlement model is TBD.

## Project structure

```
index.html            entry page, loads scripts in order
css/styles.css        design tokens (same as the Figma file) + all components
js/ui.js              helpers: escaping, icons, bouquet art, money/time format, badges, toasts, modals
js/data.js            seed data (shops, products, users, reports) + seed activity
js/store.js           state + business rules (cart, checkout, statuses, courier, chat, custom, admin)
js/api.js             REST client for the Go backend (not used by the demo yet)
js/app.js             hash router, role-based shells, delegated events (data-act / data-form)
js/views/common.js    sign-in, notifications
js/views/customer.js  home, search, product, shop, favorites, cart, checkout, orders, tracking, custom bouquet, chats, profile
js/views/florist.js   dashboard, suborders, products (create/edit/stock), custom requests + offers, chats, shop, payouts
js/views/admin.js     verifications, shops, reports, appeals, categories, admins & permissions, audit log
```

### How the code is organised

- Views register routes: `App.route("/orders/:id", ["customer"], (ctx) => html)`.
- Buttons use `data-act="name"` and forms use `data-form="name"`; handlers live in `App.actions` / `App.forms`. Errors thrown by the store show as toasts.
- Every store action checks the current user's role, ownership or permission, the same way the backend middleware will.
- All dynamic text goes through `App.ui.esc()` before it's put into HTML.

## Connecting the Go backend

`js/api.js` has a REST client with JWT access/refresh handling and idempotency keys for checkout. Replace the matching `App.store` action with an `await App.api…` call, one module at a time, and keep the store as a client-side cache. Endpoint paths are suggestions; align them with the final OpenAPI spec.

## Still to do for production

- Russian translation (the SAD requires English + Russian for the first release); text is in the view files, ready to move into a dictionary.
- Real product photos (the demo uses drawn bouquet illustrations) uploaded to object storage.
- Real maps, payment and delivery providers (all TBD in the SAD) behind the adapters.
- Angular web and Flutter mobile builds. This code is a reference front end and clickable prototype; the screens and logic map one-to-one to those apps.
