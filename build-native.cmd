@echo off
setlocal
cd /d "%~dp0"
set "SG_CSC=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%SG_CSC%" set "SG_CSC=%WINDIR%\Microsoft.NET\Framework\v4.0.30319\csc.exe"
if not exist "%SG_CSC%" (
  echo .NET Framework compiler was not found. Use the Windows release ZIP.
  exit /b 1
)
"%SG_CSC%" /nologo /warnaserror /target:exe /optimize+ /reference:System.Web.Extensions.dll /out:"%~dp0agent\ScreenGuide.exe" "%~dp0agent\ScreenGuide.cs"
exit /b %errorlevel%
