@echo off
rem 找 Python：先試 py 啟動器，再試 python（避開 Microsoft Store 的假 python）
set "PY="
py -3 -c "import sys; sys.exit(0 if sys.version_info>=(3,8) else 1)" >nul 2>&1 && set "PY=py -3"
if not defined PY python -c "import sys; sys.exit(0 if sys.version_info>=(3,8) else 1)" >nul 2>&1 && set "PY=python"
if defined PY exit /b 0
echo.
echo  [!] 這台電腦還沒有 Python 3.8 以上。
echo.
choice /c YN /m "  要用 winget 自動安裝 Python 3.12 嗎？(Y=是 / N=否)"
if errorlevel 2 goto manual
winget install -e --id Python.Python.3.12 --scope user --accept-package-agreements --accept-source-agreements
if errorlevel 1 goto manual
echo.
echo  Python 安裝好了。請「關掉這個視窗」再雙擊一次啟動檔。
pause
exit /b 1
:manual
echo.
echo  請到 https://www.python.org/downloads/ 下載安裝，
echo  安裝時記得勾選「Add python.exe to PATH」，裝好後再雙擊一次啟動檔。
start "" https://www.python.org/downloads/
pause
exit /b 1
