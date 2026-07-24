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
        docker build -t $Image .
    }
    "start" {
        docker run -d --name $Container -p "${Port}:8080" -v "${Volume}:/app/data" $Image
        Write-Host "Started at http://localhost:$Port/"
    }
    "stop" {
        docker stop $Container
        docker rm $Container
    }
    "restart" {
        docker stop $Container; docker rm $Container
        docker run -d --name $Container -p "${Port}:8080" -v "${Volume}:/app/data" $Image
        Write-Host "Restarted at http://localhost:$Port/"
    }
    "logs" {
        docker logs -f $Container
    }
}
