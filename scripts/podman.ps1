param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("build", "start", "stop", "restart", "logs")]
    [string]$Command
)

$ErrorActionPreference = "Stop"

$Image = "todo-app"
$Container = "todo-app"
$Port = 8080
$Volume = "todo-data"

Set-Location (Join-Path $PSScriptRoot "..")

switch ($Command) {
    "build" {
        podman build -t $Image .
    }
    "start" {
        # --userns=keep-id avoids permission errors on the volume under rootless Podman
        # (the image runs as non-root uid 1001); drop it if you're running rootful Podman.
        podman run -d --name $Container -p "${Port}:8080" -v "${Volume}:/app/data" --userns=keep-id $Image
        Write-Host "Started at http://localhost:$Port/"
    }
    "stop" {
        podman stop $Container
        podman rm $Container
    }
    "restart" {
        podman stop $Container; podman rm $Container
        podman run -d --name $Container -p "${Port}:8080" -v "${Volume}:/app/data" --userns=keep-id $Image
        Write-Host "Restarted at http://localhost:$Port/"
    }
    "logs" {
        podman logs -f $Container
    }
}
