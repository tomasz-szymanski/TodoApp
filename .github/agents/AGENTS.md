# Project conventions for AI agents

Shared context for GitHub Copilot's agents, so each custom agent doesn't repeat it.
This file is auto-loaded by Copilot in JetBrains IDEs. Fill in the placeholders for your project.

## Stack
- Language: Java <version, e.g. 21>
- Build tool: <Maven | Gradle>
  - build: `<mvn -q verify | ./gradlew build>`
  - tests: `<mvn -q test | ./gradlew test>`
- Testing: JUnit 5 <+ AssertJ / Mockito if used>

## Conventions
- Follow the package structure and naming already present in the repo.
- Keep methods small and single-purpose; favor immutability where practical.
- Use constructor injection; avoid field injection and static singletons.
- Handle errors explicitly; don't swallow exceptions.
- The project's formatter / Checkstyle / Spotless config is the source of truth for style.

## Always
- Run the build and the relevant tests before declaring a task done.
- Change only what the task requires; leave unrelated code untouched.
- Never commit secrets or credentials.
