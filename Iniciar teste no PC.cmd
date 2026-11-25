@echo off
setlocal
cd /d "%~dp0sobrevivelar-mobile"
where node >nul 2>nul
if errorlevel 1 (
  echo Instale o Node.js antes de iniciar o aplicativo.
  pause
  exit /b 1
)
if not exist .env (
  echo O arquivo .env do aplicativo precisa estar configurado.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Preparando o aplicativo. Aguarde...
  call npm.cmd ci
  if errorlevel 1 (
    echo Nao foi possivel preparar o aplicativo. Confira a internet.
    pause
    exit /b 1
  )
)
node -e "fetch('http://localhost:8082',{signal:AbortSignal.timeout(2000)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1));" >nul 2>nul
if not errorlevel 1 (
  start "" "http://localhost:8082"
  exit /b 0
)
echo Abrindo o SobreviveLar no navegador...
echo Mantenha esta janela aberta durante o teste.
call npm.cmd run web -- --host localhost --port 8082
if errorlevel 1 pause
