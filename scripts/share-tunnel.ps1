# Cloudflare Quick Tunnel Launcher for Dallex AutoERP
# Builds the app, starts production server, and exposes via public HTTPS tunnel

Write-Host "=== Dallex AutoERP Public Share Setup ===" -ForegroundColor Cyan

# Refresh PATH to ensure cloudflared is accessible
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# Check if cloudflared is available
try {
    $cloudflaredVersion = & cloudflared --version 2>&1
    Write-Host "[OK] Cloudflared installed: $cloudflaredVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Cloudflared not found. Install it first with:" -ForegroundColor Red
    Write-Host "  winget install --id Cloudflare.cloudflared --accept-package-agreements --accept-source-agreements" -ForegroundColor Yellow
    exit 1
}

# Check if build artifacts exist
$distExists = Test-Path "dist/index.html"
$serverExists = Test-Path "server.js"

if (-not $distExists -or -not $serverExists) {
    Write-Host "Building production artifacts..." -ForegroundColor Yellow
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Build failed" -ForegroundColor Red
        exit 1
    }
    Write-Host "[OK] Build complete" -ForegroundColor Green
}

# Check if port 3000 is already in use
$portInUse = $false
try {
    $tcpClient = New-Object System.Net.Sockets.TcpClient
    $tcpClient.Connect("127.0.0.1", 3000)
    $tcpClient.Close()
    $portInUse = $true
} catch {
    $portInUse = $false
}

$serverProcess = $null
$serverLogFile = "server-output.log"

if (-not $portInUse) {
    Write-Host "Starting production server on http://localhost:3000..." -ForegroundColor Yellow
    
    # Remove old log file if exists
    if (Test-Path $serverLogFile) {
        Remove-Item $serverLogFile -Force
    }
    
    # Start server with output redirection for error visibility
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = "node"
    $psi.Arguments = "server.js"
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.EnvironmentVariables["NODE_ENV"] = "production"
    $psi.EnvironmentVariables["VITE_API_BASE_URL"] = ""
    
    $serverProcess = New-Object System.Diagnostics.Process
    $serverProcess.StartInfo = $psi
    
    # Capture output for diagnostics
    $outputBuilder = New-Object System.Text.StringBuilder
    $errorBuilder = New-Object System.Text.StringBuilder
    
    $outputHandler = {
        if (-not [string]::IsNullOrEmpty($EventArgs.Data)) {
            $Event.MessageData.AppendLine($EventArgs.Data) | Out-Null
        }
    }
    
    $outputEvent = Register-ObjectEvent -InputObject $serverProcess -EventName OutputDataReceived -Action $outputHandler -MessageData $outputBuilder
    $errorEvent = Register-ObjectEvent -InputObject $serverProcess -EventName ErrorDataReceived -Action $outputHandler -MessageData $errorBuilder
    
    $serverProcess.Start() | Out-Null
    $serverProcess.BeginOutputReadLine()
    $serverProcess.BeginErrorReadLine()
    
    # Wait for server to be ready (check if port accepts connections)
    $maxWait = 60
    $waited = 0
    $serverReady = $false
    
    Write-Host "Waiting for server to start (timeout: ${maxWait}s)..." -ForegroundColor Yellow
    
    while ($waited -lt $maxWait) {
        Start-Sleep -Seconds 1
        $waited++
        
        # Check if process exited early
        if ($serverProcess.HasExited) {
            Write-Host ""
            Write-Host "[ERROR] Server process exited with code: $($serverProcess.ExitCode)" -ForegroundColor Red
            Write-Host "--- Server Output ---" -ForegroundColor Yellow
            Write-Host $outputBuilder.ToString()
            Write-Host "--- Server Errors ---" -ForegroundColor Yellow
            Write-Host $errorBuilder.ToString()
            Unregister-Event -SourceIdentifier $outputEvent.Name -Force
            Unregister-Event -SourceIdentifier $errorEvent.Name -Force
            exit 1
        }
        
        # Test if port 3000 is accepting connections (any response = server listening)
        try {
            $tcpClient = New-Object System.Net.Sockets.TcpClient
            $tcpClient.Connect("127.0.0.1", 3000)
            $tcpClient.Close()
            $serverReady = $true
            Write-Host "[OK] Server ready at http://localhost:3000" -ForegroundColor Green
            break
        } catch {
            # Server not ready yet, continue waiting
        }
        
        if ($waited % 5 -eq 0) {
            Write-Host "  Still waiting... ($waited/${maxWait}s)" -ForegroundColor Gray
        }
    }
    
    if (-not $serverReady) {
        Write-Host ""
        Write-Host "[ERROR] Server failed to start within ${maxWait}s" -ForegroundColor Red
        Write-Host "--- Server Output ---" -ForegroundColor Yellow
        Write-Host $outputBuilder.ToString()
        Write-Host "--- Server Errors ---" -ForegroundColor Yellow
        Write-Host $errorBuilder.ToString()
        
        if ($serverProcess -and -not $serverProcess.HasExited) {
            Stop-Process -Id $serverProcess.Id -Force -ErrorAction SilentlyContinue
        }
        Unregister-Event -SourceIdentifier $outputEvent.Name -Force
        Unregister-Event -SourceIdentifier $errorEvent.Name -Force
        exit 1
    }
    
    # Clean up event handlers
    Unregister-Event -SourceIdentifier $outputEvent.Name -Force
    Unregister-Event -SourceIdentifier $errorEvent.Name -Force
    
} else {
    Write-Host "[OK] Server already running on http://localhost:3000" -ForegroundColor Green
}

Write-Host ""
Write-Host "Starting Cloudflare Quick Tunnel..." -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the tunnel" -ForegroundColor Yellow
Write-Host ""

# Start cloudflared tunnel in foreground (prints public URL)
try {
    & cloudflared tunnel --url http://localhost:3000
} finally {
    # Clean up: stop server if we started it
    if ($serverProcess -and -not $serverProcess.HasExited) {
        Write-Host ""
        Write-Host "Stopping server..." -ForegroundColor Yellow
        Stop-Process -Id $serverProcess.Id -Force -ErrorAction SilentlyContinue
        Write-Host "[OK] Server stopped" -ForegroundColor Green
    }
}
