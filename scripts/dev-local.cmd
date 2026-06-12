@echo off
cd /d "%~dp0.."
"%CD%\.tools\node\npm.cmd" run dev -- --hostname 127.0.0.1 --port 3000 > "%CD%\.next-dev.out.log" 2> "%CD%\.next-dev.err.log"
