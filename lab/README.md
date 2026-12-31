# Omnific local Docker lab

This lab runs the same Omnific CTF Arena on your machine. Use it for offline practice after you download the repository.

## Start

From the repository root:

```
docker compose up --build
```

Wait until the log shows that the arena is listening, then open:

```
http://127.0.0.1:3000
```

## Practice flow

1. Join with a display name.
2. Open a challenge and work the sandboxed lab.
3. Submit the flag on the challenge page.
4. Open Campaign to follow the Harbour Lane Cycles breach from the first phishing email through cleanup, then rebuild the timeline and file the end report.
5. Open Defender to map Cyber Essentials controls, work UK GDPR breach steps, and run the 72 hour reporting drill.
6. Check the leaderboard.

Flags use the form `OMNIFIC{example_flag}`.

## Stop and reset

Stop the containers:

```
docker compose down
```

Remove saved scores as well:

```
docker compose down --volumes
```

## Safety

1. The lab is for training on the challenges in this repository.
2. Do not point these techniques at real websites, networks, or accounts.
3. The Compose service publishes port 3000 on your machine. Leave it on localhost unless you intend to share the range on a trusted training network.
4. Challenge bugs stay inside the arena process. Login labs are simulations.

## If the lab does not start

1. Confirm Docker is running.
2. Confirm port 3000 is free.
3. Rebuild with `docker compose up --build`.
4. Read the container logs with `docker compose logs`.
