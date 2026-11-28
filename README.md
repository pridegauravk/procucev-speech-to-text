# Speech to Text — Real-time Transcription

A Spring Boot web application that transcribes speech in real time and keeps a
searchable, editable history of every transcription.

Built for the **Procucev AI Tech Hiring Assignment** (Full Stack Generative AI
Engineer): *“Create a web application ‘Speech to Text’ where the user would
speak a sentence in real-time, multilingual in nature (e.g. a mixture of Hindi
& English), and the system would transcribe those words in real-time. Store
transcriptions in a database; transcription history should be visible in the
dashboard with CRUD operations.”*

## Live demo

Try the deployed app here: https://procucev-speech-to-text-qfi8.onrender.com

Note: It is hosted on Render's free tier, so on a cold start it can take about a minute to wake up. Please wait and reload if the first load is slow.

## What it does

- **Live transcription** — press “Start speaking” and talk. Words appear on
  screen as you speak (interim results in grey, confirmed sentences in white).
- **Multilingual** — language switcher: English (India), Hindi, and Hinglish
  (Hindi + English). Each saved transcription records its language.
- **Auto-save** — every finished sentence is saved to the database
  automatically (a “Save now” button is there too, for the text on screen).
- **Dashboard with full CRUD** — history table, newest first, with:
  - search across transcription text,
  - inline edit (click Edit, press Enter to save, Esc to cancel),
  - delete per row, and a Clear all button.

## How live transcription works (honest note)

Live speech recognition uses the **browser’s built-in Web Speech API**
(`SpeechRecognition`), which is free and built into Chrome — **no API key is
needed**. Chrome’s recogniser supports Hindi (`hi-IN`) and English (`en-IN`),
so Hinglish (a Hindi/English mix) works through the Hindi recogniser. A
server-side Gemini Live integration can be added later with an API key; the
backend already stores everything the integration would need (text, language,
timestamp).

## Tech stack

- Java 17, Spring Boot 3 (Web + Data JPA), Maven
- H2 file-based database by default — runs anywhere, no setup
  (`./data/speechtotext`); PostgreSQL driver included, switchable via the
  `postgres` Spring profile (see below)
- Plain HTML/CSS/JavaScript frontend (no build step)

## Run locally

Requirements: Java 17+ and Maven 3.8+.

```bash
mvn spring-boot:run
```

Then open http://localhost:8080 — allow microphone access when Chrome asks.

Build a jar instead:

```bash
mvn package -DskipTests
java -jar target/speech-to-text-1.0.0.jar
```

### Using PostgreSQL instead of H2

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=postgres \
  -Dspring-boot.run.arguments=--DATABASE_URL=jdbc:postgresql://localhost:5432/speechtotext
```

(or set `DATABASE_URL`, `DB_USER`, `DB_PASSWORD` as environment variables).

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/transcriptions` | Save one: `{ "text": "...", "language": "en-IN" }` |
| GET | `/api/transcriptions` | List history, newest first. `?search=...` filters by text |
| GET | `/api/transcriptions/{id}` | Get one transcription |
| PUT | `/api/transcriptions/{id}` | Edit: `{ "text": "...", "language": "hi-IN" }` |
| DELETE | `/api/transcriptions/{id}` | Delete one |
| DELETE | `/api/transcriptions` | Delete all (clear history) |

## Deploy

### Render (free tier, no card needed)

1. Push this repo to GitHub.
2. In the Render dashboard: **New → Web Service → connect the repo**.
   Render detects `render.yaml` and builds the included `Dockerfile`.
3. That’s it — the service reads the `PORT` env var automatically.

Or with Docker directly:

```bash
docker build -t speech-to-text .
docker run -p 8080:8080 speech-to-text
```

## Project layout

```
src/main/java/com/procucev/speechtotext/
  SpeechToTextApplication.java   # entry point
  model/Transcription.java       # JPA entity (text, language, createdAt)
  repository/TranscriptionRepository.java
  service/TranscriptionService.java
  controller/TranscriptionController.java   # REST API
src/main/resources/
  application.properties         # H2 file DB, PORT env var
  application-postgres.properties
  static/index.html              # single-page UI
  static/app.js                  # Web Speech API + dashboard logic
Dockerfile                       # multi-stage Maven build, runs the jar
render.yaml                      # Render free-tier service definition
```

## API endpoints

All transcription endpoints are under `/api/transcriptions` and return JSON.

- `POST /api/transcriptions` - Save a transcription. Send JSON `{ "text": "...", "language": "en-IN" }`. Returns 201 with the saved transcription, or 400 if the text is missing.
- `GET /api/transcriptions` - List transcriptions, newest first. Use `?search=...` to filter by text.
- `GET /api/transcriptions/{id}` - Get one transcription by id. Returns 404 if it does not exist.
- `PUT /api/transcriptions/{id}` - Update a transcription. Send JSON `{ "text": "...", "language": "hi-IN" }`. Returns 404 if it does not exist.
- `DELETE /api/transcriptions/{id}` - Delete one transcription. Returns 204.
- `DELETE /api/transcriptions` - Delete all transcriptions (clear history). Returns 204.

## Run locally

### Prerequisites

- Java 17 (check with `java -version`; `pom.xml` sets `java.version` to 17 and Spring Boot 3.5.5).
- Maven, or use the included Maven Wrapper (`./mvnw`) so you do not need Maven installed.
- A modern browser with microphone access, for example Chrome, and a microphone.
- No database setup is needed locally: the app uses an H2 file database by default.

### Steps

1. Clone the repository and enter it:

   ```bash
   git clone https://github.com/pridegauravk/procucev-speech-to-text.git
   cd procucev-speech-to-text
   ```

2. Run the app:

   ```bash
   ./mvnw spring-boot:run
   ```

3. Open http://localhost:8080 in your browser and allow microphone access when asked.

The app runs on port 8080 by default (`server.port` is `${PORT:8080}` in `application.properties`), so it also honours a `PORT` environment variable. The H2 console is available at http://localhost:8080/h2-console.

### PostgreSQL profile

To run with PostgreSQL instead of H2, set `DATABASE_URL` and activate the `postgres` profile (see `application-postgres.properties`):

```bash
./mvnw spring-boot:run -Dspring-boot.run.arguments=--spring.profiles.active=postgres
```

## Project structure

```
procucev-speech-to-text
├── .github/workflows/ci.yml
├── .gitignore
├── Dockerfile
├── README.md
├── THEORY_ANSWERS.md
├── mvnw
├── mvnw.cmd
├── pom.xml
├── render.yaml
├── system.properties
└── src
    ├── main/java/com/procucev/speechtotext
    │   ├── SpeechToTextApplication.java
    │   ├── controller/TranscriptionController.java
    │   ├── model/Transcription.java
    │   ├── repository/TranscriptionRepository.java
    │   └── service/TranscriptionService.java
    ├── main/resources
    │   ├── application.properties
    │   ├── application-postgres.properties
    │   └── static/app.js
    │   └── static/index.html
    └── test/java/com/procucev/speechtotext
        └── SpeechToTextApplicationTests.java
```

- `controller/` - the REST API in `TranscriptionController.java` (`/api/transcriptions`).
- `service/` - `TranscriptionService`, the business logic used by the controller.
- `repository/` - `TranscriptionRepository`, the data access for transcriptions.
- `model/` - `Transcription`, the transcription record stored in the database.
- `src/main/resources/static/` - the web UI: `index.html` and `app.js`.
- `application.properties` - the default configuration (port 8080, H2 database); `application-postgres.properties` holds the PostgreSQL profile configuration.
- `pom.xml` - the Maven build (Java 17, Spring Boot 3.5.5); `Dockerfile` and `render.yaml` are the deployment configuration.

## Example requests

These examples use the app running locally on port 8080. They use only the endpoints documented in the API endpoints section above.

Save a transcription:

```bash
curl -X POST http://localhost:8080/api/transcriptions \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello, this is a test transcription.", "language": "en-IN"}'
```

The request returns 201 with the saved transcription, or 400 if the text is missing.

List all transcriptions (newest first):

```bash
curl http://localhost:8080/api/transcriptions
```

Search transcriptions by text:

```bash
curl "http://localhost:8080/api/transcriptions?search=hello"
```
