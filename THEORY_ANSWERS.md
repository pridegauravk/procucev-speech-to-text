# Procucev AI Tech Hiring Assignment — Theory Questions

Answers to the seven theory questions in the assignment document
("Procucev AI Tech Hiring Assignment", Full Stack Generative AI Engineer role).

---

## 1. What is difference between WebSockets & HTTP Long Polling? Explain with a real life example.

**WebSockets** open one persistent, full-duplex TCP connection between the client
and the server. After a single HTTP handshake, either side can push data at any
time with almost no overhead. Latency is very low, which is why WebSockets are
used for chat apps, live transcription, multiplayer games and live scoreboards.

**HTTP Long Polling** works over plain request-response HTTP. The client sends a
request and the server holds it open until new data is available (or a timeout
hits), then responds — and the client immediately sends a new request. It works
everywhere HTTP works, but every round trip carries full HTTP headers and there
is a small delay each time a new request is opened, so it is slower and more
chatty than WebSockets.

**Real-life example:** think of a phone call vs repeatedly calling a friend.
WebSockets are like a phone call — the line stays open and either person can
speak the moment they have something to say. Long polling is like calling your
friend, asking "any news?", and them keeping you on hold until there is news —
then you hang up and call again. Both get you the news, but the phone call is
faster and wastes less effort.

---

## 2. How does Docker help in deploying a microservices based application?

A microservices application is many small services, each with its own
dependencies. Docker packages each service together with everything it needs
to run — code, runtime, libraries, config — into one **image**, which runs as
an isolated **container**. That helps in five concrete ways:

1. **Consistency** — the same image runs the same way on a laptop, in testing
   and in production, so "it works on my machine" stops being a problem.
2. **Isolation** — each service runs in its own container, so a crash or a
   dependency clash in one service cannot take down the others.
3. **Independent scaling** — a busy service (say, transcription) can be scaled
   to 10 containers while a quiet one stays at 1.
4. **Fast, safe releases** — a new version is just a new image tag. If it
   breaks, roll back to the previous tag in seconds.
5. **Orchestration** — tools like Kubernetes can schedule, restart, load
   balance and health-check containers across machines automatically.

In short: Docker turns every microservice into a portable, repeatable unit,
which is exactly what deploying dozens of services needs.

---

## 3. What is the primary goal of CI/CD in modern software development?

The primary goal of CI/CD is to get code changes to users **frequently,
reliably and safely, with as little manual work as possible**.

- **Continuous Integration (CI):** every time a developer pushes code, it is
  automatically built and tested. Bugs are caught within minutes, while the
  change is still fresh, instead of surfacing weeks later during a big merge.
- **Continuous Delivery/Deployment (CD):** once tests pass, the code is
  automatically packaged and either kept ready to release at any moment
  (delivery) or pushed straight to production (deployment).

The result is small, safe releases instead of rare, risky "big bang" releases:
less manual error, faster feedback, and a codebase that is always in a
releasable state.

---

## 4. What is the purpose of version control systems like Git, and how does branching help in team collaboration?

**Version control (Git)** records every change to the code — what changed, who
changed it and why — so the full history of the project is always available.
Its purpose is threefold: (1) nothing is ever lost — any earlier version can
be restored; (2) changes are traceable, which makes debugging and code review
possible; (3) many people can work on the same codebase at the same time
without overwriting each other's work.

**Branching** is how teams use that safely. Each feature, bug fix or experiment
gets its own branch, so work happens in isolation while the `main` branch stays
stable and releasable. When the work is done, it comes back through a **pull
request**, where teammates review the code before it is merged. Branches also
make parallel work possible (five developers, five branches), let urgent
hotfixes go out without waiting for half-finished features, and keep merge
conflicts small and explicit instead of silent overwrites.

---

## 5. Explain the difference between SQL and NoSQL databases, and when you would choose one over the other?

**SQL (relational) databases** — MySQL, PostgreSQL — store data in tables with
a fixed schema and enforce relationships, constraints and ACID transactions.
They are the right choice when data is structured, relationships matter, and
strong consistency is required: user accounts, orders, payments, anything
where a wrong or half-written record is unacceptable. Their strength is
correctness and powerful querying (JOINs, aggregations).

**NoSQL databases** — MongoDB (document), Redis (key-value), Cassandra
(wide-column) — drop the fixed schema for flexibility and horizontal scaling.
They are the right choice for large volumes of unstructured or fast-changing
data and very high write/read throughput: activity logs, product catalogues,
real-time feeds, session data, IoT events. Their strength is scale and speed
of development; the trade-off is weaker consistency guarantees and no JOINs.

**Rule of thumb:** choose SQL when the data is structured and consistency
matters more than scale; choose NoSQL when the data is unstructured, huge, or
needs to scale out quickly. In practice many systems use both — SQL for the
core transactional data, NoSQL for the high-volume supporting data.

---

## 6. What is JWT (JSON Web Token) and how is it used for authentication in web applications?

**JWT** is a compact, URL-safe token format for securely passing claims between
two parties. A token has three parts, separated by dots:
`header.payload.signature` — the header says how it is signed, the payload
holds claims (user id, role, expiry time) as JSON, and the signature is made
with a server-side secret (or private key) so any tampering is detectable.

**How it is used for authentication:**

1. The user logs in with username/password; the server verifies the
   credentials.
2. The server creates a JWT (with a short expiry, e.g. 15 minutes) and sends
   it back to the client.
3. The client stores it (ideally in an `httpOnly` cookie) and sends it on every
   request in the `Authorization: Bearer <token>` header.
4. The server verifies the signature and expiry — no database lookup is needed,
   so authentication is **stateless** and works across microservices.

**Things to get right:** keep expiry short and use refresh tokens for long
sessions; never store secrets in the payload (it is only base64-encoded, not
encrypted); always verify the signature and expiry on the server; send tokens
only over HTTPS; and revoke/rotate on logout or suspected theft.

---

## 7. What are the risks and mitigation strategies for a data breach? What would you do if you detected a security vulnerability in a live application?

**Risks of a data breach:** theft of personal data (names, emails, passwords),
financial loss and fraud, loss of user trust and reputation, legal penalties
(India's DPDP Act, GDPR), ransomware or extortion, and service disruption.

**Mitigation strategies:**

- **Encrypt** sensitive data at rest and in transit (TLS, encrypted columns
  for secrets).
- **Least privilege** — every user and service gets only the access it needs;
  enforce MFA for all accounts, especially admin.
- **Secure coding** — parameterised queries (stops SQL injection), input
  validation, output encoding (stops XSS), up-to-date dependencies.
- **Patching and scanning** — keep frameworks patched, run dependency and
  vulnerability scans in CI.
- **Monitoring** — log access, alert on unusual activity, keep regular
  backups so recovery is possible.

**If I detected a vulnerability in a live application:**

1. **Do not ignore it and do not panic.** Note exactly what the vulnerability
   is and what data it exposes.
2. **Contain it first** — take the affected endpoint or service offline if
   needed, rotate any exposed secrets/keys immediately, and block the attack
   vector (e.g. a WAF rule or a hotfix).
3. **Assess the scope** — check logs to see whether it was exploited, what
   data was accessed, and who is affected.
4. **Fix properly** — patch the root cause, add a regression test, and deploy
   through the normal pipeline.
5. **Communicate** — inform the team lead and, per company policy and legal
   duty, affected users.
6. **Learn from it** — run a post-incident review, preserve evidence, and add
   the check to code review and CI so the same class of bug is caught earlier
   next time.
