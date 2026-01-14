# Exchange Application Launcher for VS Code Integrated Terminals
# Bu script tüm servisleri VS Code'un entegre terminallerinde başlatır

Write-Host "🚀 Exchange Uygulaması Başlatılıyor (VS Code Terminalleri)..." -ForegroundColor Cyan
Write-Host ""

# VS Code komut satırı aracını kullanarak terminalleri aç
# Her terminal için ayrı bir isim ve komut

# 1. PocketBase Terminal
Write-Host "📦 PocketBase terminali açılıyor..." -ForegroundColor Yellow
code --reuse-window --command "workbench.action.terminal.new" 2>$null
Start-Sleep -Milliseconds 500
code --reuse-window --command "workbench.action.terminal.renameWithArg" --args '{\"name\":\"📦 PocketBase\"}' 2>$null
Start-Sleep -Milliseconds 300

# 2. Backend Terminal
Write-Host "⚙️  Backend terminali açılıyor..." -ForegroundColor Yellow
code --reuse-window --command "workbench.action.terminal.new" 2>$null
Start-Sleep -Milliseconds 500
code --reuse-window --command "workbench.action.terminal.renameWithArg" --args '{\"name\":\"⚙️ Backend\"}' 2>$null
Start-Sleep -Milliseconds 300

# 3. Frontend Terminal
Write-Host "🎨 Frontend terminali açılıyor..." -ForegroundColor Yellow
code --reuse-window --command "workbench.action.terminal.new" 2>$null
Start-Sleep -Milliseconds 500
code --reuse-window --command "workbench.action.terminal.renameWithArg" --args '{\"name\":\"🎨 Frontend\"}' 2>$null

Write-Host ""
Write-Host "✅ VS Code'da 3 terminal açıldı!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Şimdi her terminalde sırayla şu komutları çalıştırın:" -ForegroundColor Cyan
Write-Host ""
Write-Host "   Terminal 1 (📦 PocketBase):" -ForegroundColor White
Write-Host "   .\pocketbase.exe serve" -ForegroundColor Gray
Write-Host ""
Write-Host "   Terminal 2 (⚙️ Backend):" -ForegroundColor White
Write-Host "   cd backend; npm start" -ForegroundColor Gray
Write-Host ""
Write-Host "   Terminal 3 (🎨 Frontend):" -ForegroundColor White
Write-Host "   cd frontend; npm run dev" -ForegroundColor Gray
Write-Host ""
