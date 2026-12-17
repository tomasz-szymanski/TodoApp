# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

Spring Boot 4.0 (Java 25 toolchain), Gradle wrapper, Spring Data JPA over an H2 file database, Lombok, Bean Validation. The frontend is a single static page (`src/main/resources/static/tasks.html`, plus `static/css/tasks.css`) using the Tailwind Play CDN and vanilla JS `fetch` against the REST API. There is no frontend build step. The page loads `GET /todo` once into an in-memory list; sorting, per-column filters and the status menu re-render from that cache, and only mutations hit the API.

## Commands

There is no `gradlew.bat`; on Windows run `./gradlew` from Git Bash. The `gradle/` wrapper directory is gitignored (`/gradle/` in `.gitignore`), so it exists only locally and a fresh clone or a `docker build` from a clean checkout lacks it.

```bash
./gradlew build                      # compile + test
./gradlew test                       # all tests
./gradlew test --tests "com.szymaniaq.todo.todoapp.service.TaskServiceTest"             # one class
./gradlew test --tests "com.szymaniaq.todo.todoapp.service.TaskServiceTest.someMethod"  # one method
./gradlew bootRun --args='--spring.profiles.active=local'   # run locally on :8080
./gradlew bootJar                    # fat jar in build/libs/

docker build -t todo-app:latest .    # image name expected by k8s/deployment.yaml
kubectl apply -f k8s/                # PVC + Deployment + Service
```

## Configuration and profiles

- `application.properties` (default profile) stores the H2 DB at `/app/data/todo-db`, the path the Docker image and the k8s PVC mount. It is intended for the container.
- `application-local.properties` (`local` profile) stores it at `${user.home}/.todoapp/todo-db`. Use this profile when running on a dev machine.
- The schema is managed by `ddl-auto=update`. There are no migrations, so entity changes alter the persistent DB in place. Renaming an entity field adds a new column and leaves the old one behind with its data.
- The H2 console is at `/h2-console`.

## Architecture

Layered in `com.szymaniaq.todo.todoapp`:

- `model`: `Task` is an immutable **record** and serves as the API DTO. Validation annotations (e.g. `@NotBlank name`) live here. `TaskStatus` is an enum (`OPEN`, `IN_PROGRESS`, `CLOSED`, `BLOCKED`). The status values are also hard-coded in the status menu JS in `tasks.html`.
- `repository`: `TaskEntity` is the mutable Lombok `@Data` JPA entity. Status is stored as a string in the column `status`. Note the name mismatch: the record/JSON field is `taskStatus`, the entity field is `status`; `TaskConverter` maps between them. `TaskRepository` is a `CrudRepository` with a custom JPQL `findAllOrderByIdDesc`.
- `service`: `TaskService` works only with `Task` records and converts at the boundary via the static `TaskConverter.toModel/toEntity`. Entities never leave the service layer.
- `rest`: `TaskController` exposes `GET/POST /todo`, `POST /todo/{id}/status/{status}` (404 when `updateStatus` returns `null`), and `DELETE /todo/{id}`. `GlobalExceptionHandler` turns validation failures into a 400 with a `{field: message}` map. `RootRedirectController` redirects `/` to `/tasks.html`.

Adding a field to a task means updating `Task`, `TaskEntity`, `TaskConverter`, and the JS in `tasks.html`.

## Tests

- `TaskControllerValidationTest` uses `@WebMvcTest` + `@MockitoBean TaskService` (Spring Boot 4 package: `org.springframework.boot.webmvc.test.autoconfigure`).
- `TodoAppApplicationTests` is a full `@SpringBootTest` on the default profile, so it opens the H2 file at `/app/data/...` (on Windows, `\app\data` on the current drive).
