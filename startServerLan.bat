@echo off
chcp 65001 >nul
title 課問 KeWen Lite（區網模式）
cd /d "%~dp0"
call _find_python.cmd || exit /b
echo  第一次使用時 Windows 防火牆會跳出詢問，請按「允許存取」。
%PY% server.py --lan
if errorlevel 1 pause
