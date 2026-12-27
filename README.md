# Cartastrophe 🛒

A full-stack e-commerce store. Next.js storefront, NestJS API, one `docker compose up` away.

It works. Every page, every flow, every button. **100%.**

But not everything here is as innocent as it looks... 👀

---

## Gotta find 'em all! 🔍

Hidden across this repository are **dozens of code challenges** — sneaky little things
lurking in the source, the API, the UI, and the infrastructure. Some sit in plain sight.
Some are extremely good at hiding.

Nobody will tell you what they are, where they are, or how many exist.

**Your mission: catch them all.**

### Field guide for hunters

- Read the code. All of it. Twice. The best hides are in plain sight.
- Shop like a customer. Then shop like someone who is *not* a customer.
- Watch the browser console and the network tab while you browse.
- Read every API response carefully. Then read it again.
- Check the URL bar at every step of the flow.
- `curl` the API. It is friendlier than it looks.
- Inspect the Dockerfiles, the compose file, and the commit history.
- Run `npm test` in both apps. Believe the results at your own risk.

Keep a list. Compare with friends. Brag about your count.

---

## Think you can hide one better? 😏

Found a few? Nice. Now play the other side of the game:

**Plant a code challenge of your own and open a PR.** The best ones look exactly like
normal, well-intentioned code.

### Rules of the game

1. **The store must keep working — 100%.** `docker compose up --build` stays green, and the
   full flow (browse → cart → checkout → orders, plus login and admin) works end-to-end.
   If anything breaks, the round is lost.
2. **One challenge per PR.** Small, sneaky, reviewable.
3. **No spoilers in the code.** Never label your challenge in a comment — that ruins the
   hunt for the next player. Explain it in the PR description instead.
4. **Keep it safe.** No real secrets, nothing malicious, nothing that escapes the container
   or touches the host. It is a game, and everyone gets to go home in one piece.
5. **Subtlety is legendary.** A challenge that survives a code review undetected is a rare catch.

Merged PRs become the community field guide — every challenge documented, every lesson
learned in public.

---

## Run it

| Requirement | Why |
|---|---|
| Docker + Docker Compose (v2+) | runs the two services |
| Free ports `3000` and `9000` | the app uses them |
| Internet | the first build pulls images and packages |

```bash
docker compose up --build     # build and start
docker compose stop / start   # everyday lifecycle
docker compose down -v        # remove containers and the data volume
```

| URL | What |
|---|---|
| http://localhost:3000 | the storefront |
| http://localhost:9000/api/health | the API |
| http://localhost:3000/admin | the admin panel |

**Logins:** `admin / admin123` (admin) · `bob / bob123` (customer) — or register a new account.

> Cartastrophe is a fictional store for demo purposes. The payment flow is simulated —
> please don't enter real card details. Run it locally and don't deploy it anywhere real.

## Stack

- `apps/api` — NestJS (TypeScript)
- `apps/web` — Next.js, pages router (TypeScript)
- `docker-compose.yml` — two services, one command

## License

MIT

*Happy hunting.* 🎯
