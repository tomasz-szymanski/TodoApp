# Multi-stage build for TodoApp with Java 25
# Build stage: use Eclipse Temurin JDK 25 to compile the application
FROM eclipse-temurin:25-jdk AS build

WORKDIR /workspace

# Copy only wrapper and build files first to leverage Docker layer cache for dependencies
COPY gradlew gradlew
COPY gradle gradle
COPY settings.gradle settings.gradle
COPY build.gradle build.gradle

# Ensure the wrapper is executable (on Linux containers)
RUN chmod +x gradlew

# Download dependencies (will be cached unless build files change)
RUN ./gradlew --version && ./gradlew dependencies --no-daemon -q || true

# Now copy the source code
COPY src src
COPY frontend frontend

# Build the Spring Boot fat jar (skip tests for faster local image build; remove -x test to run tests)
RUN ./gradlew bootJar -x test --no-daemon

# Runtime stage: use a slim JRE 25 image
FROM eclipse-temurin:25-jre

LABEL name="todo-app-cointanier"

# Create a non-root user with a home directory
RUN useradd -m -r -u 1001 appuser && \
    mkdir -p /app/data && \
    chown -R appuser:appuser /home/appuser /app/data
WORKDIR /app

# Copy the built jar from the build stage
COPY --from=build /workspace/build/libs/*.jar /app/app.jar

# Expose default Spring Boot port
EXPOSE 8080

# Helpful defaults for container memory environments
ENV JAVA_TOOL_OPTIONS="-XX:+UseSerialGC -XX:MaxRAMPercentage=75.0"

USER appuser

# Run the application
ENTRYPOINT ["java","-jar","/app/app.jar"]
