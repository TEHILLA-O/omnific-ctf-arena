function page(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <style>
    :root { color-scheme: dark; }
    body { margin: 0; font-family: Georgia, "Noto Serif", serif; background: #101612; color: #e7efe6; }
    main { max-width: 720px; margin: 0 auto; padding: 28px 20px 48px; }
    h1 { font-weight: 500; letter-spacing: 0.02em; }
    a { color: #e0c36a; }
    code, pre, textarea, input { font-family: "JetBrains Mono", ui-monospace, monospace; }
    pre, .panel { background: #18211c; border: 1px solid #2c3b32; padding: 14px; overflow: auto; }
    pre { white-space: pre-wrap; word-break: break-all; }
    label { display: block; margin: 12px 0 6px; }
    input, button { font: inherit; padding: 8px 10px; }
    button { background: #c4a24a; color: #14110a; border: 0; cursor: pointer; }
    .muted { color: #9aab9d; }
    table { width: 100%; border-collapse: collapse; }
    td, th { border-bottom: 1px solid #2c3b32; text-align: left; padding: 8px 4px; }
  </style>
</head>
<body>
  <main>
    ${body}
  </main>
</body>
</html>`;
}

export const labPages = {
  sourceNotes() {
    return page(
      "Omnific briefing",
      `<h1>Trainee briefing</h1>
      <p>Welcome to the Omnific range. Read the posted notice, then continue to the next desk.</p>
      <div class="panel"><p>Notice: flags stay inside this arena. Do not test live systems.</p></div>
      <!-- Range note for careful readers: OMNIFIC{view_the_source} -->
      <p class="muted">End of briefing.</p>`,
    );
  },

  guestPass(role) {
    const isAdmin = role === "admin";
    const desk = isAdmin
      ? `<div class="panel"><p>Admin desk unlocked.</p><p>Flag: OMNIFIC{cookie_role_admin}</p></div>`
      : `<div class="panel"><p>You are signed in as a guest. The admin desk stays closed.</p></div>`;
    return page(
      "Guest portal",
      `<h1>Guest portal</h1>
      <p>Current role cookie: <code>${escapeHtml(role || "guest")}</code></p>
      ${desk}`,
    );
  },

  badgeLookup() {
    return page(
      "Badge lookup",
      `<h1>Badge lookup</h1>
      <p>Your assigned badge is 1042.</p>
      <div class="panel" id="result">Loading badge 1042…</div>
      <script>
        const id = new URLSearchParams(location.search).get("id") || "1042";
        fetch("/lab/badge-lookup/record?id=" + encodeURIComponent(id))
          .then((res) => res.json())
          .then((data) => {
            document.getElementById("result").textContent = JSON.stringify(data, null, 2);
          });
      </script>`,
    );
  },

  staffLogin(result) {
    const message = result
      ? `<div class="panel"><p>${escapeHtml(result.message)}</p>${
          result.flag ? `<p>Flag: ${escapeHtml(result.flag)}</p>` : ""
        }</div>`
      : "";
    return page(
      "Staff login",
      `<h1>Staff login</h1>
      <p class="muted">Sandbox only. This form talks to a simulated lookup inside the arena.</p>
      <form method="post" action="/lab/staff-login">
        <label for="username">Username</label>
        <input id="username" name="username" autocomplete="off">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="off">
        <p><button type="submit">Enter desk</button></p>
      </form>
      ${message}`,
    );
  },

  parcelLabel() {
    return page(
      "Parcel label",
      `<h1>Parcel label</h1>
      <p>Decode this Base64 label:</p>
      <pre>T01OSUZJQ3tiYXNlNjRfaXNfZW5jb2Rpbmd9</pre>`,
    );
  },

  shiftNote() {
    return page(
      "Shift note",
      `<h1>Shift note</h1>
      <p>This note was shifted by thirteen places:</p>
      <pre>BZAVSVP{guvegrra_cynprf}</pre>`,
    );
  },

  repeatingMask() {
    return page(
      "Repeating mask",
      `<h1>Repeating mask</h1>
      <p>Key: HAND</p>
      <p>Ciphertext in hex:</p>
      <pre>070c000d0e080d3f302e3c1b3f283a2c172a2b3d17292f2a2c3c</pre>`,
    );
  },

  badgePhoto() {
    return page(
      "Badge photo",
      `<h1>Badge photo</h1>
      <p>Download the image and inspect the bytes.</p>
      <p><a href="/lab/badge-photo/badge.png">Download badge.png</a></p>
      <p><img src="/lab/badge-photo/badge.png" alt="Training badge" width="320" height="200"></p>`,
    );
  },

  nightLog() {
    return page(
      "Night log",
      `<h1>Night log</h1>
      <p>Download the access log from last night and look for the odd request.</p>
      <p><a href="/lab/night-log/access.log">Download access.log</a></p>`,
    );
  },

  directoryHome() {
    return page(
      "Omnific directory",
      `<h1>Omnific public directory</h1>
      <p>Fictional staff listings for training. Nothing here is a real organization record.</p>
      <ul>
        <li>Reception desk</li>
        <li>Range operations</li>
        <li>Visitor briefings</li>
      </ul>
      <p class="muted">Crawler policy: <a href="/lab/public-directory/robots.txt">robots.txt</a></p>`,
    );
  },

  directoryRobots() {
    return "User-agent: *\nDisallow: /lab/public-directory/internal-brief\n";
  },

  directoryBrief() {
    return page(
      "Internal brief",
      `<h1>Internal brief</h1>
      <p>This path was listed as disallowed for crawlers.</p>
      <p>Flag: OMNIFIC{robots_hide_paths}</p>`,
    );
  },

  conferenceHome() {
    return page(
      "Omnific events",
      `<h1>Omnific events</h1>
      <p>Fictional conference notes for OSINT practice.</p>
      <table>
        <thead><tr><th>Event</th><th>Speaker</th></tr></thead>
        <tbody>
          <tr><td>HarborSec 2026</td><td><a href="/lab/conference-card/mira-solen">Mira Solen</a></td></tr>
          <tr><td>Range Day</td><td>Internal staff only</td></tr>
        </tbody>
      </table>`,
    );
  },

  conferenceCard() {
    return page(
      "Mira Solen",
      `<h1>Mira Solen</h1>
      <p>Training fellow, fictional profile.</p>
      <div class="panel">
        <p>Talk: Reading public pages with care</p>
        <p>City: North Quay</p>
        <p>Recovery phrase: OMNIFIC{public_bio_clue}</p>
      </div>`,
    );
  },
};

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const BADGES = {
  1001: {
    id: 1001,
    name: "Director Hale",
    role: "Range director",
    note: "OMNIFIC{other_badge_record}",
  },
  1042: {
    id: 1042,
    name: "Trainee",
    role: "Guest",
    note: "No private note on this badge.",
  },
  1108: {
    id: 1108,
    name: "Desk clerk",
    role: "Operations",
    note: "Shift ends at 18:00.",
  },
};

export function lookupBadge(id) {
  const numeric = Number.parseInt(String(id), 10);
  if (!Number.isInteger(numeric)) {
    return { error: "Badge id must be a number." };
  }
  return BADGES[numeric] ?? { error: "No badge with that id." };
}

export function simulateStaffLogin(username, password) {
  const user = String(username ?? "");
  const pass = String(password ?? "");
  if (user.length > 80 || pass.length > 80) {
    return { ok: false, message: "Input is too long." };
  }

  const query = `SELECT role FROM staff WHERE username = '${user}' AND password = '${pass}'`;
  const injected = /'\s*or\s+'?1'?\s*=\s*'?1/i.test(query) || /'\s*or\s+1\s*=\s*1/i.test(query);

  if (injected) {
    return {
      ok: true,
      message: "Simulated lookup returned the admin row.",
      flag: "OMNIFIC{quote_breaks_query}",
      query,
    };
  }
  if (user === "trainee" && pass === "range") {
    return { ok: true, message: "Welcome, trainee. No flag on this desk.", query };
  }
  return { ok: false, message: "Login failed.", query };
}
