"""Native control surfaces for the single WebEngine battlefield."""

from collections import deque
from xml.etree.ElementTree import Element, SubElement, tostring

from PySide6.QtCore import QByteArray, QObject, QPoint, QRect, QSize, Qt, QTimer, Signal
from PySide6.QtGui import QIcon, QPainter, QPixmap
from PySide6.QtSvg import QSvgRenderer
from PySide6.QtWidgets import (
    QHBoxLayout, QLabel, QProgressBar, QSizePolicy, QToolButton, QVBoxLayout, QWidget,
)


PANEL_STYLE = """
QWidget#panel { background: #1c231e; color: #ebe7d9; }
QLabel { color: #ebe7d9; }
QToolButton {
    color: #ebe7d9; background: #252e27; border: 1px solid #49574a;
    border-radius: 5px; padding: 3px 7px;
}
QToolButton:hover { background: #354438; border-color: #b8a46f; }
QToolButton:pressed, QToolButton[active="true"] { background: #4b402a; border-color: #d2af67; }
QToolButton[unavailable="true"], QToolButton:disabled { color: #a5aa9c; background: #1c231e; }
QProgressBar { background: #39423a; border: 0; border-radius: 2px; }
QProgressBar::chunk { background: #c1a367; border-radius: 2px; }
"""


class IconSet:
    def __init__(self) -> None:
        self.icons = {}

    def load(self, definitions: dict) -> None:
        # These are the same Lucide definitions the browser renders.
        for name, shapes in definitions.items():
            svg = Element("svg", {
                "xmlns": "http://www.w3.org/2000/svg", "viewBox": "0 0 24 24",
                "fill": "none", "stroke": "#e5c784", "stroke-width": "2",
                "stroke-linecap": "round", "stroke-linejoin": "round",
            })
            for tag, attributes in shapes:
                SubElement(svg, tag, {key: str(value) for key, value in attributes.items()})
            renderer = QSvgRenderer(QByteArray(tostring(svg)))
            icon = QIcon()
            for scale in (1, 2):
                pixmap = QPixmap(24 * scale, 24 * scale)
                pixmap.fill(Qt.GlobalColor.transparent)
                painter = QPainter(pixmap)
                renderer.render(painter)
                painter.end()
                pixmap.setDevicePixelRatio(scale)
                icon.addPixmap(pixmap)
            self.icons[name] = icon

    def apply(self, button: QToolButton, name: str) -> None:
        icon = self.icons.get(name)
        if icon is not None and button.property("iconName") != name:
            button.setIcon(icon)
            button.setProperty("iconName", name)


def label(text: str = "") -> QLabel:
    item = QLabel(text)
    item.setTextFormat(Qt.TextFormat.PlainText)
    return item


def set_text(widget, text: str) -> None:
    if widget.text() != text:
        widget.setText(text)


def set_flag(button: QToolButton, name: str, value: bool) -> None:
    if button.property(name) == value:
        return
    button.setProperty(name, value)
    button.style().unpolish(button)
    button.style().polish(button)
    button.update()


class GamePanel(QWidget):
    command = Signal(str, str)

    def __init__(self, parent: QWidget, title: str, icons: IconSet) -> None:
        flags = (Qt.WindowType.Tool | Qt.WindowType.WindowTitleHint
                 | Qt.WindowType.WindowSystemMenuHint | Qt.WindowType.WindowCloseButtonHint)
        super().__init__(parent, flags)
        self.icons = icons
        self.setObjectName("panel")
        self.setWindowTitle(title)
        self.setStyleSheet(PANEL_STYLE)

    def tool(self, action: str, caption: str, style=Qt.ToolButtonStyle.ToolButtonTextBesideIcon) -> QToolButton:
        button = QToolButton(self)
        button.setToolButtonStyle(style)
        button.setIconSize(QSize(17, 17))
        button.setText(caption)
        button.setToolTip(caption)
        button.setAccessibleName(caption)
        button.setCursor(Qt.CursorShape.PointingHandCursor)
        button.clicked.connect(lambda: self.command.emit(action, button.property("actionId") or ""))
        return button


class StatusWindow(GamePanel):
    def __init__(self, parent: QWidget, icons: IconSet) -> None:
        super().__init__(parent, "\u6218\u573a\u72b6\u6001", icons)
        self.setMinimumWidth(575)
        layout = QVBoxLayout(self)
        layout.setContentsMargins(12, 6, 12, 7)
        layout.setSpacing(5)
        header = QHBoxLayout()
        self.phase = label("\u5907\u6218\u4e2d")
        self.timer = label("--:--")
        self.timer.setMinimumWidth(54)
        self.timer.setStyleSheet("font-weight: bold; color: #e5c784;")
        header.addWidget(self.timer)
        header.addWidget(self.phase)
        header.addStretch()
        self.mute = self.tool("mute", "\u9759\u97f3", Qt.ToolButtonStyle.ToolButtonIconOnly)
        self.pause = self.tool("pause", "\u6682\u505c", Qt.ToolButtonStyle.ToolButtonIconOnly)
        self.restart = self.tool("restart", "\u91cd\u65b0\u5f00\u59cb", Qt.ToolButtonStyle.ToolButtonIconOnly)
        for button in (self.mute, self.pause, self.restart):
            button.setFixedSize(31, 27)
            header.addWidget(button)
        layout.addLayout(header)

        row = QHBoxLayout()
        row.setSpacing(14)
        self.cores = []
        for _ in range(3):
            column = QVBoxLayout()
            column.setSpacing(3)
            summary = label()
            bar = QProgressBar()
            bar.setTextVisible(False)
            bar.setFixedHeight(4)
            column.addWidget(summary)
            column.addWidget(bar)
            row.addLayout(column, 1)
            self.cores.append((summary, bar))
        layout.addLayout(row)
        self.setFixedHeight(self.sizeHint().height())

    def sync(self, state: dict) -> None:
        mode = state.get("mode", "start")
        set_text(self.phase, state.get("phase", "\u5907\u6218\u4e2d"))
        set_text(self.timer, state.get("time", "--:--"))
        self.icons.apply(self.mute, "volume-x" if state.get("muted") else "volume-2")
        self.icons.apply(self.pause, "play" if mode == "paused" else "pause")
        self.icons.apply(self.restart, "rotate-ccw")
        for button, text in (
            (self.mute, "\u6062\u590d\u58f0\u97f3" if state.get("muted") else "\u9759\u97f3"),
            (self.pause, "\u7ee7\u7eed" if mode == "paused" else "\u6682\u505c"),
        ):
            if button.toolTip() != text:
                button.setToolTip(text)
                button.setAccessibleName(text)
        self.pause.setEnabled(mode in ("playing", "paused"))
        self.restart.setEnabled(mode != "start")
        for (summary, bar), core in zip(self.cores, state.get("cores", [])):
            marker = "\u25cf " if core["player"] else ""
            info = (f'{core["hp"]:,} \u00b7 {core["army"]} \u5175' if mode != "start"
                    else "\u2014")
            set_text(summary, f'{marker}{core["name"]}  {info}')
            color = "#e28769" if 0 < core["hp"] <= core["maxHp"] * 0.35 else core["color"]
            if bar.property("factionColor") != color:
                bar.setProperty("factionColor", color)
                bar.setStyleSheet(f"QProgressBar::chunk {{ background: {color}; border-radius: 2px; }}")
            bar.setRange(0, core["maxHp"])
            bar.setValue(core["hp"])


class PlacementWindow(GamePanel):
    def __init__(self, parent: QWidget, icons: IconSet) -> None:
        super().__init__(parent, "\u6218\u672f\u653e\u7f6e\u680f", icons)
        self.setMinimumWidth(775)
        layout = QVBoxLayout(self)
        layout.setContentsMargins(12, 7, 12, 9)
        layout.setSpacing(6)
        summary = QHBoxLayout()
        self.resources = label()
        self.resources.setMinimumWidth(165)
        self.population = label()
        self.population.setMinimumWidth(83)
        self.level = self.tool("upgrade", "\u57fa\u5730")
        self.skill = self.tool("skill", "\u7edd\u6280")
        for item in (self.resources, self.population, self.level):
            summary.addWidget(item)
        summary.addStretch()
        summary.addWidget(self.skill)
        layout.addLayout(summary)
        row = QHBoxLayout()
        row.setSpacing(5)
        card_style = Qt.ToolButtonStyle.ToolButtonTextUnderIcon
        self.units = [self.tool("unit", "", card_style) for _ in range(4)]
        self.builds = [self.tool("build", "", card_style) for _ in range(5)]
        self.demolish = self.tool("demolish", "\u62c6\u9664", card_style)
        for index, button in enumerate([*self.units, *self.builds, self.demolish]):
            if index == len(self.units):
                row.addSpacing(8)
            button.setMinimumSize(62, 51)
            button.setSizePolicy(QSizePolicy.Policy.Expanding, QSizePolicy.Policy.Fixed)
            row.addWidget(button, 1)
        layout.addLayout(row)
        self.setFixedHeight(self.sizeHint().height())

    def sync_card(self, button: QToolButton, card: dict, playable: bool) -> None:
        name, cost = card["name"], card.get("cost")
        text = name if cost is None else f"{name} {cost}"
        set_text(button, text)
        if button.property("actionId") != card["id"]:
            button.setProperty("actionId", card["id"])
        self.icons.apply(button, card.get("icon", ""))
        button.setEnabled(playable and bool(name))
        set_flag(button, "active", card.get("active", False))
        set_flag(button, "unavailable", not card.get("available", True))
        tooltip = card.get("tip") or text
        if button.toolTip() != tooltip:
            button.setToolTip(tooltip)
            button.setAccessibleName(tooltip)

    def sync(self, state: dict) -> None:
        playable = state.get("mode") == "playing"
        set_text(self.resources, f'\u77ff\u77f3  {state["resource"]}  \u00b7  +{state["income"]}/s')
        set_text(self.population, f'\u4eba\u53e3  {state["population"]}')
        self.icons.apply(self.level, "arrow-up-circle")
        set_text(self.level, f'{state["level"]} \u00b7 {state["levelCost"]}')
        self.level.setEnabled(playable)
        set_flag(self.level, "unavailable", not state["canUpgrade"])
        self.skill.setEnabled(playable)
        set_text(self.skill, f'{state["skill"]["name"]}  {state["skill"]["charge"]}')
        self.skill.setToolTip(state["skill"]["tip"])
        self.icons.apply(self.skill, state["skill"]["icon"])
        set_flag(self.skill, "active", state["skill"]["ready"])
        for button, card in zip(self.units + self.builds + [self.demolish],
                                state["units"] + state["builds"] + [state["demolish"]]):
            self.sync_card(button, card, playable)


class NotificationStack(QObject):
    def __init__(self, parent: QWidget, anchor: QWidget) -> None:
        super().__init__(parent)
        self.parent_window = parent
        self.anchor = anchor
        self.pending = deque()
        self.visible = {}

    def post(self, kind: str, text: str) -> None:
        self.pending.append((kind, text))
        self.fill()

    def bounds(self) -> QRect:
        area = QRect(self.anchor.mapToGlobal(QPoint()), self.anchor.size())
        return area.intersected(self.parent_window.screen().availableGeometry()).adjusted(12, 56, -12, -12)

    def fill(self) -> None:
        if not self.pending or not self.parent_window.isVisible() or self.parent_window.isMinimized():
            return
        bounds = self.bounds()
        capacity = min(4, bounds.height() // 58)
        if bounds.width() < 160 or capacity <= len(self.visible):
            return
        while self.pending and len(self.visible) < capacity:
            kind, text = self.pending.popleft()
            flags = (Qt.WindowType.Tool | Qt.WindowType.FramelessWindowHint
                     | Qt.WindowType.WindowDoesNotAcceptFocus | Qt.WindowType.WindowTransparentForInput)
            window = QLabel(text, self.parent_window, flags)
            window.setObjectName("notice")
            window.setWindowTitle("\u6218\u573a\u901a\u77e5")
            window.setTextFormat(Qt.TextFormat.PlainText)
            window.setWordWrap(True)
            window.setContentsMargins(10, 5, 10, 5)
            window.setMinimumHeight(34)
            border = "#83a897" if kind == "feed" else "#c8a464"
            window.setStyleSheet(f"""
                QLabel#notice {{
                    background: #202922; color: #f2ebd9; border: 1px solid #4e6053;
                    border-left: 3px solid {border}; border-radius: 5px;
                }}
            """)
            window.setAttribute(Qt.WidgetAttribute.WA_ShowWithoutActivating)
            window.setAttribute(Qt.WidgetAttribute.WA_DeleteOnClose)
            duration = {"toast": 2200, "feed": 3200, "announce": 2800}.get(kind, 2200)
            self.visible[window] = self.make_timer(window, min(duration, 1700) if len(self.pending) >= 4 else duration)
        self.reflow()
        for window in self.visible:
            if not window.isVisible():
                window.show()

    def make_timer(self, window: QWidget, duration: int) -> QTimer:
        timer = QTimer(window)
        timer.setSingleShot(True)
        timer.timeout.connect(lambda: self.dismiss(window))
        timer.start(duration)
        return timer

    def reflow(self) -> None:
        if not self.visible:
            return
        bounds = self.bounds()
        y = bounds.y()
        width = max(160, min(270, bounds.width()))
        for window in self.visible:
            height = max(34, window.heightForWidth(width))
            window.resize(width, height)
            window.move(bounds.right() - width + 1, y)
            y += height + 6

    def dismiss(self, window: QWidget) -> None:
        self.visible.pop(window).stop()
        window.close()
        self.reflow()
        self.fill()

    def clear(self) -> None:
        self.pending.clear()
        for window, timer in self.visible.items():
            timer.stop()
            window.close()
        self.visible.clear()
