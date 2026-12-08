"""Managed top-level windows for the HTML surfaces and notifications."""

import sys
from collections import deque

from PySide6.QtCore import QObject, QRect, QSize, Qt, QTimer
from PySide6.QtGui import QColor, QRegion
from PySide6.QtWebEngineCore import QWebEngineSettings
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtWidgets import QLabel, QWidget

if sys.platform == "win32":
    from ctypes.wintypes import MSG


FRAMELESS = Qt.WindowType.FramelessWindowHint | Qt.WindowType.CustomizeWindowHint
TITLE_ONLY = Qt.WindowType.WindowTitleHint | Qt.WindowType.CustomizeWindowHint
TOOL = Qt.WindowType.Tool | FRAMELESS
SC_SIZE, SC_MOVE, SC_MINIMIZE, SC_MAXIMIZE, SC_CLOSE = 0xF000, 0xF010, 0xF020, 0xF030, 0xF060


def system_command(event_type, message) -> int | None:
    if sys.platform == "win32" and event_type == b"windows_generic_MSG":
        msg = MSG.from_address(int(message))
        if msg.message == 0x0112:  # WM_SYSCOMMAND
            return msg.wParam & 0xFFF0
    return None


class ManagedWindow:
    def closeEvent(self, event) -> None:
        event.ignore()

    def nativeEvent(self, event_type, message):
        if system_command(event_type, message) in (SC_SIZE, SC_MOVE, SC_MINIMIZE, SC_MAXIMIZE, SC_CLOSE):
            return True, 0
        return super().nativeEvent(event_type, message)


class HtmlWindow(ManagedWindow, QWebEngineView):
    def __init__(self, title: str, css_height: int = 0, *, tool: bool = True) -> None:
        super().__init__(None)
        self.setWindowFlags((Qt.WindowType.Tool if tool else Qt.WindowType.Window) | TITLE_ONLY)
        self.setWindowTitle(title)
        self.setAttribute(Qt.WidgetAttribute.WA_QuitOnClose, False)
        self.setAttribute(Qt.WidgetAttribute.WA_ShowWithoutActivating, tool)
        self.page().setBackgroundColor(QColor("#151a15"))
        self.settings().setAttribute(QWebEngineSettings.WebAttribute.ShowScrollBars, False)
        self.css_height = css_height
        self.ready = False
        self.winId()

    @property
    def frame_padding(self) -> QSize:
        return self.frameSize() - self.size()

    def set_frame_size(self, size: QSize) -> None:
        client = (size - self.frame_padding).expandedTo(QSize(1, 1))
        if self.minimumSize() != client or self.maximumSize() != client:
            self.setFixedSize(client)


class NoticeWindow(ManagedWindow, QLabel):
    def __init__(self, text: str, kind: str) -> None:
        flags = (TOOL | Qt.WindowType.WindowDoesNotAcceptFocus | Qt.WindowType.WindowTransparentForInput
                 | Qt.WindowType.WindowStaysOnTopHint)
        super().__init__(text, None, flags)
        self.setObjectName("notice")
        self.setWindowTitle("\u6218\u573a\u901a\u77e5")
        self.setTextFormat(Qt.TextFormat.PlainText)
        self.setWordWrap(True)
        self.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.setAttribute(Qt.WidgetAttribute.WA_QuitOnClose, False)
        self.setAttribute(Qt.WidgetAttribute.WA_ShowWithoutActivating)
        self.border = "#83a897" if kind == "feed" else "#c8a464"

    def resizeEvent(self, event) -> None:
        super().resizeEvent(event)
        width, height = self.width(), self.height()
        radius = height // 2
        cap = QRegion(0, 0, height, height, QRegion.RegionType.Ellipse)
        middle = QRegion(radius, 0, width - 2 * radius, height)
        self.setMask(middle | cap | cap.translated(width - height, 0))
        self.setStyleSheet(
            f"QLabel#notice {{ background: #202922; color: #f2ebd9; font-size: 13px;"
            f"border: 2px solid {self.border}; border-radius: {radius}px; padding: 5px {radius}px; }}"
        )


class NotificationStack(QObject):
    def __init__(self, main_window: QWidget) -> None:
        super().__init__(main_window)
        self.main_window = main_window
        self.pending = deque()
        self.visible: dict[NoticeWindow, QTimer] = {}
        self.active = False

    def post(self, kind: str, text: str) -> None:
        self.pending.append((kind, text))
        self.fill()

    def bounds(self) -> QRect:
        return self.main_window.screen().availableGeometry().adjusted(12, 12, -12, -12)

    @staticmethod
    def notice_size(bounds: QRect) -> tuple[int, int]:
        width = max(0, min(272, bounds.width()))
        return width, min(64, width // 2)

    def set_active(self, active: bool) -> None:
        if active == self.active:
            return
        self.active = active
        if active:
            self.fill()
        else:
            for window, timer in self.visible.items():
                window.hide()
                if timer.isActive():
                    remaining = timer.remainingTime()
                    timer.stop()
                    timer.setInterval(max(1, remaining))

    def fill(self) -> None:
        if not self.active:
            return
        bounds = self.bounds()
        width, height = self.notice_size(bounds)
        capacity = min(4, (bounds.height() + 8) // (height + 8))
        while self.pending and width >= 112 and len(self.visible) < capacity:
            kind, text = self.pending.popleft()
            window = NoticeWindow(text, kind)
            duration = {"toast": 2200, "feed": 3200, "announce": 2800}.get(kind, 2200)
            timer = QTimer(window, singleShot=True, interval=min(duration, 1700) if len(self.pending) >= 4 else duration)
            timer.timeout.connect(lambda window=window: self.dismiss(window))
            self.visible[window] = timer
        self.reflow()
        for window, timer in self.visible.items():
            if not window.isVisible():
                window.show()
                timer.start()

    def reflow(self) -> None:
        if not self.visible:
            return
        bounds = self.bounds()
        y = bounds.y()
        width, height = self.notice_size(bounds)
        for window in self.visible:
            window.setGeometry(bounds.right() - width + 1, y, width, height)
            y += height + 8

    def dismiss(self, window: NoticeWindow) -> None:
        self.visible.pop(window).stop()
        window.hide()
        window.deleteLater()
        self.fill()

    def clear(self) -> None:
        self.pending.clear()
        for window, timer in self.visible.items():
            timer.stop()
            window.hide()
            window.deleteLater()
        self.visible.clear()
