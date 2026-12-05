@echo off
REM Commit de toutes les modifications (ne pousse rien sur GitHub)
cd /d "%~dp0"
chcp 65001 >nul
(
  echo === Fichiers modifies ===
  git status --short
  echo.
  git add -A
  git commit -F scripts\commit-message.txt
  echo.
  echo === Dernier commit ===
  git log -1 --stat --format="%%h %%s%%n%%an, %%ad"
) > scripts\commit-log.txt 2>&1
type scripts\commit-log.txt
echo.
echo Termine. Pour envoyer sur GitHub et redeployer : git push
pause
