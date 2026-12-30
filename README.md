# Omnific CTF Arena

Security training range for Omnific Hand Ltd. The arena hosts beginner to intermediate capture the flag challenges in web, crypto, forensics, and OSINT. Players submit flags, earn points, and appear on a leaderboard.

Every challenge is sandboxed inside this project. There are no real targets and no live exploits against third parties.

## What you get

1. A public interactive web arena with challenge labs, flag submission, scoring, hints, and a leaderboard.
2. A downloadable local Docker lab that runs the same challenges offline with Docker Compose.

## Safety

1. Attack only the labs served by this arena.
2. Do not scan or probe real organizations, including Omnific Hand Ltd production systems.
3. Keep practice inside the browser sandbox or the local Docker lab.
4. The staff login lab uses a simulated lookup. It does not connect to an external database.

## Run the web arena locally

Requirements: Node.js 20 or newer.

```
npm install
npm start
```

Open `http://127.0.0.1:3000`.

Join with a display name, open a challenge, work the lab, then submit a flag in the form `OMNIFIC{example_flag}`.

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
| Source Notes | Web | Beginner | 100 |
| Guest Pass | Web | Beginner | 150 |
| Badge Lookup | Web | Intermediate | 200 |
| Staff Login | Web | Intermediate | 250 |
| Parcel Label | Crypto | Beginner | 100 |
| Shift Note | Crypto | Beginner | 125 |
| Repeating Mask | Crypto | Intermediate | 225 |
| Badge Photo | Forensics | Beginner | 150 |
| Night Log | Forensics | Intermediate | 200 |
| Public Directory | OSINT | Beginner | 125 |
| Conference Card | OSINT | Beginner | 150 |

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
5. `lab/README.md` explains the offline Docker lab.
