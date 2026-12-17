#!/usr/bin/env bash
# Build/start/stop the TodoApp Docker container.
set -euo pipefail

IMAGE=todo-app
CONTAINER=todo-app
PORT=8080
VOLUME=todo-data

cd "$(dirname "$0")/.."

usage() {
  echo "Usage: $0 {build|start|stop|restart|logs}"
  exit 1
}

case "${1:-}" in
  build)
    docker build -t "$IMAGE" .
    ;;
  start)
    docker run -d --name "$CONTAINER" -p "$PORT:8080" -v "$VOLUME:/app/data" "$IMAGE"
    echo "Started at http://localhost:$PORT/"
    ;;
  stop)
    docker stop "$CONTAINER" && docker rm "$CONTAINER"
    ;;
  restart)
    docker stop "$CONTAINER" && docker rm "$CONTAINER" || true
    docker run -d --name "$CONTAINER" -p "$PORT:8080" -v "$VOLUME:/app/data" "$IMAGE"
    echo "Restarted at http://localhost:$PORT/"
    ;;
  logs)
    docker logs -f "$CONTAINER"
    ;;
  *)
    usage
    ;;
esac
