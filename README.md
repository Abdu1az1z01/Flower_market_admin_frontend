# Florist · Admin panel (web)

Hi-fi web front end of the **admin panel** of the Florist marketplace (SAD v1.0), following the Figma hi-fi design.
Plain HTML, CSS and JavaScript. No build step.

## Run it

Open `index.html` in a browser. If your browser blocks local files, serve the folder:

```bash
python3 -m http.server 8080   # then open http://localhost:8080
```

To publish it, turn on **GitHub Pages** (Settings → Pages → Deploy from a branch → `main` / root).

Data is a built-in mock API stored in your browser (localStorage), so every screen works without the Go backend.
"Reset demo data" (on the profile page) restores the starting data.

## Demo accounts (one account per role)

| Role | Email | Password |
|---|---|---|
| Customer | anna@example.com | Flowers123 |
| Seller (customer account with a shop) | irina@bloom.example | Flowers123 |
| Super Admin | admin@flowershop.example | Admin12345 · 2FA code 123456 |

One email = one account. Registering a second account with the same email is refused.

## Design

Built from the Figma hi-fi file **Florist Marketplace – Hi-fi** (soft floral style):

| Token | Value |
|---|---|
| bg/page · bg/surface | `#FBF7F4` · `#FFFFFF` |
| bg/blush · bg/green-soft | `#F7E6E3` · `#E6EFEA` |
| accent/rose · accent/rose-dark | `#D9828B` · `#B05A66` |
| brand/green · text/primary · text/muted | `#24463A` · `#1E2A24` · `#6E7672` |
| border/default · border/strong | `#EADFDA` · `#CDBFB8` |

Headlines use **Fraunces**, text and UI use **DM Sans** (Google Fonts). All tokens are CSS variables at the top of
`css/styles.css`. Bouquet pictures are drawn in SVG (`js/ui.js → art()`); swap them for real product photos when the backend serves images.

## Sign in (no public registration)

- Same sign-in screen as the main site, limited to staff accounts. Customer and seller accounts are refused here.
- Email + password, then a **6-digit 2FA code** (mandatory; first sign-in shows the setup step).
- **5 failed attempts lock the account for 15 minutes.**
- One Super Admin creates every other admin; there is no admin sign-up page.

## Screens

Verifications · Shops · Reports · Appeals · Categories · Admins & permissions (Super Admin) · Audit log (Super Admin).
The sidebar only shows the sections an admin has permission for. Admins can't read private chats.

## Languages (EN / RU)

Use the EN / RU switch in the header, on the sign-in screens, in the footer, in Profile or in the dashboard sidebar. The choice is saved in the browser (`florist.lang`).
All texts live in `js/i18n.js`: the views render English and this file swaps in Russian, including toasts, errors, dates and plural forms.
To add a text, add one line to the `RU` dictionary (`#` stands for a number, `{x}` for a name or product).

## Structure

```
index.html            entry (App.config.area = "admin")
js/views/auth.js      shared sign-in, 2FA, password reset
js/views/admin.js     admin screens
```
