@echo off
title CardPro - Servidor Local
cd /d "%~dp0"
echo Iniciando servidor de desarrollo Astro en http://localhost:4321 ...
echo Presiona Ctrl+C para detener el servidor.
start "" http://localhost:4321
call npm.cmd run dev
pause
