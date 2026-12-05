@echo off
rem Double-cliquez : prepare la base (migration + seed) puis lance le build et le lint.
rem Journal : scripts\setup-log.txt
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup.ps1"
echo.
echo Termine. Vous pouvez fermer cette fenetre.
pause
