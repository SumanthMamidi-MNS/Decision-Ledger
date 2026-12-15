@echo off
setlocal
cd /d "%~dp0"
echo === Decision Ledger: build and deploy to Jira (Forge) ===

where node >nul 2>nul || (echo [X] Node.js not found. Install Node 22 or 24 LTS from https://nodejs.org & exit /b 1)

if not exist node_modules (
  echo [..] Installing project dependencies...
  call npm install --no-fund --no-audit || (echo [X] npm install failed & exit /b 1)
)

echo [..] Running unit tests...
call npm test --silent || (echo [X] Tests failed & exit /b 1)

call npx forge whoami >nul 2>nul || (
  echo [X] Not logged in to Forge. Run:  npx forge login
  echo     Create an API token at https://id.atlassian.com/manage-profile/security/api-tokens
  exit /b 1
)

findstr /c:"REPLACE-WITH-forge-register" manifest.yml >nul && (
  echo [X] App not registered yet. Run once:  npx forge register
  exit /b 1
)

echo [..] Deploying to the development environment...
call npx forge deploy --non-interactive -e development || (echo [X] Deploy failed & exit /b 1)

if not exist .forge-site (
  echo [!] Deployed. To install, run once:
  echo     npx forge install --product jira --site YOUR-SITE.atlassian.net -e development
  echo     then save your site name in a file called .forge-site to auto-open it next time.
  exit /b 0
)

set /p SITE=<.forge-site
call npx forge install --non-interactive --upgrade --product jira --site %SITE% -e development >nul 2>nul
echo [OK] Opening https://%SITE%/jira
start "" "https://%SITE%/jira"
endlocal
