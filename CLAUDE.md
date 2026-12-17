# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

TodoApp is a single-module Spring Boot 4 (Java 25) REST + server-rendered-static-page todo app. Persistence is H2 (file-based, not in-memory) via Spring Data JPA. There is no separate frontend build: the UI is one static HTML file served directly by Spring Boot, styled with the Tailwind CDN build (no npm/node toolchain in this repo).

## Commands

This project uses the Gradle wrapper — always invoke `./gradlew` (or `gradlew.bat` on native Windows shells), not a globally installed `gradle`.

- Build: `./gradlew build`
- Run all tests: `./gradlew test`
- Run a single test class: `./gradlew test --tests "com.szymaniaq.todo.todoapp.service.TaskServiceTest"`
- Run a single test method: `./gradlew test --tests "com.szymaniaq.todo.todoapp.rest.TaskControllerTest.findAll_ShouldReturn200WithTaskList"`
- Run the app locally: `./gradlew bootRun` (add `--args='--spring.profiles.active=local'` to use the local H2 file location instead of the container path)
- Build the Docker image: `docker build -t todo-app .`

Tests use JUnit 5 (`useJUnitPlatform()` is already configured) plus Mockito and Spring's `@WebMvcTest` slice; no Maven equivalent exists in this repo.

## Architecture

Classic thin-layer Spring MVC structure under `com.szymaniaq.todo.todoapp`:

- `model` — `Task` (an immutable `record`, the API/service-layer DTO) and `TaskStatus` (enum: `OPEN`, `IN_PROGRESS`, `CLOSED`).
- `repository` — `TaskEntity` (the JPA `@Entity`, Lombok `@Data`) and `TaskRepository` (`CrudRepository`). `Task` and `TaskEntity` are deliberately separate types — the API model is never persisted directly.
- `service` — `TaskConverter` (static `toModel`/`toEntity` mapper between `Task` and `TaskEntity`) and `TaskService` (business logic, talks only to `TaskRepository`, always converts through `TaskConverter`).
- `rest` — `TaskController` (the `/todo` REST API), `RootRedirectController` (redirects `/` to the static `tasks.html`), `GlobalExceptionHandler` (`@RestControllerAdvice`, turns `MethodArgumentNotValidException` into a 400 with a field→message map).

Data flow for every request is controller → service → converter ↔ repository → H2. When adding a field to `Task`, it must be threaded through `TaskEntity`, both directions of `TaskConverter`, and (if relevant) `tasks.html`'s add-task payload and render logic — there's no shared schema/codegen doing this automatically.

### Frontend (`src/main/resources/static/tasks.html`)

Single self-contained HTML file (Tailwind CDN + vanilla JS, no build step) that talks to `/todo` via `fetch`. Notable existing conventions to preserve if touching this file:
- `escapeHtml`/`linkify` are hand-rolled to avoid XSS when rendering task name/description — any new field rendered into the table must go through the same escaping, not raw template interpolation.
- Status transitions are modeled as `POST /todo/{id}/status/{status}` (not a generic PATCH).
- Deadline urgency highlighting (red row/badge) triggers when a task's deadline is in the future and within 24 hours and the task isn't `CLOSED` — logic lives inline in `loadTasks()`.

### Persistence / profiles

- Default profile (`application.properties`): H2 file DB at `/app/data/todo-db` — this is the path baked into the Docker image and the k8s PVC mount (`k8s/deployment.yaml`, `k8s/pvc.yaml`), so don't change it without updating those manifests too.
- `local` profile (`application-local.properties`): H2 file DB under `${user.home}/.todoapp/todo-db`, for running outside a container.
- `spring.jpa.hibernate.ddl-auto=update` — schema evolves automatically from `TaskEntity`; there are no explicit Flyway/Liquibase migrations in this repo.
- H2 console is enabled at `/h2-console` in both profiles.

## AI agent conventions (`.github/agents/`)

This repo defines specialized Copilot/agent personas (`java-planner`, `java-implementer`, `java-refactorer`, `java-code-reviewer`, `java-test-engineer`) with shared conventions in `.github/agents/AGENTS.md`. Relevant standing rules from there:
- Use constructor injection (Lombok `@AllArgsConstructor`, as in `TaskService`/`TaskController`); no field injection.
- Follow the existing package structure/naming rather than introducing new layering.
- Change only what the task requires; don't reformat or touch unrelated code.
- Run the build and relevant tests (`./gradlew test`) before considering a task done.
