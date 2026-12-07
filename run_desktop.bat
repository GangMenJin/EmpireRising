@echo off
cd /d "%~dp0"
if /i "%~1"=="--software" set "CORE_BATTLE_SOFTWARE=1"
if /i "%~1"=="software" set "CORE_BATTLE_SOFTWARE=1"
if /i "%~1"=="--enable-gpu" set "CORE_BATTLE_FORCE_GPU=1"
if /i "%~1"=="enable-gpu" set "CORE_BATTLE_FORCE_GPU=1"
python -c "import PySide6" >nul 2>&1
if errorlevel 1 (
  python -m pip install -r requirements-desktop.txt
  if errorlevel 1 (
    echo Failed to install PySide6.
    pause
    exit /b 1
  )
)
if defined CORE_BATTLE_FORCE_GPU (
  start "" pythonw desktop_app.py --enable-gpu
) else if defined CORE_BATTLE_SOFTWARE (
  start "" pythonw desktop_app.py --software
) else (
  start "" pythonw desktop_app.py
)
if errorlevel 1 (
  echo Failed to launch the desktop app.
  pause
  exit /b 1
)
