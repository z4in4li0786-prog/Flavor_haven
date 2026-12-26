@echo off
cd /d "%~dp0"
if not exist .env (
  echo [ERROR] .env not found. Copy .env.example to .env and fill in MONGODB_URI.
  exit /b 1
)
echo [INFO] Starting PHP server at http://localhost:8000
echo [INFO] Open http://localhost:8000/index.html in your browser
echo [INFO] Press Ctrl+C to stop
php -S localhost:8000
