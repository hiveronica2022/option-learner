@echo off
echo 正在启动期权学习实验室服务器...
echo.

REM 获取本机IP地址
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
    set IP=%%a
    goto :found
)

:found
set IP=%IP:~1%

echo ========================================
echo 期权学习实验室已启动！
echo ========================================
echo.
echo 电脑访问: http://localhost:8000
echo 手机访问: http://%IP%:8000
echo.
echo 确保手机和电脑在同一WiFi网络下
echo 按 Ctrl+C 停止服务器
echo ========================================
echo.

python -m http.server 8000