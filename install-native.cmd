@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
if not exist "%~dp0agent\ScreenGuide.exe" call "%~dp0build-native.cmd"
if not exist "%~dp0agent\ScreenGuide.exe" (
  echo 연결 도구를 빌드하지 못했습니다. GitHub의 Windows 배포 ZIP을 사용하세요.
  pause
  exit /b 1
)
echo Screen Guide: 현재 Windows 계정에 Chrome 연결 도구 위치를 등록합니다.
echo 이 폴더를 유지하세요. 관리자 권한과 네트워크 포트는 필요 없습니다.
"%~dp0agent\ScreenGuide.exe" install
if errorlevel 1 (
  echo 등록에 실패했습니다. 위 메시지를 확인하세요.
) else (
  echo 다음: 안내할 웹페이지에서 확장 아이콘 - 이 탭을 AI 에이전트에 연결.
)
pause
