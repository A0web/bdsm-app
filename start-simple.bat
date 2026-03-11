@echo off

REM Simple start script for BDSM test server
REM Created to fix encoding issues in original start.bat

set "NODE_PATH=C:\Program Files\nodejs\node.exe"
set "SERVER_FILE=server.js"

echo Starting BDSM Test Server...
echo =========================
echo.

REM Check if node.exe exists at expected location
if not exist "%NODE_PATH%" (
    echo ERROR: Node.js not found at %NODE_PATH%
    echo Please install Node.js first
    echo.
    pause
    exit /b 1
)

REM Check if server.js exists
if not exist "%SERVER_FILE%" (
    echo ERROR: server.js not found in current directory
    echo.
    pause
    exit /b 1
)

REM Start the server
echo Running: %NODE_PATH% %SERVER_FILE%
echo.
"%NODE_PATH%" "%SERVER_FILE%"

REM If server crashes, show error message
if errorlevel 1 (
    echo.
    echo ERROR: Server crashed with error code %errorlevel%
    echo.
    pause
    exit /b %errorlevel%
)
