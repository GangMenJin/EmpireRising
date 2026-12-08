"""Build the Windows source package served by GitHub Pages."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
DOWNLOAD = ROOT / "docs" / "downloads" / "empire-rising-windows.zip"
FILES = (
    "LICENSE",
    "README.md",
    "THIRD_PARTY_NOTICES.md",
    "desktop/desktop_app.py",
    "desktop/desktop_panel.html",
    "desktop/desktop_panels.py",
    "desktop/requirements.txt",
    "desktop/run_desktop.bat",
    "docs/game.html",
    "docs/play/game.js",
    "docs/play/lucide.LICENSE",
    "docs/play/lucide.min.js",
    "docs/play/mark.svg",
    "docs/play/mouse-hover.js",
    "docs/play/styles.css",
)


def main() -> None:
    DOWNLOAD.parent.mkdir(parents=True, exist_ok=True)
    temporary = DOWNLOAD.with_suffix(".zip.tmp")
    with ZipFile(temporary, "w") as archive:
        for filename in FILES:
            entry = ZipInfo(f"empire-rising/{filename}")
            data = (ROOT / filename).read_bytes().replace(b"\r\n", b"\n")
            if filename.endswith(".bat"):
                data = data.replace(b"\n", b"\r\n")
            archive.writestr(entry, data, ZIP_DEFLATED, compresslevel=9)
    temporary.replace(DOWNLOAD)
    print(DOWNLOAD.relative_to(ROOT))


if __name__ == "__main__":
    main()
