@echo off
chcp 65001 >nul
title 課問 KeWen Lite
cd /d "%~dp0"
call _find_python.cmd || exit /b
%PY% server.py
if errorlevel 1 pause
