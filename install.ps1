# Script de instalación rápida para el proyecto PSG
# Ejecutar con: .\install.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Instalación del Proyecto PSG" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar Node.js
Write-Host "Verificando Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error: Node.js no está instalado" -ForegroundColor Red
    Write-Host "Por favor instala Node.js 20.x o superior desde https://nodejs.org/" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Node.js instalado: $nodeVersion" -ForegroundColor Green

# Verificar Docker
Write-Host "Verificando Docker..." -ForegroundColor Yellow
$dockerVersion = docker --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error: Docker no está instalado" -ForegroundColor Red
    Write-Host "Por favor instala Docker desde https://www.docker.com/" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Docker instalado: $dockerVersion" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Instalando Backend" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Set-Location backend-psg
if (Test-Path "node_modules") {
    Write-Host "⚠ node_modules ya existe, omitiendo..." -ForegroundColor Yellow
} else {
    Write-Host "Instalando dependencias del backend..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Error al instalar dependencias del backend" -ForegroundColor Red
        exit 1
    }
    Write-Host "✓ Backend instalado correctamente" -ForegroundColor Green
}
Set-Location ..

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Instalando Frontend Web" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Set-Location front-psg
if (Test-Path "node_modules") {
    Write-Host "⚠ node_modules ya existe, omitiendo..." -ForegroundColor Yellow
} else {
    Write-Host "Instalando dependencias del frontend..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Error al instalar dependencias del frontend" -ForegroundColor Red
        exit 1
    }
    Write-Host "✓ Frontend instalado correctamente" -ForegroundColor Green
}
Set-Location ..

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Instalando App Móvil" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Set-Location app-movil
if (Test-Path "node_modules") {
    Write-Host "⚠ node_modules ya existe, omitiendo..." -ForegroundColor Yellow
} else {
    Write-Host "Instalando dependencias de la app móvil..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Error al instalar dependencias de la app móvil" -ForegroundColor Red
        exit 1
    }
    Write-Host "✓ App móvil instalada correctamente" -ForegroundColor Green
}
Set-Location ..

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   ¡Instalación Completada!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "Próximos pasos:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Iniciar Keycloak:" -ForegroundColor Yellow
Write-Host "   cd keycloack"
Write-Host "   Ejecutar comando Docker (ver comando-docker-keycloack.txt)"
Write-Host ""
Write-Host "2. Configurar Keycloak:" -ForegroundColor Yellow
Write-Host "   - Acceder a http://localhost:8080"
Write-Host "   - Seguir instrucciones en KEYCLOAK_SETUP.md"
Write-Host ""
Write-Host "3. Crear archivo .env en backend-psg:" -ForegroundColor Yellow
Write-Host "   Ver ejemplo en backend-psg/.env.example"
Write-Host ""
Write-Host "4. Iniciar Backend:" -ForegroundColor Yellow
Write-Host "   cd backend-psg"
Write-Host "   npm run start:dev"
Write-Host ""
Write-Host "5. Iniciar Frontend:" -ForegroundColor Yellow
Write-Host "   cd front-psg"
Write-Host "   npm run dev"
Write-Host ""
Write-Host "6. Iniciar App Móvil:" -ForegroundColor Yellow
Write-Host "   cd app-movil"
Write-Host "   Actualizar IPs en src/config/keycloak.config.js"
Write-Host "   npm start"
Write-Host ""
Write-Host "Para más información, consulta:" -ForegroundColor Cyan
Write-Host "  - README.md (documentación principal)"
Write-Host "  - KEYCLOAK_SETUP.md (configuración de Keycloak)"
Write-Host "  - QR_AUTH_GUIDE.md (sistema de autenticación QR)"
Write-Host ""
