# Empire Rising

A three-faction, real-time strategy game built with HTML Canvas and a Qt WebEngine desktop shell.

| Path | Contents |
| --- | --- |
| `docs/` | GitHub Pages guide, browser game and Windows download |
| `docs/game.html`, `docs/play/` | The same game page and assets used by the browser and desktop builds |
| `desktop/` | Windows launcher, PySide6 shell and download builder |
| `mobile/` | Reserved for a future native mobile client; touch works in the browser today |

## Play

On Windows with Python 3.10 or newer in `PATH`, double-click `desktop\run_desktop.bat`.
The launcher installs PySide6 on first run. To start from a terminal:

```powershell
python -m pip install -r desktop/requirements.txt
python desktop/desktop_app.py
```

The desktop build uses GPU acceleration when supported. Pass `--software` to select
software rendering or `--enable-gpu` to try GPU rendering with Chromium's blocklist bypassed.
A startup renderer failure falls back to software for that launch only.

Open `docs/game.html` in a browser to play without Python. On the desktop, the start
window closes on deployment and reopens when returning to faction selection. The status
and placement bars follow the battlefield when it is minimized or restored. Press `P`
to pause or resume. `Esc` cancels an armed placement first. The start and pause screens
include the full control guide, and only the start screen can show scrollbars.

## Publish to GitHub Pages

Regenerate the Windows source ZIP after changing a runtime file or this README:

```powershell
python desktop/build_download.py
```

Commit the archive along with its sources. In the repository's **Settings > Pages**,
select **Deploy from a branch**, choose `main` and `/docs`, and save. The site uses
relative links for the guide, browser game, and ZIP so that it also works at a
project URL below the domain root. Open the site at `https://<user>.github.io/<repository>`
and the browser game at `https://<user>.github.io/<repository>/game`. GitHub Pages may
append a slash to the site root, but the game link needs neither `.html` nor a final slash.

## Verification

```powershell
python tools/qt-test-shake.py
python tools/qt-test-shake.py --software
python -m pip install playwright
python -m playwright install chromium
python tools/test-pointer-input.py
python tools/test-pages.py
```

## License

Copyright (C) 2026 Empire Rising contributors. The project is licensed under GNU GPL
version 3 only, without warranty. See [LICENSE](LICENSE) and
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for separately licensed dependencies.
