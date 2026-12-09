@echo off
REM Commit de toutes les modifications puis envoi sur GitHub (Vercel redeploie ensuite)
cd /d "%~dp0"
chcp 65001 >nul
(
  echo === Fichiers modifies ===
  git status --short
  echo.
  git add -A
  git commit -F scripts\commit-message.txt
  echo.
  echo === Envoi sur GitHub ===
  git push
  if errorlevel 1 (echo PUSH_ECHEC) else (echo PUSH_OK)
  echo.
  git log -1 --oneline
  git status -sb
) > scripts\push-log.txt 2>&1
type scripts\push-log.txt
echo.
echo Termine. Cette fenetre se ferme dans 15 secondes.
timeout /t 15 >nul
