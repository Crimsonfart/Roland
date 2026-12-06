@echo off
setlocal EnableExtensions
title Ancient Light - Video selbst rendern
cd /d "%~dp0"
set "KIT=%~dp0"
set "TOOLS=%KIT%tools"
set "NODEVER=v22.12.0"
set "NODEDIR=%TOOLS%\node-%NODEVER%-win-x64"
set "FFDIR=%TOOLS%\ffmpeg"
set "OUTF=Ancient-Light-4K.mp4"
if /i "%~1"=="--hd" set "OUTF=Ancient-Light-1080p.mp4"
echo.
echo   ==========================================================
echo     ANCIENT LIGHT  -  Video in 4K auf diesem PC rendern
echo   ==========================================================
echo.
echo   Beim ersten Start werden Node.js und FFmpeg in den Ordner
echo   "tools" heruntergeladen (ca. 250 MB). Es wird nichts
echo   installiert und nichts ausserhalb dieses Ordners veraendert.
echo.

where curl.exe >nul 2>nul || goto :nocurl
where tar.exe >nul 2>nul || goto :nocurl
if not exist "%TOOLS%" mkdir "%TOOLS%"

rem ---------- 1. Node.js (portable) ----------
if exist "%NODEDIR%\node.exe" goto :haveNode
echo   [1/4] Lade Node.js ...
curl.exe -L --fail --progress-bar -o "%TOOLS%\node.zip" "https://nodejs.org/dist/%NODEVER%/node-%NODEVER%-win-x64.zip" || goto :dlfail
tar.exe -xf "%TOOLS%\node.zip" -C "%TOOLS%" || goto :dlfail
del "%TOOLS%\node.zip"
:haveNode
echo   [1/4] Node.js ist bereit.
set "PATH=%NODEDIR%;%PATH%"

rem ---------- 2. FFmpeg (portable) ----------
if exist "%FFDIR%\bin\ffmpeg.exe" goto :haveFF
echo   [2/4] Lade FFmpeg ...
curl.exe -L --fail --progress-bar -o "%TOOLS%\ffmpeg.zip" "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip" || goto :dlfail
tar.exe -xf "%TOOLS%\ffmpeg.zip" -C "%TOOLS%" || goto :dlfail
if exist "%FFDIR%" rmdir /s /q "%FFDIR%"
move "%TOOLS%\ffmpeg-master-latest-win64-gpl" "%FFDIR%" >nul || goto :dlfail
del "%TOOLS%\ffmpeg.zip"
:haveFF
echo   [2/4] FFmpeg ist bereit.

rem ---------- 3. Render-Komponente (steuert Edge oder Chrome) ----------
if exist "%KIT%render\node_modules\playwright-core\package.json" goto :havePW
echo   [3/4] Installiere die Render-Komponente ...
pushd "%KIT%render"
call "%NODEDIR%\npm.cmd" install --no-audit --no-fund --loglevel=error
set "NPMERR=%errorlevel%"
popd
if not "%NPMERR%"=="0" goto :npmfail
:havePW
echo   [3/4] Render-Komponente ist bereit.

rem ---------- 4. Rendern ----------
echo   [4/4] Rendere den Film ...
echo.
"%NODEDIR%\node.exe" "%KIT%render\render.js" %*
if errorlevel 1 goto :renderfail
echo.
echo   ==========================================================
echo     FERTIG!  Das Video liegt im Kit-Ordner:
echo     %OUTF%
echo   ==========================================================
if exist "%KIT%%OUTF%" explorer.exe /select,"%KIT%%OUTF%"
echo.
pause
exit /b 0

:nocurl
echo.
echo   FEHLER: curl.exe oder tar.exe fehlt. Dafuer wird Windows 10
echo   (Version 1803 oder neuer) oder Windows 11 benoetigt.
goto :end
:dlfail
echo.
echo   FEHLER: Der Download hat nicht geklappt. Bitte die Internet-
echo   verbindung pruefen und START.bat nochmals starten.
goto :end
:npmfail
echo.
echo   FEHLER: Die Render-Komponente konnte nicht installiert werden.
echo   Bitte die Internetverbindung pruefen und START.bat nochmals starten.
goto :end
:renderfail
echo.
echo   Das Rendern wurde abgebrochen. Einfach START.bat nochmals starten:
echo   bereits fertige Teile werden weiterverwendet.
:end
echo.
pause
exit /b 1
