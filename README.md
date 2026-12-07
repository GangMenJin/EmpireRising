# Empire Rising

## Run on Windows

Launch `run_desktop.bat`, or run `python desktop_app.py` after installing `requirements.txt`.
The launcher starts a local asset server itself. Opening `index.html` in a browser still runs
the single-page version, including touch controls.

The desktop app uses hardware acceleration where Qt WebEngine and the driver support it.
If the GPU renderer fails at startup, the app retries in software for that launch only.
Use `run_desktop.bat --software` to select software rendering manually, or
`run_desktop.bat --enable-gpu` to try GPU rendering with Chromium's GPU blocklist bypassed.

## Controls

- Hover over a core, unit, or building to inspect it. Select a building to preview its placement.
- Left-click to place or issue orders. Drag to pan, or drag with the middle button to pan without
  issuing an order. Use the wheel to zoom around the pointer. Right-click to cancel placement.
- Touch still supports tap, drag, and two-finger zoom. The minimap works with both mouse and touch.
- The status bar and placement bar are separate movable windows. Use the battlefield's Window menu
  or `F8` to reopen and rearrange them.
- Battlefield notifications each open a temporary, click-through window. Damage to the player's
  core shakes the battlefield window. Low health scales it down to 72% of its normal dimensions,
  never below 640 by 345 logical pixels. Restarting restores its full size.

## Verification

```powershell
python tools/qt-test-shake.py
python tools/qt-test-shake.py --software
python -m pip install playwright
python -m playwright install chromium
python tools/test-pointer-input.py
```
