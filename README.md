# Omnific CTF Arena

Internal security training range for Omnific Hand Ltd. The arena hosts beginner to intermediate capture the flag challenges based on UK small business incidents, plus cloud, workspace, identity, log, triage, mobile, and AI labs, a Harbour Lane Cycles breach campaign, and defender tracks for Cyber Essentials and UK GDPR. Players submit flags, earn points, and appear on a leaderboard.

Every challenge is sandboxed inside this project. There are no real targets and no live exploits against third parties. The range is meant to run locally. It is not published as a public site.

## What you get

1. An interactive web arena with challenge labs, flag submission, scoring, hints, and a leaderboard.
2. A downloadable local Docker lab that runs the same challenges offline with Docker Compose.
3. A phased roadmap in `docs/ROADMAP.md`.

## Safety

1. Attack only the labs served by this arena.
2. Do not scan or probe real organizations, including Omnific Hand Ltd production systems.
3. Keep practice inside the browser sandbox or the local Docker lab.
4. Login labs are simulated. They do not connect to an external database or mail system.
5. Flag checks happen on the server. The browser app never receives the flag list.

## Run the web arena locally

Requirements: Node.js 20 or newer.

```
npm install
npm start
```

Open `http://127.0.0.1:3000`.

Join with a display name, open a challenge, work the lab, then submit a flag in the form `OMNIFIC{example_flag}`. After a correct flag the page shows the business impact and the fix. Open Campaign to investigate the Harbour Lane Cycles breach in order, rebuild the timeline, and file the end report. Open Defender to map Cyber Essentials controls, work UK GDPR breach steps, and run the 72 hour reporting drill.

## Run the local Docker lab

Requirements: Docker with Compose.

```
docker compose up --build
```

Open `http://127.0.0.1:3000`.

Stop the lab:

```
docker compose down
```

Reset saved scores:

```
docker compose down --volumes
```

More lab notes are in `lab/README.md`.

## Challenges

| Title | Track | Level | Points |
| --- | --- | --- | --- |
| Shop Source | Web | Beginner | 100 |
| Till Cookie | Web | Beginner | 150 |
| Shop Login | Web | Intermediate | 250 |
| Admin Desk | Web | Intermediate | 200 |
| Parcel Label | Crypto | Beginner | 100 |
| Shift Note | Crypto | Beginner | 125 |
| Repeating Mask | Crypto | Intermediate | 225 |
| Staff Sheet | Forensics | Beginner | 150 |
| Invoice Mail | Forensics | Beginner | 175 |
| Night Attempts | Forensics | Intermediate | 200 |
| Open Bucket | OSINT | Beginner | 125 |
| Bakery Site | OSINT | Beginner | 125 |
| Trade Card | OSINT | Beginner | 150 |
| Invoice Chain | OSINT | Intermediate | 225 |
| Cloud Policy | Cloud | Beginner | 150 |
| Cloud Key File | Cloud | Intermediate | 200 |
| Mail Share | Workspace | Beginner | 150 |
| Drive Share | Workspace | Beginner | 150 |
| Password Spray | Identity | Intermediate | 225 |
| MFA Push | Identity | Intermediate | 225 |
| Log Hunt | Logs | Intermediate | 250 |
| Sample Triage | Triage | Beginner | 150 |
| Pocket App | Mobile | Intermediate | 200 |
| Help Bot | AI | Intermediate | 250 |
| First Phish | Campaign | Beginner | 150 |
| Lookalike Login | Campaign | Beginner | 175 |
| Hidden Rule | Campaign | Intermediate | 200 |
| Diverted Pay | Campaign | Intermediate | 200 |
| Order Export | Campaign | Intermediate | 225 |
| Leftover Access | Campaign | Intermediate | 200 |
| Breach Timeline | Campaign | Intermediate | 250 |
| End report | Campaign | Intermediate | 300 |
| Firewall Note | Defender | Beginner | 150 |
| Default Till Login | Defender | Beginner | 150 |
| Shared Admin | Defender | Beginner | 150 |
| No Malware Cover | Defender | Beginner | 150 |
| Late Updates | Defender | Beginner | 150 |
| Contain The Leak | Defender | Beginner | 175 |
| Risk To People | Defender | Beginner | 175 |
| Breach Record | Defender | Beginner | 175 |
| Tell Customers | Defender | Intermediate | 175 |
| 72 hour drill | Defender | Intermediate | 400 |

## Tests

```
npm test
```

Continuous integration runs the same unit tests and checks the Compose file.

## Project layout

1. `src` holds the arena server, scoring, and sandboxed labs.
2. `public` holds the browser interface.
3. `assets` holds generated forensics files.
4. `tests` holds unit and API tests.
5. `docs/ROADMAP.md` lists later training phases.
6. `lab/README.md` explains the offline Docker lab.
