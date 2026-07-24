#!/usr/bin/env bash
# Build/start/stop the TodoApp Podman container.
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
    podman build -t "$IMAGE" .
    ;;
  start)
    # --userns=keep-id avoids permission errors on the volume under rootless Podman
    # (the image runs as non-root uid 1001); drop it if you're running rootful Podman.
    podman run -d --name "$CONTAINER" -p "$PORT:8080" -v "$VOLUME:/app/data" --userns=keep-id "$IMAGE"
    echo "Started at http://localhost:$PORT/"
    ;;
  stop)
    podman stop "$CONTAINER" && podman rm "$CONTAINER"
    ;;
  restart)
    podman stop "$CONTAINER" && podman rm "$CONTAINER" || true
    podman run -d --name "$CONTAINER" -p "$PORT:8080" -v "$VOLUME:/app/data" --userns=keep-id "$IMAGE"
    echo "Restarted at http://localhost:$PORT/"
    ;;
  logs)
    podman logs -f "$CONTAINER"
    ;;
  *)
    usage
    ;;
esac
