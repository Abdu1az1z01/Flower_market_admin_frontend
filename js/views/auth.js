/* =========================================================
   Entry page, shared sign-in, account creation, password
   recovery and admin 2FA (hi-fi "1 · Web · Entry & sign-in").
   - One sign-in form for every role. The app looks up the
     account's role and opens its space: customer → home,
     seller → shop dashboard, admin → 2FA code → admin panel.
   - Create account: one form with a "buy / sell" switch.
     Selling adds the shop and verification steps.
   - Admins can't sign up: the Super Admin creates them.
   Each email belongs to exactly one account with one role.
   ========================================================= */
(() => {
  const { esc, icon, art, toast } = App.ui;
  const S = App.store;
  const AREA = (App.config && App.config.area) || "client";
  const ADMIN_AREA = AREA === "admin";

  const DEMO = {
    customer: { email: "anna@example.com", password: "Flowers123", label: "Customer", tone: "pink" },
    florist: { email: "irina@bloom.example", password: "Flowers123", label: "Seller", tone: "lime" },
    superadmin: { email: "admin@flowershop.example", password: "Admin12345", label: "Super Admin", tone: "dark" },
  };
  const nextHash = () => { const q = new URLSearchParams(location.hash.split("?")[1] || ""); const n = q.get("next"); return n && n.startsWith("/") && !n.startsWith("/login") ? "#" + n : null; };

  // Two-column layout: picture with a quote card on the left, form on the right.
  const layout = (title, body, { kind = "peony", quote, by, backHref } = {}) => `
    <div class="login" data-title="${esc(title)} · Florist">
      <div class="side-art">${art(kind)}
        <div class="side-copy"><div class="quote">${esc(quote || "“Mixed two shops in one order — one courier brought everything.”")}</div><div class="small muted">${esc(by || "Anna, customer in Moscow")}</div></div>
      </div>
      <main class="form">
        <div class="form-top">${App.logo(ADMIN_AREA ? "#/login" : "#/welcome", ADMIN_AREA ? "Admin" : "")}
          <a class="row small muted" style="text-decoration:none;gap:6px" href="${backHref || (ADMIN_AREA ? "#/login" : "#/welcome")}">${icon("back", "xs")}Back</a></div>
        ${body}
      </main>
    </div>`;

  const field = (name, label, { type = "text", ic, auto, ph = "", req = true, val = "", hint = "" } = {}) => `
    <label class="field"><span>${label}</span>
      <div class="with-icon">${ic ? icon(ic, "sm") : ""}<input class="input" type="${type}" name="${name}" ${auto ? `autocomplete="${auto}"` : ""} placeholder="${esc(ph)}" value="${esc(val)}" ${req ? "required" : ""} ${ic ? "" : 'style="padding-left:14px"'}></div>
      ${hint ? `<small class="muted">${hint}</small>` : ""}</label>`;
  const pwField = (name, label, auto = "current-password", hint = "") => `
    <label class="field"><span>${label}</span>
      <div class="pw with-icon">${icon("lock", "sm")}<input class="input" type="password" name="${name}" id="${name}" autocomplete="${auto}" placeholder="${auto === "new-password" ? "At least 8 characters" : "••••••••"}" required>
      <button type="button" class="pw-eye" data-act="togglePw" data-for="${name}" aria-label="Show password">${icon("eye", "sm")}</button></div>
      ${hint ? `<small class="muted">${hint}</small>` : ""}</label>`;
  App.actions.togglePw = ({ for: f }) => { const el = document.getElementById(f); el.type = el.type === "password" ? "text" : "password"; };
  const linkLine = (a, b, href) => `<div class="row small" style="justify-content:center;gap:6px"><span class="muted">${a}</span><a class="link" href="${href}">${b}</a></div>`;

  const demoBox = (roles) => `
    <div class="card col demo-box" style="gap:10px;padding:16px">
      <div class="caps">Demo accounts · one per role</div>
      ${roles.map((r) => `<div class="row"><span class="badge ${DEMO[r].tone}">${DEMO[r].label}</span>
        <span class="grow small"><b>${DEMO[r].email}</b> · ${DEMO[r].password}${r === "superadmin" ? ` · 2FA ${S.DEMO_2FA}` : ""}</span>
        <button type="button" class="btn sm outline" data-act="fillDemo" data-r="${r}">Use</button></div>`).join("")}
    </div>`;
  App.actions.fillDemo = ({ r }) => {
    const f = document.querySelector("form[data-form=signin]");
    f.email.value = DEMO[r].email; f.password.value = DEMO[r].password; f.querySelector("button.btn.block").focus();
  };

  // =========================================================
  // Entry page (centred hero)
  // =========================================================
  if (!ADMIN_AREA) {
    App.route("/welcome", null, () => {
      if (S.me()) { location.replace(App.homeFor(S.me())); return ""; }
      const shops = S.data.shops.filter((s) => s.status === "active").length;
      return `
      <div class="entry" data-title="Welcome · Florist">
        ${art("peony")}
        <header>${App.logo("#/welcome")}
          <div class="row"><button class="btn outline sm guest-top" data-act="browseGuest" style="min-height:44px">Browse as guest</button>
          <button class="btn outline sm" style="min-height:44px" data-act="lang">${icon("globe", "sm")}EN / RU</button></div></header>
        <section class="hero-copy">
          <span class="badge pink" style="align-self:center;background:#fff">${icon("flower", "xs")}Welcome to Florist market</span>
          <h1 class="display" style="align-self:center">Flowers from local shops, in one order</h1>
          <p class="muted" style="margin:0;font-size:clamp(15px,1.6vw,19px)">Sign in or create an account. We open the right space for you.</p>
          <div class="row actions" style="justify-content:center;gap:14px;margin-top:6px">
            <a class="btn lg" href="#/login">Sign in</a>
            <a class="btn lg outline" href="#/register">Create account</a>
          </div>
          <button class="link show-m" data-act="browseGuest" style="text-decoration:underline;align-self:center;font-size:15px">Browse as guest</button>
          <div class="perks"><span>${icon("store", "sm")}${shops}+ local shops</span><span>${icon("truck", "sm")}One courier for every shop</span><span>${icon("sparkle", "sm")}Custom bouquets</span></div>
        </section>
        <footer><a href="#/welcome">Terms</a><a href="#/welcome">Privacy</a><a href="#/welcome">Help</a><span>© 2026 Florist</span></footer>
      </div>`;
    });
    App.actions.browseGuest = () => { sessionStorage.setItem("florist.browse", "1"); App.go("#/"); };
    App.actions.lang = () => toast("Russian translation is coming soon", "globe");
  }

  // =========================================================
  // Shared sign-in (every role)
  // =========================================================
  App.route("/login", null, () => {
    if (S.me()) { location.replace(App.homeFor(S.me())); return ""; }
    const next = location.hash.includes("next=") ? "?" + location.hash.split("?")[1] : "";
    return layout("Sign in", `
      <div><h1 class="h1">Welcome back</h1>
      <p class="muted" style="margin:8px 0 0;font-size:16px">${ADMIN_AREA ? "Admin panel. Staff accounts are created by the Super Admin; 2FA is required." : "One sign-in for customers, sellers and admins."}</p></div>
      <form data-form="signin" class="col" style="gap:16px">
        ${field("email", ADMIN_AREA ? "Work email" : "Email", { type: "email", ic: "mail", auto: "email", ph: "you@example.com" })}
        ${pwField("password", "Password")}
        <div class="row between"><label class="row small"><input type="checkbox" name="remember" checked style="width:18px;height:18px">Keep me signed in</label><a class="link small" href="#/forgot">Forgot password?</a></div>
        <button class="btn block lg">Sign in</button>
      </form>
      ${ADMIN_AREA ? "" : `${linkLine("New here?", "Create an account", "#/register" + next)}
      <div class="or">or</div>
      <button class="btn outline block" data-act="browseGuest">Continue as guest</button>`}
      <div class="annot"><b>${icon("info", "sm")}After “Sign in”</b><span>We look up the account’s role and open its own space: Customer → home · Seller → shop dashboard · Admin → 2FA code, then the admin panel. 5 failed attempts lock the account for 15 minutes.</span></div>
      ${demoBox(ADMIN_AREA ? ["superadmin"] : ["customer", "florist", "superadmin"])}`,
      { kind: ADMIN_AREA ? "lily" : "roses", quote: ADMIN_AREA ? "Keep the marketplace safe and fair." : undefined, by: ADMIN_AREA ? "Admin panel · staff only" : undefined, backHref: ADMIN_AREA ? "#/login" : "#/welcome" });
  });
  App.forms.signin = async ({ email, password }) => {
    const next = nextHash(); // read before sign-in re-renders the page
    const r = await S.login(email, password, AREA);
    if (r.needs2FA) return App.go("#/2fa");
    sessionStorage.removeItem("florist.browse");
    toast(`Signed in as ${r.user.name}`);
    App.go((r.user.role === "customer" && next) || App.homeFor(r.user));
  };
  App.route("/admin/login", null, () => { location.replace("#/login"); return ""; });

  // =========================================================
  // Create account: buy / sell switch
  // =========================================================
  const accountSwitch = (sell) => `
    <div class="seg" role="group" aria-label="Account type">
      <a href="#/register" class="${sell ? "" : "on"}" aria-current="${sell ? "false" : "page"}">${icon("bag", "sm")}I want to buy flowers</a>
      <a href="#/register/seller" class="${sell ? "on" : ""}" aria-current="${sell ? "page" : "false"}">${icon("store", "sm")}I want to sell flowers</a>
    </div>`;

  if (!ADMIN_AREA) {
    const buyer = () => layout("Create account", `
      <h1 class="h1">Create your account</h1>
      ${accountSwitch(false)}
      <form data-form="registerCustomer" class="col" style="gap:16px">
        ${field("name", "Full name", { ic: "user", auto: "name", ph: "Anna Petrova" })}
        <div class="row top collapse-m" style="gap:12px"><div class="grow">${field("email", "Email", { type: "email", ic: "mail", auto: "email", ph: "you@example.com" })}</div>
          <div class="grow">${field("phone", "Phone", { type: "tel", ic: "phone", auto: "tel", ph: "+7 900 000-00-00", req: false })}</div></div>
        ${field("address", "Delivery address (optional)", { ic: "pin", auto: "street-address", ph: "Street, house, apartment", req: false })}
        ${pwField("password", "Password", "new-password", "Letters and numbers, at least 8 characters.")}
        ${pwField("password2", "Repeat password", "new-password")}
        <label class="row small top"><input type="checkbox" name="terms" style="width:20px;height:20px;flex:none">I accept the terms of use and the privacy policy.</label>
        <button class="btn block lg">Create account</button>
      </form>
      ${linkLine("Already have an account?", "Sign in", "#/login")}`, { kind: "peony", quote: "“Same-day peonies from the shop around the corner.”", by: "Florist · flowers from local shops" });
    App.route("/register", null, buyer);
    App.route("/register/customer", null, buyer);
    App.forms.registerCustomer = async (f) => {
      const next = nextHash();
      const u = await S.register({ ...f, role: "customer", terms: !!f.terms });
      sessionStorage.removeItem("florist.browse");
      toast(`Welcome, ${u.name.split(" ")[0]}!`);
      App.go(next || "#/");
    };

    // ---- seller: 3 steps ----
    const STEPS = ["Account", "Shop", "Verification"];
    const QUOTES = ["“Open your shop in 5 minutes and start selling today.”", "“Customers see your shop the moment you finish.”", "“Documents are checked later — your shop is live right away.”"];
    App.route("/register/seller", null, () => {
      const st = (App.view.reg ||= { step: 0, f: { openFrom: 9, openTo: 21 }, docs: [] });
      const f = st.f;
      const v = (k) => f[k] ?? "";
      const hours = (name, from, sel) => `<label class="field grow"><span>${name === "openFrom" ? "Opens at" : "Closes at"}</span><select class="select" name="${name}">${Array.from({ length: 24 }, (_, h) => h + from).map((h) => `<option value="${h}" ${+sel === h ? "selected" : ""}>${String(h).padStart(2, "0")}:00</option>`).join("")}</select></label>`;
      const bodies = [
        `${field("name", "Your full name", { ic: "user", auto: "name", ph: "Irina Sokolova", val: v("name") })}
         <div class="row top collapse-m" style="gap:12px"><div class="grow">${field("email", "Email", { type: "email", ic: "mail", auto: "email", ph: "shop@example.com", val: v("email") })}</div>
           <div class="grow">${field("phone", "Phone", { type: "tel", ic: "phone", auto: "tel", ph: "+7 900 000-00-00", val: v("phone") })}</div></div>
         ${pwField("password", "Password", "new-password", "Letters and numbers, at least 8 characters.")}
         ${pwField("password2", "Repeat password", "new-password")}`,
        `${field("shopName", "Shop name", { ic: "store", ph: "Bloom Studio", val: v("shopName") })}
         ${field("shopAddress", "Shop address", { ic: "pin", ph: "Street, house", val: v("shopAddress") })}
         <div class="row top" style="gap:12px">${hours("openFrom", 0, f.openFrom)}${hours("openTo", 1, f.openTo)}</div>
         <label class="field"><span>About your shop (optional)</span><textarea class="textarea" name="about" placeholder="What makes your bouquets special?">${esc(v("about"))}</textarea></label>
         <span class="small muted">Each seller account has exactly one shop.</span>`,
        `<label class="dropzone"><input type="file" name="docs" multiple accept=".pdf,image/*" data-change="regDocs"><span class="ring">${icon("upload")}</span><b>Drop files or browse</b><span class="small muted">Business registration, ID document, shop lease · PDF or photos</span></label>
         ${st.docs.length ? `<div class="col" style="gap:8px">${st.docs.map((d, i) => `<div class="row card" style="padding:12px 14px"><span class="icon-tile rose" style="width:40px;height:40px;border-radius:10px">${icon("doc", "sm")}</span><span class="grow"><b class="small">${esc(d)}</b><br><span class="small muted">Uploaded</span></span><button type="button" class="icon-btn" style="width:34px;height:34px;border:0" data-act="regDocDel" data-i="${i}" aria-label="Remove ${esc(d)}">${icon("x", "xs")}</button></div>`).join("")}</div>` : ""}
         <div class="notice lime">${icon("check", "sm")}<span>Your shop goes live right after sign-up. Admins review documents later.</span></div>
         <label class="row small top"><input type="checkbox" name="terms" ${f.terms ? "checked" : ""} style="width:20px;height:20px;flex:none">I accept the seller terms, commission and privacy policy.</label>`,
      ];
      const titles = ["Open your flower shop", "Tell us about your shop", "Verification"];
      return layout("Seller sign-up", `
        <h1 class="h1">${titles[st.step]}</h1>
        ${st.step === 0 ? accountSwitch(true) : ""}
        <ol class="stepper-bar" aria-label="Steps">${STEPS.map((x, i) => `<li class="${i < st.step ? "done" : i === st.step ? "now" : ""}"><span>${i < st.step ? icon("check", "xs") : i + 1}</span>${x}</li>`).join("")}</ol>
        <form data-form="registerSeller" id="sellerForm" class="col" style="gap:16px">
          ${bodies[st.step]}
          <div class="row" style="gap:12px">${st.step ? `<button type="button" class="btn outline lg" data-act="regBack">Back</button>` : ""}<button class="btn grow lg">${st.step < 2 ? "Continue" : "Open my shop"}</button></div>
        </form>
        ${linkLine("Already have an account?", "Sign in", "#/login")}`, { kind: "mix", quote: QUOTES[st.step], by: "Florist for florists" });
    });
    const keepSeller = () => {
      const el = document.getElementById("sellerForm"); if (!el) return;
      const fd = Object.fromEntries(new FormData(el)); delete fd.docs;
      if (el.terms) fd.terms = el.terms.checked;
      Object.assign(App.view.reg.f, fd);
    };
    App.actions.regBack = () => { keepSeller(); App.view.reg.step--; App.render(); };
    App.actions.regDocs = (_, el) => { keepSeller(); App.view.reg.docs.push(...[...el.files].map((x) => x.name)); App.render(); };
    App.actions.regDocDel = ({ i }) => { keepSeller(); App.view.reg.docs.splice(+i, 1); App.render(); };
    App.forms.registerSeller = async () => {
      keepSeller();
      const st = App.view.reg; const f = st.f;
      if (st.step === 0) {
        if (!f.name?.trim() || !f.email?.trim() || !f.phone?.trim()) throw new Error("Fill in your name, email and phone");
        if (S.data.users.some((u) => u.email.toLowerCase() === f.email.trim().toLowerCase())) throw new Error("An account with this email already exists. Each email can have only one role.");
        if ((f.password || "").length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) throw new Error("Use at least 8 characters with letters and numbers");
        if (f.password !== f.password2) throw new Error("Passwords don't match");
        st.step = 1; return App.render();
      }
      if (st.step === 1) {
        if (!f.shopName?.trim() || !f.shopAddress?.trim()) throw new Error("Enter the shop name and address");
        if (+f.openFrom >= +f.openTo) throw new Error("Closing time must be after opening time");
        st.step = 2; return App.render();
      }
      const u = await S.register({ ...f, role: "florist", docs: st.docs, terms: !!f.terms });
      App.view.reg = null;
      sessionStorage.removeItem("florist.browse");
      toast("Your shop is live!");
      App.go("#/florist");
      return u;
    };
  } else {
    App.route("/register", null, () => { location.replace("#/login"); return ""; });
  }

  // =========================================================
  // Password recovery (shared)
  // =========================================================
  App.route("/forgot", null, () => layout("Reset password", `
    <h1 class="h1">Forgot your password?</h1>
    <p class="muted" style="margin:0;font-size:16px">Enter your email. If an account exists, we send a single-use link.</p>
    <form data-form="forgot" class="col" style="gap:16px">
      ${field("email", "Email", { type: "email", ic: "mail", auto: "email", ph: "you@example.com" })}
      <button class="btn block lg">Send reset link</button>
    </form>
    <div id="resetSent"></div>
    ${linkLine("Remembered it?", "Back to sign in", "#/login")}`, { kind: "tulip", quote: "“Forgot your password? It happens to the best of us.”", by: "We will send you a single-use link.", backHref: "#/login" }));
  App.forms.forgot = ({ email }) => {
    const token = S.requestReset(email);
    document.getElementById("resetSent").innerHTML = `
      <div class="notice lime">${icon("mail", "sm")}<span><b>Check your inbox.</b> If an account exists for ${esc(email)}, a link is on its way. It works once and expires in 30 minutes.</span></div>
      ${token ? `<div class="card col demo-box" style="margin-top:10px;padding:16px"><span class="caps">Demo inbox</span><span class="small">In the real app this link arrives by email.</span><a class="btn sm" href="#/reset/${token}">Open reset link</a></div>` : ""}`;
  };
  App.route("/reset/:token", null, ({ params }) => layout("New password", S.resetValid(params.token) ? `
    <h1 class="h1">Set a new password</h1><p class="muted" style="margin:0;font-size:16px">This link works once.</p>
    <form data-form="reset" class="col" style="gap:16px"><input type="hidden" name="token" value="${esc(params.token)}">
      ${pwField("password", "New password", "new-password", "Letters and numbers, at least 8 characters.")}
      ${pwField("password2", "Repeat new password", "new-password")}
      <button class="btn block lg">Save password</button></form>` : `
    <h1 class="h1">This link doesn’t work</h1>
    <div class="notice red">${icon("info", "sm")}<span>It was already used or has expired.</span></div>
    <a class="btn block lg" href="#/forgot">Request a new link</a>`, { kind: "mix", quote: "“A fresh start — and fresh flowers.”", by: "Florist", backHref: "#/login" }));
  App.forms.reset = async ({ token, password, password2 }) => {
    await S.resetPassword(token, password, password2);
    toast("Password changed. Sign in with the new one.");
    App.go("#/login");
  };
  ["forgot", "reset/:token"].forEach((p) => App.route("/admin/" + p, null, ({ params }) => { location.replace(p === "forgot" ? "#/forgot" : "#/reset/" + params.token); return ""; }));

  // =========================================================
  // Admin 2FA (after the shared sign-in)
  // =========================================================
  const twoFA = () => {
    const u = S.pending2FA();
    if (!u) { location.replace("#/login"); return ""; }
    return layout("Two-factor authentication", `
      <span class="icon-tile">${icon("shield", "lg")}</span>
      <h1 class="h1">${u.twoFA ? "Enter your 2FA code" : "Set up two-factor authentication"}</h1>
      <p class="muted" style="margin:0;font-size:16px">${u.twoFA ? `Open your authenticator app and enter the 6-digit code for ${esc(u.email)}.` : "This is your first sign-in. Add Florist Admin to your authenticator app, then enter the 6-digit code it shows."}</p>
      <form data-form="admin2fa" class="col" style="gap:16px">
        <label class="field"><span>6-digit code</span><input class="input otp" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required placeholder="••••••"></label>
        <button class="btn block lg">Verify and sign in</button>
      </form>
      <div class="card row" style="padding:16px;gap:12px"><span class="icon-tile" style="width:40px;height:40px;border-radius:10px">${icon("qr", "sm")}</span><span class="grow small"><b>First sign-in?</b><br><span class="muted">We show a QR code to connect your authenticator app first.</span></span></div>
      <div class="card demo-box small" style="padding:14px"><b>Demo:</b> the code is <b>${S.DEMO_2FA}</b>.</div>
      ${linkLine("Wrong account?", "Use another account", "#/logout")}`, { kind: "lily", quote: "Admin panel", by: "Staff only. Accounts are created by the Super Admin.", backHref: "#/login" });
  };
  App.route("/2fa", null, twoFA);
  App.route("/admin/2fa", null, () => { location.replace("#/2fa"); return ""; });
  App.forms.admin2fa = ({ code }) => { const u = S.verify2FA(code); sessionStorage.removeItem("florist.browse"); toast(`Welcome, ${u.name.split(" ")[0]}`); App.go("#/admin"); };
})();
