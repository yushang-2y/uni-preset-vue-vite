# 检查构建结果
Write-Host "正在检查构建结果..." -ForegroundColor Yellow

if (Test-Path "dist\mp-weixin") {
    Write-Host "`n✅ 构建成功！" -ForegroundColor Green
    Write-Host "构建输出目录: dist\mp-weixin`n" -ForegroundColor Cyan
    
    Write-Host "构建产物文件列表:" -ForegroundColor Yellow
    Get-ChildItem "dist\mp-weixin" -Recurse -File | Select-Object -First 20 FullName
    
    Write-Host "`n主要文件:" -ForegroundColor Yellow
    Get-ChildItem "dist\mp-weixin" -File | Select-Object Name, Length, LastWriteTime
} else {
    Write-Host "`n❌ 构建失败：dist\mp-weixin 目录不存在" -ForegroundColor Red
    Write-Host "`n正在尝试重新构建..." -ForegroundColor Yellow
    
    npm run build:mp-weixin
    
    Start-Sleep -Seconds 5
    
    if (Test-Path "dist\mp-weixin") {
        Write-Host "`n✅ 重新构建成功！" -ForegroundColor Green
    } else {
        Write-Host "`n❌ 重新构建仍然失败，请检查错误信息" -ForegroundColor Red
    }
}
