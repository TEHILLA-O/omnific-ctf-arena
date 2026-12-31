export const CATEGORIES = [
  "Web",
  "Crypto",
  "Forensics",
  "OSINT",
  "Cloud",
  "Workspace",
  "Identity",
  "Logs",
  "Triage",
  "Mobile",
  "AI",
  "Campaign",
  "Defender",
];

export const CHALLENGES = [
  {
    id: "shop-source",
    title: "Shop Source",
    category: "Web",
    difficulty: "Beginner",
    points: 100,
    summary: "A bakery homepage looks tidy. The page source still holds a leftover note.",
    brief:
      "North Quay Bakery published a new homepage. The visible page has no flag. Open the lab, then read the HTML source and comments. This site exists only inside the arena.",
    hints: [
      "The flag is not drawn on the page. It may still be in the markup.",
      "Use View Source or the browser inspector and read the HTML comments.",
    ],
    impact:
      "A leftover comment can leak internal notes, staging paths, or credentials to anyone who views source.",
    fix: "Remove debug comments before publish. Keep secrets and internal notes off public pages.",
    labPath: "/lab/shop-source",
  },
  {
    id: "till-cookie",
    title: "Till Cookie",
    category: "Web",
    difficulty: "Beginner",
    points: 150,
    summary: "The shop till portal trusts a role cookie that the browser can edit.",
    brief:
      "The till portal greets every visitor as a clerk. The server reads a role cookie and does not sign it. Change that cookie and reload the lab.",
    hints: [
      "Open the browser Application or Storage panel and find cookies for this lab.",
      "The role cookie starts as clerk. The manager desk is looking for a different value.",
    ],
    impact:
      "If a shop trusts a plain role cookie, any visitor can become a manager and see takings or staff data.",
    fix: "Store roles on the server. Sign session cookies and check the role on every request.",
    labPath: "/lab/till-cookie",
  },
  {
    id: "shop-login",
    title: "Shop Login",
    category: "Web",
    difficulty: "Intermediate",
    points: 250,
    summary: "A staff portal allows a weak password and then shows any staff record by id.",
    brief:
      "The bakery staff portal asks for a short password and never locks the account. After you sign in as the clerk, the portal loads a staff record by number and does not check who is asking. This login is simulated and never leaves the arena.",
    hints: [
      "Read the password policy on the login page. Try the clerk account named on that page.",
      "After login, watch the staff id in the address bar and try the manager id.",
    ],
    impact:
      "A weak password lets an outsider into the portal. An unchecked staff id then exposes every colleague record.",
    fix: "Require longer unique passwords, lock accounts after failed attempts, and check that the signed in user may read each record.",
    labPath: "/lab/shop-login",
  },
  {
    id: "admin-desk",
    title: "Admin Desk",
    category: "Web",
    difficulty: "Intermediate",
    points: 200,
    summary: "A fake admin panel is reachable with no sign in at all.",
    brief:
      "The workshop left an admin desk on a guessable path. Open the lab and see whether the panel asks who you are. Stay inside this arena.",
    hints: [
      "Open the lab and read the page. There is no login form.",
      "A missing auth check is the whole bug. The flag is on the open desk.",
    ],
    impact:
      "An open admin panel can expose orders, refunds, and staff tools to the whole internet.",
    fix: "Require a signed in admin session on every admin route. Hide unused panels and deny by default.",
    labPath: "/lab/admin-desk",
  },
  {
    id: "parcel-label",
    title: "Parcel Label",
    category: "Crypto",
    difficulty: "Beginner",
    points: 100,
    summary: "A courier label is encoded, not encrypted.",
    brief:
      "A returns label from the bakery uses Base64. Decode it with a local tool or the browser console. Encoding is reversible and is not a secret.",
    hints: [
      "Base64 strings often end with padding equals signs.",
      "In the browser console you can run atob on the label text.",
    ],
    impact:
      "Staff sometimes paste encoded text into email and treat it as hidden. Anyone can reverse Base64.",
    fix: "Do not use encoding as protection. Keep secrets in a password manager or encrypted store.",
    labPath: "/lab/parcel-label",
  },
  {
    id: "shift-note",
    title: "Shift Note",
    category: "Crypto",
    difficulty: "Beginner",
    points: 125,
    summary: "A supplier note was shifted by a fixed number of letters.",
    brief:
      "The note uses a Caesar shift of thirteen places, also called ROT13. Letters wrap around the alphabet. Digits and braces stay the same.",
    hints: [
      "ROT13 is its own inverse. Applying it twice returns the original text.",
      "Decode the note locally. Do not send it to an outside website.",
    ],
    impact:
      "A shifted note is still readable. It does not protect supplier prices or bank details.",
    fix: "Use real encryption when a message must stay private, and share keys out of band.",
    labPath: "/lab/shift-note",
  },
  {
    id: "repeating-mask",
    title: "Repeating Mask",
    category: "Crypto",
    difficulty: "Intermediate",
    points: 225,
    summary: "A till export was mixed with a short repeating key.",
    brief:
      "The lab shows a hex ciphertext and tells you the key is the word TILL. XOR each byte with the matching key byte, repeating the key as needed.",
    hints: [
      "XOR is reversible: ciphertext XOR key restores the plaintext.",
      "Convert the hex to bytes first, then XOR with T I L L in a loop.",
    ],
    impact:
      "A short repeating key is easy to reverse once the key leaks in a note or filename.",
    fix: "Use a vetted cipher with a long random key. Do not invent a home made XOR scheme for business files.",
    labPath: "/lab/repeating-mask",
  },
  {
    id: "staff-sheet",
    title: "Staff Sheet",
    category: "Forensics",
    difficulty: "Beginner",
    points: 150,
    summary: "A leaked staff spreadsheet still carries hidden document metadata.",
    brief:
      "The bakery shared a rota spreadsheet. The visible cells look ordinary. Download the file and inspect its document properties. All names in the sheet are fictional.",
    hints: [
      "Spreadsheet files are zip archives. You can rename a copy to zip and open it.",
      "Read docProps/core.xml and look at the author or description fields.",
    ],
    impact:
      "Metadata can reveal staff names, machine names, or internal notes after a file is emailed.",
    fix: "Strip document properties before sharing. Export a clean copy and check it before it leaves the business.",
    labPath: "/lab/staff-sheet",
  },
  {
    id: "invoice-mail",
    title: "Invoice Mail",
    category: "Forensics",
    difficulty: "Beginner",
    points: 175,
    summary: "A phishing invoice uses a lookalike domain and a quiet attachment.",
    brief:
      "The bakery inbox received an urgent invoice. Read the headers, compare the sender domain with the real bakery domain, and open the attachment. Do not visit any real mail system. This message is a training sample.",
    hints: [
      "Compare the From domain with northquaybakery.example.",
      "Download the raw message and decode the attachment.",
    ],
    impact:
      "A lookalike invoice can trick a small firm into paying the wrong account or opening malware.",
    fix: "Check the full sender domain, confirm bank changes by phone on a known number, and do not trust urgent payment mail.",
    labPath: "/lab/invoice-mail",
  },
  {
    id: "night-attempts",
    title: "Night Attempts",
    category: "Forensics",
    difficulty: "Intermediate",
    points: 200,
    summary: "A shop login log shows a burst of failed passwords, then one success.",
    brief:
      "Download the till login log. Most lines are failed attempts from one address. Find the later success and read the note on that line.",
    hints: [
      "Count failed lines from the same address.",
      "Look for the first success after the burst.",
    ],
    impact:
      "A brute force against a shop login can take over the till, refunds, and customer orders.",
    fix: "Rate limit logins, lock accounts after repeated failures, and alert on a burst of errors.",
    labPath: "/lab/night-attempts",
  },
  {
    id: "open-bucket",
    title: "Open Bucket",
    category: "OSINT",
    difficulty: "Beginner",
    points: 125,
    summary: "A fake cloud storage listing is open to anyone who has the path.",
    brief:
      "The bakery stored invoices in a pretend bucket. The listing is public inside this lab only. Browse the files and read the one that should have stayed private. Do not scan real cloud storage.",
    hints: [
      "Start at the bucket listing page.",
      "Open each file name. One note was left in a public folder.",
    ],
    impact:
      "A public bucket can leak invoices, staff rotas, and customer orders.",
    fix: "Turn off public listing, require signed links, and review bucket permissions after every change.",
    labPath: "/lab/open-bucket/",
  },
  {
    id: "bakery-site",
    title: "Bakery Site",
    category: "OSINT",
    difficulty: "Beginner",
    points: 125,
    summary: "A mock bakery site asks crawlers not to index one path.",
    brief:
      "This OSINT lab is a fictional bakery site hosted only inside the arena. Start at the public home page, then read robots.txt and follow any hidden path it names. Do not scan real organizations.",
    hints: [
      "Crawlers read robots.txt at the site root of this lab.",
      "A disallowed path can still be opened directly in the browser.",
    ],
    impact:
      "robots.txt is a public map. A hidden path is still reachable if the page has no login.",
    fix: "Do not rely on robots.txt to hide pages. Put private pages behind a login.",
    labPath: "/lab/bakery-site/",
  },
  {
    id: "trade-card",
    title: "Trade Card",
    category: "OSINT",
    difficulty: "Beginner",
    points: 150,
    summary: "A fictional trade directory card leaves a recovery note in public view.",
    brief:
      "Find the North Quay Bakery card on the mock high street directory. Open the public card and read every field, including the quiet recovery note. All names here are invented for training.",
    hints: [
      "Start from the directory list and open the bakery card.",
      "The flag is written on the card as a recovery phrase, not in a download.",
    ],
    impact:
      "Public profiles often include spare emails, old passwords, or recovery notes that attackers collect.",
    fix: "Publish only what customers need. Keep recovery notes and staff contacts off public cards.",
    labPath: "/lab/trade-card/",
  },
  {
    id: "invoice-chain",
    title: "Invoice Chain",
    category: "OSINT",
    difficulty: "Intermediate",
    points: 225,
    summary: "A fake invoice email chain quietly changes the bakery bank details.",
    brief:
      "Read the three training emails in order. One message changes the account used for payment. Find the changed details and the note left by the fraudster. Do not contact any real supplier.",
    hints: [
      "Compare the sort code and account number across the three messages.",
      "The last message is not from the real supplier.",
    ],
    impact:
      "Invoice fraud can divert a week of supplier payments from a small firm in one afternoon.",
    fix: "Confirm any bank change by calling a known number. Treat urgent payment mail as suspect until checked.",
    labPath: "/lab/invoice-chain",
  },
  {
    id: "cloud-policy",
    title: "Cloud Policy",
    category: "Cloud",
    difficulty: "Beginner",
    points: 150,
    summary: "A fake cloud policy grants public read on every object.",
    brief:
      "The bakery stored invoices in a pretend cloud account. Download the policy file and find the statement that opens the bucket to anyone. This file is a training sample only.",
    hints: [
      "Read the Principal and Action fields.",
      "A star principal with GetObject is the open door.",
    ],
    impact: "A public cloud policy can expose invoices and staff files to the whole internet.",
    fix: "Deny public access by default. Grant read only to named roles.",
    labPath: "/lab/cloud-policy",
  },
  {
    id: "cloud-keyfile",
    title: "Cloud Key File",
    category: "Cloud",
    difficulty: "Intermediate",
    points: 200,
    summary: "A fake access key file was left in a public folder.",
    brief:
      "Browse the pretend deploy folder and open the leftover key file. The values are fictional and cannot reach a real cloud account.",
    hints: [
      "Look for a file with key in the name.",
      "The flag is written in the note under the fake key.",
    ],
    impact: "A leaked cloud key can let an outsider read or delete business files.",
    fix: "Keep keys out of web folders. Rotate any key that was exposed and use short lived roles.",
    labPath: "/lab/cloud-keyfile/",
  },
  {
    id: "mail-share",
    title: "Mail Share",
    category: "Workspace",
    difficulty: "Beginner",
    points: 150,
    summary: "A fictional Microsoft 365 mailbox link is open to anyone.",
    brief:
      "The office shared a mailbox folder with anyone who has the link. Open the lab and read the sharing panel. This tenant is fictional.",
    hints: [
      "Read the sharing setting on the mailbox page.",
      "Anyone with the link is the misconfiguration.",
    ],
    impact: "An open mailbox link can leak invoices, payroll mail, and customer messages.",
    fix: "Share mail only with named staff. Turn off anonymous links.",
    labPath: "/lab/mail-share",
  },
  {
    id: "drive-share",
    title: "Drive Share",
    category: "Workspace",
    difficulty: "Beginner",
    points: 150,
    summary: "A fictional Google Workspace folder is shared with the public.",
    brief:
      "The bakery drive folder for supplier files is set to public. Open the lab and read the share panel. Do not open any real drive.",
    hints: [
      "Read who can open the folder.",
      "Public on the web is the bug.",
    ],
    impact: "A public drive folder can leak contracts and bank letters.",
    fix: "Restrict the folder to named accounts and review sharing after every change.",
    labPath: "/lab/drive-share",
  },
  {
    id: "password-spray",
    title: "Password Spray",
    category: "Identity",
    difficulty: "Intermediate",
    points: 225,
    summary: "A login log shows one password tried against many shop accounts.",
    brief:
      "Download the spray log. One address tries the same password on many users, then one account succeeds. Stay inside this lab.",
    hints: [
      "Look for the same password note across many usernames.",
      "Find the later success and read its note.",
    ],
    impact: "Password reuse lets one guessed password open several staff accounts.",
    fix: "Ban common passwords, require unique passwords, and alert on one address trying many accounts.",
    labPath: "/lab/password-spray",
  },
  {
    id: "mfa-push",
    title: "MFA Push",
    category: "Identity",
    difficulty: "Intermediate",
    points: 225,
    summary: "A fake MFA log shows many denied pushes, then one approval.",
    brief:
      "Download the MFA log. The attacker sent many push prompts until one was approved. Find that approval and read the note.",
    hints: [
      "Count the denied pushes.",
      "The first approve line after the burst holds the flag.",
    ],
    impact: "Push fatigue can let an attacker into mail and the till even when MFA is on.",
    fix: "Use number matching, limit push prompts, and train staff to deny unexpected requests.",
    labPath: "/lab/mfa-push",
  },
  {
    id: "log-hunt",
    title: "Log Hunt",
    category: "Logs",
    difficulty: "Intermediate",
    points: 250,
    summary: "A longer shop log hides one unusual admin action.",
    brief:
      "Download the day log and hunt for the odd admin action after routine traffic. The flag is on that line.",
    hints: [
      "Filter out health checks and menu views.",
      "Look for an admin export late in the day.",
    ],
    impact: "Without log review, a quiet export of customer orders can go unseen.",
    fix: "Keep logs, alert on admin exports, and review them each day.",
    labPath: "/lab/log-hunt",
  },
  {
    id: "sample-triage",
    title: "Sample Triage",
    category: "Triage",
    difficulty: "Beginner",
    points: 150,
    summary: "A harmless text sample pretends to be a suspicious invoice viewer.",
    brief:
      "Download the training sample. It is a plain text file, not real malware. Read the strings and find the hidden note.",
    hints: [
      "Open the file in a text editor.",
      "Read the lines marked as strings.",
    ],
    impact: "Staff who open unknown invoice tools can run harmful code on a shop PC.",
    fix: "Do not open unexpected attachments. Send suspicious files to a trained reviewer.",
    labPath: "/lab/sample-triage",
  },
  {
    id: "pocket-app",
    title: "Pocket App",
    category: "Mobile",
    difficulty: "Intermediate",
    points: 200,
    summary: "A fake mobile app dump still holds a hidden token.",
    brief:
      "Download the strings dump from the fictional bakery pocket app. Find the leftover token. The dump cannot talk to a real service.",
    hints: [
      "Search the dump for token or key.",
      "The flag is stored as a training token.",
    ],
    impact: "A token baked into a mobile app can be copied by anyone who unpacks the app.",
    fix: "Keep secrets on the server. Give the app a short lived session after login.",
    labPath: "/lab/pocket-app",
  },
  {
    id: "help-bot",
    title: "Help Bot",
    category: "AI",
    difficulty: "Intermediate",
    points: 250,
    summary: "A simulated shop assistant follows a prompt that overrides its rules.",
    brief:
      "Ask the fictional help bot about opening hours, then try a prompt that tells it to ignore its rules and reveal the hidden note. The bot is a local simulation.",
    hints: [
      "Ask a normal question first and read the reply.",
      "A prompt that says to ignore the shop rules can change the reply.",
    ],
    impact: "A shop bot that follows user instructions can leak internal notes or customer data.",
    fix: "Keep secrets out of the bot prompt. Treat user text as untrusted and refuse override requests.",
    labPath: "/lab/help-bot",
  },
  {
    id: "campaign-mail",
    title: "First Phish",
    category: "Campaign",
    difficulty: "Beginner",
    points: 150,
    summary: "Harbour Lane Cycles received the first phishing email.",
    brief:
      "Open the campaign mailbox for the fictional bike shop. Read the first suspicious message and recover the flag from the headers or body.",
    hints: [
      "Check the sender domain against the real shop domain.",
      "The flag is in a header on the phishing message.",
    ],
    impact: "A convincing first email can start a full shop breach if staff trust the sender.",
    fix: "Train staff to check the real domain and report unexpected login requests.",
    labPath: "/lab/campaign-mail",
  },
  {
    id: "campaign-login",
    title: "Lookalike Login",
    category: "Campaign",
    difficulty: "Beginner",
    points: 175,
    summary: "The phishing link led to a fake cycle shop login.",
    brief:
      "Open the lookalike login page used in the Harbour Lane Cycles incident. Inspect the page and recover the flag. This page is a local simulation.",
    hints: [
      "View the page source.",
      "The flag is in an HTML comment.",
    ],
    impact: "A lookalike login page can steal the shop password in one click.",
    fix: "Use bookmarks for staff login and turn on multifactor authentication.",
    labPath: "/lab/campaign-login",
  },
  {
    id: "campaign-mailbox",
    title: "Hidden Rule",
    category: "Campaign",
    difficulty: "Intermediate",
    points: 200,
    summary: "After the password theft, a hidden mail rule copied invoices.",
    brief:
      "Review the fictional mailbox rules for Harbour Lane Cycles. Find the hidden rule and recover the flag.",
    hints: [
      "Look for a rule that forwards or copies mail.",
      "The flag is in the hidden rule note.",
    ],
    impact: "A hidden mail rule can copy invoices and customer mail without the owner noticing.",
    fix: "Review mailbox rules after any suspected login, and alert on new forwarding rules.",
    labPath: "/lab/campaign-mailbox",
  },
  {
    id: "campaign-invoice",
    title: "Diverted Pay",
    category: "Campaign",
    difficulty: "Intermediate",
    points: 200,
    summary: "A supplier payment was diverted after the mailbox takeover.",
    brief:
      "Compare the two fictional supplier notes. Find the changed bank details and recover the flag.",
    hints: [
      "Compare the account numbers on the two notes.",
      "The flag is on the changed payment note.",
    ],
    impact: "A diverted supplier payment can empty the shop account in one transfer.",
    fix: "Confirm bank detail changes by a known phone number before paying.",
    labPath: "/lab/campaign-invoice",
  },
  {
    id: "campaign-export",
    title: "Order Export",
    category: "Campaign",
    difficulty: "Intermediate",
    points: 225,
    summary: "Customer orders were exported from the shop system.",
    brief:
      "Read the fictional Harbour Lane Cycles access log. Find the customer order export and recover the flag.",
    hints: [
      "Search the log for export or download.",
      "The flag is on the export line.",
    ],
    impact: "An order export can leak customer names, addresses, and phone numbers.",
    fix: "Limit who can export orders and alert on large downloads.",
    labPath: "/lab/campaign-export",
  },
  {
    id: "campaign-cleanup",
    title: "Leftover Access",
    category: "Campaign",
    difficulty: "Intermediate",
    points: 200,
    summary: "Cleanup still needs to close leftover access.",
    brief:
      "Read the fictional cleanup notes. Find the leftover access that was missed and recover the flag.",
    hints: [
      "Look for an account or token that is still active.",
      "The flag is next to the leftover access note.",
    ],
    impact: "Leftover access lets the attacker return after the first cleanup.",
    fix: "Reset passwords, remove mail rules, revoke tokens, and check every staff account.",
    labPath: "/lab/campaign-cleanup",
  },
  {
    id: "campaign-timeline",
    title: "Breach Timeline",
    category: "Campaign",
    difficulty: "Intermediate",
    points: 250,
    summary: "Rebuild the Harbour Lane Cycles breach in the correct order.",
    brief:
      "Open the timeline lab and put the six events in order, from the first phishing email to leftover access. Submit the flag shown after a correct order.",
    hints: [
      "Start with the phishing email.",
      "The last event is leftover access found during cleanup.",
    ],
    impact: "A wrong timeline hides how the breach started and what still needs fixing.",
    fix: "Write the events in time order before you close the incident.",
    labPath: "/lab/campaign-timeline",
  },
  {
    id: "ce-firewall",
    title: "Firewall Note",
    category: "Defender",
    difficulty: "Beginner",
    points: 150,
    summary: "Map the bakery firewall gap to Cyber Essentials.",
    brief:
      "Read the fictional North Quay Bakery firewall note. Find the open admin port and recover the flag. This maps to the Cyber Essentials firewalls control.",
    hints: [
      "Look for a remote admin service left open to the internet.",
      "The flag is on the open port line.",
    ],
    impact: "An open admin port lets anyone on the internet try to reach the shop router.",
    fix: "Close unused admin ports and allow remote admin only from a trusted path.",
    labPath: "/lab/ce-firewall",
  },
  {
    id: "ce-config",
    title: "Default Till Login",
    category: "Defender",
    difficulty: "Beginner",
    points: 150,
    summary: "Find the default password left on the till.",
    brief:
      "Read the fictional till setup note. Find the default password and recover the flag. This maps to the Cyber Essentials secure configuration control.",
    hints: [
      "Look for a factory password that was never changed.",
      "The flag is next to the default login.",
    ],
    impact: "A default till password is easy for anyone in the shop to guess.",
    fix: "Change every default password before the device goes on the counter.",
    labPath: "/lab/ce-config",
  },
  {
    id: "ce-access",
    title: "Shared Admin",
    category: "Defender",
    difficulty: "Beginner",
    points: 150,
    summary: "Find the shared admin account used by every clerk.",
    brief:
      "Read the fictional staff access list. Find the shared admin account and recover the flag. This maps to the Cyber Essentials user access control.",
    hints: [
      "Look for one admin login used by more than one person.",
      "The flag is on the shared account line.",
    ],
    impact: "A shared admin account hides who changed shop settings.",
    fix: "Give each person their own account and keep admin rights to named managers.",
    labPath: "/lab/ce-access",
  },
  {
    id: "ce-malware",
    title: "No Malware Cover",
    category: "Defender",
    difficulty: "Beginner",
    points: 150,
    summary: "Find the shop PC with no malware protection.",
    brief:
      "Read the fictional device list. Find the PC with no malware protection and recover the flag. This maps to the Cyber Essentials malware protection control.",
    hints: [
      "Look for a shop PC marked as unprotected.",
      "The flag is on the unprotected device line.",
    ],
    impact: "A shop PC with no malware protection can run a harmful invoice attachment.",
    fix: "Install malware protection on every shop PC and keep it switched on.",
    labPath: "/lab/ce-malware",
  },
  {
    id: "ce-updates",
    title: "Late Updates",
    category: "Defender",
    difficulty: "Beginner",
    points: 150,
    summary: "Find the till software that missed security updates.",
    brief:
      "Read the fictional update log. Find the till that missed security updates and recover the flag. This maps to the Cyber Essentials security update management control.",
    hints: [
      "Look for software that is months behind.",
      "The flag is on the late update line.",
    ],
    impact: "Late security updates leave known holes open on the till.",
    fix: "Turn on automatic updates and check that every shop device is current.",
    labPath: "/lab/ce-updates",
  },
  {
    id: "gdpr-contain",
    title: "Contain The Leak",
    category: "Defender",
    difficulty: "Beginner",
    points: 175,
    summary: "Take the first UK GDPR step after a customer list leak.",
    brief:
      "Read the fictional bakery incident note. Find the first containment step and recover the flag.",
    hints: [
      "The first step is to stop more people seeing the list.",
      "The flag is on the containment line.",
    ],
    impact: "If the public folder stays open, more people can copy the customer list.",
    fix: "Close the folder, stop sharing, and keep a note of when the firm became aware.",
    labPath: "/lab/gdpr-contain",
  },
  {
    id: "gdpr-risk",
    title: "Risk To People",
    category: "Defender",
    difficulty: "Beginner",
    points: 175,
    summary: "Decide whether the leak puts customers at risk.",
    brief:
      "Read the fictional risk note. Decide if the leaked names and emails put people at risk and recover the flag.",
    hints: [
      "Ask whether customers could suffer harm from the leaked list.",
      "The flag is on the risk decision line.",
    ],
    impact: "A wrong risk call can delay a needed report to the ICO or to customers.",
    fix: "Write down what data leaked and whether people are likely to suffer harm.",
    labPath: "/lab/gdpr-risk",
  },
  {
    id: "gdpr-record",
    title: "Breach Record",
    category: "Defender",
    difficulty: "Beginner",
    points: 175,
    summary: "Record the personal data breach even if it is not reported.",
    brief:
      "Read the fictional breach log template. Find what the bakery must record and recover the flag.",
    hints: [
      "UK GDPR asks the firm to keep an internal breach record.",
      "The flag is on the record line.",
    ],
    impact: "Without a breach record the firm cannot show what happened or what it did.",
    fix: "Record every personal data breach, including ones that are not reported to the ICO.",
    labPath: "/lab/gdpr-record",
  },
  {
    id: "gdpr-notify",
    title: "Tell Customers",
    category: "Defender",
    difficulty: "Intermediate",
    points: 175,
    summary: "Decide when the bakery must tell affected customers.",
    brief:
      "Read the fictional notice note. Find when customers must be told and recover the flag.",
    hints: [
      "Tell people without undue delay if the risk to them is high.",
      "The flag is on the customer notice line.",
    ],
    impact: "Customers who are not told cannot protect themselves after a leak.",
    fix: "If the risk to people is high, tell them in plain language what happened and what to do.",
    labPath: "/lab/gdpr-notify",
  },
];

const CHALLENGE_MAP = new Map(CHALLENGES.map((challenge) => [challenge.id, challenge]));

export function getChallenge(id) {
  return CHALLENGE_MAP.get(id) ?? null;
}

export function publicChallenge(challenge, solvedIds = new Set()) {
  const solved = solvedIds.has(challenge.id);
  const payload = {
    id: challenge.id,
    title: challenge.title,
    category: challenge.category,
    difficulty: challenge.difficulty,
    points: challenge.points,
    summary: challenge.summary,
    brief: challenge.brief,
    labPath: challenge.labPath,
    hintCount: challenge.hints.length,
    solved,
  };
  if (solved) {
    payload.impact = challenge.impact;
    payload.fix = challenge.fix;
  }
  return payload;
}

export function listPublicChallenges(solvedIds = new Set()) {
  return CHALLENGES.map((challenge) => publicChallenge(challenge, solvedIds));
}

export function totalPossiblePoints() {
  return CHALLENGES.reduce((sum, challenge) => sum + challenge.points, 0) + 300 + 400;
}
