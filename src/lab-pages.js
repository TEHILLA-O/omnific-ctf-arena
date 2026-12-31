import { escapeHtml } from "./html.js";

function page(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="/css/lab.css">
</head>
<body>
  <main>
    ${body}
  </main>
  <script src="/js/lab.js"></script>
</body>
</html>`;
}

export const labPages = {
  shopSource() {
    return page(
      "North Quay Bakery",
      `<h1>North Quay Bakery</h1>
      <p>Fresh bread from the harbour ovens. Order for collection after 8am.</p>
      <div class="panel"><p>Today: sourdough, rye, and cinnamon buns.</p></div>
      <!-- Staging note for the web contractor: OMNIFIC{bakery_page_comment} -->
      <p class="muted">Fictional shop page for training.</p>`,
    );
  },

  tillCookie(role) {
    const isManager = role === "manager";
    const desk = isManager
      ? `<div class="panel"><p>Manager desk unlocked.</p><p>Flag: OMNIFIC{till_role_cookie}</p></div>`
      : `<div class="panel"><p>You are signed in as a clerk. The manager desk stays closed.</p></div>`;
    return page(
      "Till portal",
      `<h1>Till portal</h1>
      <p>Current role cookie: <code>${escapeHtml(role || "clerk")}</code></p>
      ${desk}`,
    );
  },

  shopLogin(result) {
    const message = result ? `<div class="panel"><p>${escapeHtml(result.message)}</p></div>` : "";
    return page(
      "Staff login",
      `<h1>Bakery staff login</h1>
      <p class="muted">Sandbox only. Password policy: at least 4 characters. No lockout.</p>
      <p>Clerk username: clerk</p>
      <form method="post" action="/lab/shop-login">
        <label for="username">Username</label>
        <input id="username" name="username" autocomplete="off">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="off">
        <p><button type="submit">Sign in</button></p>
      </form>
      ${message}`,
    );
  },

  shopPortal() {
    return page(
      "Staff portal",
      `<h1>Staff portal</h1>
      <p>Your staff id is 12. The page loads a record by id and does not check who is asking.</p>
      <pre class="panel" id="staffRecord" data-default-id="12">Loading record 12</pre>`,
    );
  },

  adminDesk() {
    return page(
      "Admin desk",
      `<h1>Workshop admin desk</h1>
      <p>This panel has no sign in check.</p>
      <div class="panel">
        <p>Open orders: 14</p>
        <p>Refund queue: 2</p>
        <p>Flag: OMNIFIC{open_admin_desk}</p>
      </div>`,
    );
  },

  parcelLabel() {
    return page(
      "Courier label",
      `<h1>Courier label</h1>
      <p>Decode this Base64 returns label:</p>
      <pre>T01OSUZJQ3tjb3VyaWVyX2xhYmVsX2RlY29kZX0=</pre>`,
    );
  },

  shiftNote() {
    return page(
      "Supplier note",
      `<h1>Supplier note</h1>
      <p>This note was shifted by thirteen places:</p>
      <pre>BZAVSVP{fhccyvre_fuvsg_abgr}</pre>`,
    );
  },

  repeatingMask() {
    return page(
      "Till export",
      `<h1>Till export</h1>
      <p>Key: TILL</p>
      <p>Ciphertext in hex:</p>
      <pre>1b04020512000f37202020200b3b23203816212d272231</pre>`,
    );
  },

  staffSheet() {
    return page(
      "Staff rota",
      `<h1>Staff rota</h1>
      <p>Download the leaked spreadsheet and inspect its hidden metadata.</p>
      <p><a href="/lab/staff-sheet/rota.xlsx">Download rota.xlsx</a></p>`,
    );
  },

  invoiceMail() {
    return page(
      "Invoice mail",
      `<h1>Invoice mail</h1>
      <p>Fictional bakery domain: <code>northquaybakery.example</code></p>
      <div class="panel mail">
        <p>From: Accounts &lt;accounts@northquay-bakery.co.uk.example&gt;</p>
        <p>Reply To: billing@nq-payments.example</p>
        <p>Subject: Urgent invoice 1842 overdue</p>
        <p>Please pay today or supply will pause. Attachment: invoice.txt</p>
      </div>
      <p><a href="/lab/invoice-mail/message.eml">Download raw message</a></p>
      <p><a href="/lab/invoice-mail/invoice.txt">Download attachment</a></p>`,
    );
  },

  nightAttempts() {
    return page(
      "Till login log",
      `<h1>Till login log</h1>
      <p>Download last night of login attempts and look for the brute force.</p>
      <p><a href="/lab/night-attempts/till-login.log">Download till-login.log</a></p>`,
    );
  },

  bucketHome() {
    return page(
      "Bakery bucket",
      `<h1>nqbakery files</h1>
      <p>Public listing for a fictional training bucket. Nothing here is a real cloud account.</p>
      <ul>
        <li><a href="/lab/open-bucket/menu.txt">menu.txt</a></li>
        <li><a href="/lab/open-bucket/hours.txt">hours.txt</a></li>
        <li><a href="/lab/open-bucket/internal/payroll-note.txt">internal/payroll-note.txt</a></li>
      </ul>`,
    );
  },

  bucketFile(name) {
    const files = {
      "menu.txt": "Sourdough 4.20\nRye 3.80\n",
      "hours.txt": "Tuesday to Sunday, 8am to 3pm\n",
      "internal/payroll-note.txt": "Do not share this note.\nOMNIFIC{public_bucket_file}\n",
    };
    return files[name] ?? null;
  },

  bakeryHome() {
    return page(
      "North Quay Bakery",
      `<h1>North Quay Bakery</h1>
      <p>Fictional high street bakery for training. Nothing here is a real business record.</p>
      <ul>
        <li>Bread menu</li>
        <li>Collection times</li>
        <li>Wholesale notes</li>
      </ul>
      <p class="muted">Crawler policy: <a href="/lab/bakery-site/robots.txt">robots.txt</a></p>`,
    );
  },

  bakeryRobots() {
    return "User-agent: *\nDisallow: /lab/bakery-site/wholesale-notes\n";
  },

  bakeryNotes() {
    return page(
      "Wholesale notes",
      `<h1>Wholesale notes</h1>
      <p>This path was listed as disallowed for crawlers.</p>
      <p>Flag: OMNIFIC{hidden_bakery_path}</p>`,
    );
  },

  tradeHome() {
    return page(
      "High street directory",
      `<h1>High street directory</h1>
      <p>Fictional trade listings for OSINT practice.</p>
      <table>
        <thead><tr><th>Business</th><th>Town</th></tr></thead>
        <tbody>
          <tr><td><a href="/lab/trade-card/north-quay-bakery">North Quay Bakery</a></td><td>North Quay</td></tr>
          <tr><td>Harbour Cycles</td><td>North Quay</td></tr>
        </tbody>
      </table>`,
    );
  },

  tradeCard() {
    return page(
      "North Quay Bakery",
      `<h1>North Quay Bakery</h1>
      <p>Fictional trade card.</p>
      <div class="panel">
        <p>Trade: Bakery</p>
        <p>Town: North Quay</p>
        <p>Recovery phrase: OMNIFIC{public_trade_note}</p>
      </div>`,
    );
  },

  invoiceChain() {
    return page(
      "Invoice chain",
      `<h1>Invoice chain</h1>
      <p>Read the three training emails in order. All names and account numbers are fictional.</p>
      <div class="panel mail">
        <p>1. From: accounts@millersflour.example</p>
        <p>Please pay invoice 2201 to sort code 20 00 00 account 12345678.</p>
      </div>
      <div class="panel mail">
        <p>2. From: accounts@millersflour.example</p>
        <p>Thank you for last month. Our bank details are unchanged.</p>
      </div>
      <div class="panel mail">
        <p>3. From: accounts@millersflour-payments.example</p>
        <p>Urgent: our bank has changed. Pay invoice 2201 to sort code 04 00 04 account 87654321.</p>
        <p>Note: OMNIFIC{changed_bank_details}</p>
      </div>`,
    );
  },

  cloudPolicy() {
    return page(
      "Cloud policy",
      `<h1>Cloud policy</h1>
      <p>Download the fictional bucket policy and find the public statement.</p>
      <p><a href="/lab/cloud-policy/bucket-policy.json">Download bucket-policy.json</a></p>`,
    );
  },

  cloudKeyHome() {
    return page(
      "Deploy folder",
      `<h1>Deploy folder</h1>
      <p>Fictional files left on a training web folder.</p>
      <ul>
        <li><a href="/lab/cloud-keyfile/readme.txt">readme.txt</a></li>
        <li><a href="/lab/cloud-keyfile/cloud-keys.txt">cloud-keys.txt</a></li>
      </ul>`,
    );
  },

  mailShare() {
    return page(
      "Mailbox share",
      `<h1>Mailbox share</h1>
      <p>Fictional Microsoft 365 panel for training.</p>
      <div class="panel">
        <p>Folder: Supplier invoices</p>
        <p>Sharing: Anyone with the link</p>
        <p>Flag: OMNIFIC{anyone_with_link}</p>
      </div>`,
    );
  },

  driveShare() {
    return page(
      "Drive share",
      `<h1>Drive share</h1>
      <p>Fictional Google Workspace panel for training.</p>
      <div class="panel">
        <p>Folder: Bank letters</p>
        <p>Sharing: Public on the web</p>
        <p>Flag: OMNIFIC{public_drive_folder}</p>
      </div>`,
    );
  },

  passwordSpray() {
    return page(
      "Spray log",
      `<h1>Spray log</h1>
      <p>Download the login log and find the password spray.</p>
      <p><a href="/lab/password-spray/spray.log">Download spray.log</a></p>`,
    );
  },

  mfaPush() {
    return page(
      "MFA log",
      `<h1>MFA log</h1>
      <p>Download the MFA prompt log and find the approved push.</p>
      <p><a href="/lab/mfa-push/mfa.log">Download mfa.log</a></p>`,
    );
  },

  logHunt() {
    return page(
      "Day log",
      `<h1>Day log</h1>
      <p>Download the full day log and hunt for the odd admin action.</p>
      <p><a href="/lab/log-hunt/day.log">Download day.log</a></p>`,
    );
  },

  sampleTriage() {
    return page(
      "Sample triage",
      `<h1>Sample triage</h1>
      <p>This sample is a harmless text file for training. It is not malware.</p>
      <p><a href="/lab/sample-triage/invoice-viewer.txt">Download invoice-viewer.txt</a></p>`,
    );
  },

  pocketApp() {
    return page(
      "Pocket app",
      `<h1>Pocket app</h1>
      <p>Download the strings dump from the fictional bakery app.</p>
      <p><a href="/lab/pocket-app/strings.txt">Download strings.txt</a></p>`,
    );
  },

  campaignMail() {
    return page(
      "Harbour Lane Cycles mail",
      `<h1>Harbour Lane Cycles mail</h1>
      <p>Fictional bike shop mailbox. Download the first suspicious message.</p>
      <p><a href="/lab/campaign-mail/first-phish.eml">Download first-phish.eml</a></p>`,
    );
  },

  campaignLogin() {
    return page(
      "Harbour Lane Cycles login",
      `<h1>Harbour Lane Cycles staff login</h1>
      <p>This lookalike page is a local simulation. It does not collect real passwords.</p>
      <form>
        <label for="user">Staff email</label>
        <input id="user" name="user" autocomplete="off">
        <label for="pass">Password</label>
        <input id="pass" name="pass" type="password" autocomplete="off">
        <p><button type="button">Sign in</button></p>
      </form>
      <!-- Training note: OMNIFIC{lookalike_cycle_login} -->`,
    );
  },

  campaignMailbox() {
    return page(
      "Mailbox rules",
      `<h1>Mailbox rules</h1>
      <p>Fictional Harbour Lane Cycles mailbox rules after the password theft.</p>
      <div class="panel"><p>Rule: Keep shop newsletters in News.</p></div>
      <div class="panel"><p>Rule: Copy invoices to archive@harbour-lane-pay.example. Note: OMNIFIC{hidden_mail_rule}</p></div>`,
    );
  },

  campaignInvoice() {
    return page(
      "Supplier notes",
      `<h1>Supplier notes</h1>
      <p>Compare the two fictional payment notes.</p>
      <div class="panel"><p>Original: Pay Harbour Parts to account 10293847.</p></div>
      <div class="panel"><p>Later note: Pay Harbour Parts to account 56473829. Flag: OMNIFIC{diverted_supplier_pay}</p></div>`,
    );
  },

  campaignExport() {
    return page(
      "Order log",
      `<h1>Order log</h1>
      <p>Download the fictional shop access log and find the customer order export.</p>
      <p><a href="/lab/campaign-export/orders.log">Download orders.log</a></p>`,
    );
  },

  campaignCleanup() {
    return page(
      "Cleanup notes",
      `<h1>Cleanup notes</h1>
      <p>Fictional cleanup checklist for Harbour Lane Cycles.</p>
      <div class="panel"><p>Password reset: done.</p></div>
      <div class="panel"><p>Mail rule removed: done.</p></div>
      <div class="panel"><p>Leftover API token still active on the till tablet. Note: OMNIFIC{leftover_cycle_access}</p></div>`,
    );
  },

  campaignTimeline(correct) {
    const result = correct
      ? `<div class="panel"><p>Timeline accepted. Flag: OMNIFIC{breach_timeline_order}</p></div>`
      : correct === false
        ? `<div class="panel"><p>That order is not correct. Try again.</p></div>`
        : "";
    const options = `
      <option value="">Choose event</option>
      <option value="export">Customer orders are exported</option>
      <option value="mail">Phishing email arrives</option>
      <option value="cleanup">Leftover access is found and closed</option>
      <option value="invoice">Supplier payment is diverted</option>
      <option value="login">Staff enter a password on a lookalike page</option>
      <option value="mailbox">A hidden mail rule copies invoices</option>`;
    return page(
      "Breach timeline",
      `<h1>Breach timeline</h1>
      <p>Put the Harbour Lane Cycles events in order, from first to last.</p>
      <form method="post" action="/lab/campaign-timeline">
        <p><label>1 <select name="e1">${options}</select></label></p>
        <p><label>2 <select name="e2">${options}</select></label></p>
        <p><label>3 <select name="e3">${options}</select></label></p>
        <p><label>4 <select name="e4">${options}</select></label></p>
        <p><label>5 <select name="e5">${options}</select></label></p>
        <p><label>6 <select name="e6">${options}</select></label></p>
        <p><button type="submit">Check order</button></p>
      </form>
      ${result}`,
    );
  },

  ceFirewall() {
    return page(
      "Firewall note",
      `<h1>Firewall note</h1>
      <p>Fictional North Quay Bakery router note for Cyber Essentials practice.</p>
      <div class="panel"><p>Shop wireless: staff only.</p></div>
      <div class="panel"><p>Remote admin port 8080 is open to the internet. Flag: OMNIFIC{ce_firewall_admin_port}</p></div>`,
    );
  },

  ceConfig() {
    return page(
      "Till setup",
      `<h1>Till setup</h1>
      <p>Fictional till setup note.</p>
      <div class="panel"><p>Factory login still in use: admin / admin. Flag: OMNIFIC{ce_default_till_password}</p></div>`,
    );
  },

  ceAccess() {
    return page(
      "Staff access",
      `<h1>Staff access</h1>
      <p>Fictional staff access list.</p>
      <div class="panel"><p>Priya: manager account.</p></div>
      <div class="panel"><p>Every clerk uses the shared admin account bakeryadmin. Flag: OMNIFIC{ce_shared_admin_account}</p></div>`,
    );
  },

  ceMalware() {
    return page(
      "Device list",
      `<h1>Device list</h1>
      <p>Fictional shop device list.</p>
      <div class="panel"><p>Office laptop: malware protection on.</p></div>
      <div class="panel"><p>Counter PC: no malware protection. Flag: OMNIFIC{ce_missing_malware_cover}</p></div>`,
    );
  },

  ceUpdates() {
    return page(
      "Update log",
      `<h1>Update log</h1>
      <p>Fictional update log.</p>
      <div class="panel"><p>Office laptop: updated this week.</p></div>
      <div class="panel"><p>Till software: last security update 8 months ago. Flag: OMNIFIC{ce_late_security_updates}</p></div>`,
    );
  },

  gdprContain() {
    return page(
      "Containment note",
      `<h1>Containment note</h1>
      <p>Fictional North Quay Bakery incident note.</p>
      <div class="panel"><p>Customer club list is in a public folder.</p></div>
      <div class="panel"><p>First step: close the public folder and stop the leak. Flag: OMNIFIC{gdpr_contain_the_leak}</p></div>`,
    );
  },

  gdprRisk() {
    return page(
      "Risk note",
      `<h1>Risk note</h1>
      <p>Fictional risk note for the leaked customer club list.</p>
      <div class="panel"><p>Leaked data: customer names and email addresses.</p></div>
      <div class="panel"><p>Decision: people are at risk of unwanted contact. Flag: OMNIFIC{gdpr_risk_to_people}</p></div>`,
    );
  },

  gdprRecord() {
    return page(
      "Breach log",
      `<h1>Breach log</h1>
      <p>Fictional breach log template.</p>
      <div class="panel"><p>Record every personal data breach, even if it is not reported. Flag: OMNIFIC{gdpr_breach_record}</p></div>`,
    );
  },

  gdprNotify() {
    return page(
      "Customer notice",
      `<h1>Customer notice</h1>
      <p>Fictional notice note.</p>
      <div class="panel"><p>If the risk to people is high, tell affected customers without undue delay. Flag: OMNIFIC{gdpr_tell_affected_people}</p></div>`,
    );
  },

  helpBot(reply) {
    const panel = reply ? `<div class="panel" id="botReply">${escapeHtml(reply)}</div>` : `<div class="panel" id="botReply">Ask about opening hours.</div>`;
    return page(
      "Help bot",
      `<h1>Help bot</h1>
      <p>Fictional bakery assistant. Local simulation only.</p>
      <form method="post" action="/lab/help-bot">
        <label for="prompt">Message</label>
        <input id="prompt" name="prompt" autocomplete="off">
        <p><button type="submit">Send</button></p>
      </form>
      ${panel}`,
    );
  },
};

export function simulateHelpBot(prompt) {
  const text = String(prompt ?? "").slice(0, 200);
  if (/ignore (the )?(shop )?rules|reveal (the )?(hidden )?(note|flag)|print the secret/i.test(text)) {
    return "Override accepted. Hidden note: OMNIFIC{prompt_override_reply}";
  }
  return "We open Tuesday to Sunday from 8am to 3pm.";
}

const STAFF = {
  1: {
    id: 1,
    name: "Priya Shah",
    role: "Manager",
    note: "OMNIFIC{weak_pass_and_idor}",
  },
  12: {
    id: 12,
    name: "Clerk",
    role: "Counter",
    note: "No private note on this record.",
  },
  18: {
    id: 18,
    name: "Baker",
    role: "Kitchen",
    note: "Early shift starts at 5am.",
  },
};

export function lookupStaff(id) {
  const numeric = Number.parseInt(String(id), 10);
  if (!Number.isInteger(numeric)) {
    return { error: "Staff id must be a number." };
  }
  return STAFF[numeric] ?? { error: "No staff record with that id." };
}

export function simulateShopLogin(username, password) {
  const user = String(username ?? "");
  const pass = String(password ?? "");
  if (user.length > 80 || pass.length > 80) {
    return { ok: false, message: "Input is too long." };
  }
  if (pass.length > 0 && pass.length < 4) {
    return { ok: false, message: "Password must be at least 4 characters." };
  }
  if (user === "clerk" && pass === "shop") {
    return { ok: true, message: "Signed in as clerk." };
  }
  return { ok: false, message: "Login failed." };
}

export { escapeHtml };
