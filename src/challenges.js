export const CATEGORIES = ["Web", "Crypto", "Forensics", "OSINT"];

export const CHALLENGES = [
  {
    id: "source-notes",
    title: "Source Notes",
    category: "Web",
    difficulty: "Beginner",
    points: 100,
    summary: "A public briefing page looks empty. Inspect what the browser received.",
    brief:
      "Omnific published a short briefing for new trainees. The visible page has no flag. Open the lab, then look at the page source and HTML comments.",
    hints: [
      "The flag is not drawn on the page. It may still be in the markup.",
      "Use View Source or the browser inspector and read the HTML comments.",
    ],
    labPath: "/lab/source-notes",
  },
  {
    id: "guest-pass",
    title: "Guest Pass",
    category: "Web",
    difficulty: "Beginner",
    points: 150,
    summary: "A training portal trusts a role cookie that the browser can edit.",
    brief:
      "The guest portal greets every visitor as a trainee. The server reads a role cookie and does not sign it. Change that cookie and reload the lab.",
    hints: [
      "Open the browser Application or Storage panel and find cookies for this lab.",
      "The role cookie starts as guest. The admin desk is looking for a different value.",
    ],
    labPath: "/lab/guest-pass",
  },
  {
    id: "badge-lookup",
    title: "Badge Lookup",
    category: "Web",
    difficulty: "Intermediate",
    points: 200,
    summary: "A badge API returns any record if you know or guess the identifier.",
    brief:
      "Your trainee badge is number 1042. The lookup endpoint does not check who is asking. Other badge numbers belong to other staff.",
    hints: [
      "Watch the request the lab makes when it loads your badge.",
      "Try nearby identifiers. One staff record includes a private note.",
    ],
    labPath: "/lab/badge-lookup",
  },
  {
    id: "staff-login",
    title: "Staff Login",
    category: "Web",
    difficulty: "Intermediate",
    points: 250,
    summary: "A login form builds a query from raw input inside this sandbox only.",
    brief:
      "The staff desk concatenates the username into a simulated lookup. A quote can change the meaning of that lookup. This lab never talks to a real database outside the arena.",
    hints: [
      "Try a username that closes the quoted string and adds a condition that is always true.",
      "Classic training payload shape: quote, OR, a true comparison, and a comment or matching quote.",
    ],
    labPath: "/lab/staff-login",
  },
  {
    id: "parcel-label",
    title: "Parcel Label",
    category: "Crypto",
    difficulty: "Beginner",
    points: 100,
    summary: "A shipping label is encoded, not encrypted.",
    brief:
      "The label text uses Base64. Decode it with any local tool or the browser console. Encoding is reversible and is not a secret.",
    hints: [
      "Base64 strings often end with padding equals signs.",
      "In the browser console you can run atob on the label text.",
    ],
    labPath: "/lab/parcel-label",
  },
  {
    id: "shift-note",
    title: "Shift Note",
    category: "Crypto",
    difficulty: "Beginner",
    points: 125,
    summary: "A short note was shifted by a fixed number of letters.",
    brief:
      "The note uses a Caesar shift of thirteen places, also called ROT13. Letters wrap around the alphabet. Digits and braces stay the same.",
    hints: [
      "ROT13 is its own inverse. Applying it twice returns the original text.",
      "Decode the note locally. Do not send it to an outside website.",
    ],
    labPath: "/lab/shift-note",
  },
  {
    id: "repeating-mask",
    title: "Repeating Mask",
    category: "Crypto",
    difficulty: "Intermediate",
    points: 225,
    summary: "A message was mixed with a short repeating key.",
    brief:
      "The lab shows a hex ciphertext and tells you the key is the word HAND. XOR each byte with the matching key byte, repeating the key as needed.",
    hints: [
      "XOR is reversible: ciphertext XOR key restores the plaintext.",
      "Convert the hex to bytes first, then XOR with H A N D in a loop.",
    ],
    labPath: "/lab/repeating-mask",
  },
  {
    id: "badge-photo",
    title: "Badge Photo",
    category: "Forensics",
    difficulty: "Beginner",
    points: 150,
    summary: "A PNG badge image carries extra bytes after the official end of the file.",
    brief:
      "Download the badge photo from the lab. PNG files end with an IEND chunk. Data after that marker is ignored by image viewers and can hide a flag.",
    hints: [
      "Open the file in a hex viewer or run strings on the download.",
      "Search for the IEND marker, then read what follows it.",
    ],
    labPath: "/lab/badge-photo",
  },
  {
    id: "night-log",
    title: "Night Log",
    category: "Forensics",
    difficulty: "Intermediate",
    points: 200,
    summary: "An access log records one request that does not belong.",
    brief:
      "Download the night log. Most lines are routine health checks and page views. One request carries a token that looks like a flag.",
    hints: [
      "Search the log for OMNIFIC or for unusual query strings.",
      "Look at requests that are not GET /health or ordinary page loads.",
    ],
    labPath: "/lab/night-log",
  },
  {
    id: "public-directory",
    title: "Public Directory",
    category: "OSINT",
    difficulty: "Beginner",
    points: 125,
    summary: "A mock company site asks crawlers not to index one path.",
    brief:
      "This OSINT lab is a fictional Omnific directory hosted only inside the arena. Start at the public home page, then read robots.txt and follow any hidden path it names. Do not scan real organizations.",
    hints: [
      "Crawlers read robots.txt at the site root of this lab.",
      "A disallowed path can still be opened directly in the browser.",
    ],
    labPath: "/lab/public-directory/",
  },
  {
    id: "conference-card",
    title: "Conference Card",
    category: "OSINT",
    difficulty: "Beginner",
    points: 150,
    summary: "A fictional speaker page leaves a recovery note in public view.",
    brief:
      "Find the HarborSec speaker from the mock Omnific events page. Open their public card and read every field, including the quiet recovery note. All names and events here are invented for training.",
    hints: [
      "Start from the events list and open the speaker card linked there.",
      "The flag is written on the card as a recovery phrase, not in a download.",
    ],
    labPath: "/lab/conference-card/",
  },
];

const CHALLENGE_MAP = new Map(CHALLENGES.map((challenge) => [challenge.id, challenge]));

export function getChallenge(id) {
  return CHALLENGE_MAP.get(id) ?? null;
}

export function publicChallenge(challenge, solvedIds = new Set()) {
  return {
    id: challenge.id,
    title: challenge.title,
    category: challenge.category,
    difficulty: challenge.difficulty,
    points: challenge.points,
    summary: challenge.summary,
    brief: challenge.brief,
    labPath: challenge.labPath,
    hintCount: challenge.hints.length,
    solved: solvedIds.has(challenge.id),
  };
}

export function listPublicChallenges(solvedIds = new Set()) {
  return CHALLENGES.map((challenge) => publicChallenge(challenge, solvedIds));
}

export function totalPossiblePoints() {
  return CHALLENGES.reduce((sum, challenge) => sum + challenge.points, 0);
}
