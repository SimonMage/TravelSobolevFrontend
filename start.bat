@echo off
echo ========================================
echo   Travel Planner - Frontend
echo ========================================
echo.
echo Avvio del server di sviluppo React...
echo.

cd /d "%~dp0"

REM Verifica se node_modules esiste
if not exist "node_modules\" (
    echo Node modules non trovati. Installazione dipendenze...
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo ERRORE: Installazione dipendenze fallita!
        pause
        exit /b 1
    )
)

echo.
echo Avvio dell'applicazione...
echo L'applicazione si aprira automaticamente nel browser su http://localhost:3000
echo.
echo Premi CTRL+C per fermare il server
echo.

call npm start

pause
