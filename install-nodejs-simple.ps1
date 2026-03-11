<#
Simple PowerShell script to install Node.js on Windows
This script uses Winget to install Node.js
#>

# Enable strict mode
Set-StrictMode -Version Latest

# Change to UTF-8 encoding
$OutputEncoding = [System.Text.UTF8Encoding]::new()

# Function to write colored messages
function Write-Message {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

Write-Message "=== BDSM Test Website - Node.js Installation Script ===" "Cyan"
Write-Message ""

# Check if Winget is available
Write-Message "Checking if Winget is available..." "Yellow"
try {
    winget --version > $null 2>&1
    Write-Message "✓ Winget is available" "Green"
} catch {
    Write-Message "✗ Winget is not available" "Red"
    Write-Message "Please update Windows or install the App Installer from Microsoft Store" "Red"
    Write-Message "Press any key to exit..." "Yellow"
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

# Install Node.js
Write-Message ""
Write-Message "Installing Node.js..." "Yellow"
try {
    Write-Message "Running: winget install OpenJS.NodeJS --accept-package-agreements --accept-source-agreements" "White"
    winget install OpenJS.NodeJS --accept-package-agreements --accept-source-agreements
    Write-Message "✓ Node.js installation completed successfully" "Green"
} catch {
    Write-Message "✗ Node.js installation failed" "Red"
    Write-Message "Error: $($_.Exception.Message)" "Red"
    Write-Message "Press any key to exit..." "Yellow"
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

# Verify Node.js installation
Write-Message ""
Write-Message "Verifying Node.js installation..." "Yellow"
try {
    Write-Message "Running: node --version" "White"
    $nodeVersion = node --version
    Write-Message "✓ Node.js version: $nodeVersion" "Green"
    
    Write-Message "Running: npm --version" "White"
    $npmVersion = npm --version
    Write-Message "✓ npm version: $npmVersion" "Green"
} catch {
    Write-Message "✗ Node.js verification failed" "Red"
    Write-Message "Error: $($_.Exception.Message)" "Red"
    Write-Message "Press any key to exit..." "Yellow"
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

# Install project dependencies
Write-Message ""
Write-Message "Installing project dependencies..." "Yellow"
try {
    Write-Message "Running: npm install" "White"
    npm install
    Write-Message "✓ Project dependencies installed successfully" "Green"
} catch {
    Write-Message "✗ Project dependencies installation failed" "Red"
    Write-Message "Error: $($_.Exception.Message)" "Red"
    Write-Message "Press any key to exit..." "Yellow"
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

Write-Message ""
Write-Message "=== Installation Complete ===" "Cyan"
Write-Message ""
Write-Message "To start the server:" "White"
Write-Message "1. Run: npm start" "Green"
Write-Message "2. Or run: node server.js" "Green"
Write-Message "3. Or double-click start.bat" "Green"
Write-Message ""
Write-Message "The server will run on http://localhost:3000" "Yellow"
Write-Message ""
Write-Message "Press any key to exit..." "Yellow"
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
