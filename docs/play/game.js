(() => {
  "use strict";

  const TAU = Math.PI * 2;
  const COLORS = {
    gang: { main: "#ed6a4d", dark: "#79352d", light: "#ffad86", core: "#d34a3a" },
    fur: { main: "#65d5bd", dark: "#23655b", light: "#b4f2dc", core: "#38b99f" },
    thanos: { main: "#b18ce1", dark: "#583977", light: "#e0cbff", core: "#8d62c8" },
    ink: "#20271f"
  };

  const factions = [
    {
      id: "gang", name: "\u809b\u95e8\u7d27", english: "IRONHOLD", color: COLORS.gang.main,
      trait: "\u94c1\u58c1 \u00b7 \u53cd\u51fb", motto: "\u8d8a\u538b\u8d8a\u7d27\uff0c\u5bf8\u571f\u4e0d\u8ba9\u3002",
      icon: "shield", skillIcon: "shield-check", skillName: "\u94c1\u5e55\u964d\u4e34", skillShort: "8 \u79d2\u62a4\u76fe\u4e0e\u8346\u68d8\u53cd\u4f24",
      skillDescription: "\u5168\u519b\u83b7\u5f97\u62a4\u76fe\uff0c\u5e76\u53cd\u5f39\u8fd1\u8ddd\u79bb\u4f24\u5bb3\u3002",
      spawn: { x: 0.16, y: 0.52 },
      units: [
        { id: "wall", name: "\u94c1\u58c1\u536b", icon: "shield", cost: 26, hp: 155, armor: 5, speed: 28, damage: 12, range: 31, cooldown: 1.1, scale: 0.88, role: "\u53cd\u4f24\u91cd\u7532" },
        { id: "breaker", name: "\u7834\u95e8\u9524", icon: "axe", cost: 44, hp: 120, armor: 1, speed: 37, damage: 34, range: 34, cooldown: 1.58, scale: 0.9, role: "\u91cd\u51fb\u7834\u9635" },
        { id: "shot", name: "\u788e\u9aa8\u5f29", icon: "crosshair", cost: 42, hp: 72, armor: 1, speed: 34, damage: 21, range: 145, cooldown: 1.65, scale: 0.77, projectile: true, role: "\u7a7f\u523a\u8fdc\u7a0b" },
        { id: "warden", name: "\u9501\u94fe\u957f", icon: "link", cost: 62, hp: 235, armor: 7, speed: 25, damage: 23, range: 43, cooldown: 1.2, scale: 1.04, role: "\u6218\u7ebf\u6838\u5fc3" }
      ],
      skill: { charge: 0, duration: 8, shield: 62, reflect: 0.32 }
    },
    {
      id: "fur", name: "\u626b\u798f\u745e", english: "WILDPACT", color: COLORS.fur.main,
      trait: "\u517d\u7fa4 \u00b7 \u8fc5\u6377", motto: "\u547c\u5578\u6210\u519b\uff0c\u7fa4\u8d77\u800c\u653b\u3002",
      icon: "paw-print", skillIcon: "paw-print", skillName: "\u4e07\u517d\u5954\u817e", skillShort: "\u53ec\u5524 8 \u53ea\u8fc5\u6377\u7360\u517d",
      skillDescription: "\u7acb\u523b\u53ec\u5524\u8fc5\u6377\u517d\u7fa4\uff0c\u51b2\u6563\u654c\u65b9\u9635\u7ebf\u3002",
      spawn: { x: 0.72, y: 0.70 },
      units: [
        { id: "scout", name: "\u5de1\u6797\u5ba2", icon: "footprints", cost: 21, hp: 69, armor: 0, speed: 55, damage: 12, range: 28, cooldown: 0.77, scale: 0.71, role: "\u6781\u901f\u9a9a\u6270" },
        { id: "claw", name: "\u5229\u722a\u536b", icon: "claw", cost: 37, hp: 116, armor: 2, speed: 43, damage: 20, range: 31, cooldown: 1.0, scale: 0.84, role: "\u8fd1\u6218\u7a81\u51fb" },
        { id: "howler", name: "\u568e\u98ce\u624b", icon: "wind", cost: 45, hp: 77, armor: 0, speed: 40, damage: 17, range: 157, cooldown: 1.38, scale: 0.78, projectile: true, role: "\u98ce\u5203\u5c04\u624b" },
        { id: "beast", name: "\u5de8\u89d2\u517d", icon: "orbit", cost: 59, hp: 225, armor: 4, speed: 31, damage: 31, range: 40, cooldown: 1.45, scale: 1.12, role: "\u51b2\u9635\u5de8\u517d" }
      ],
      skill: { charge: 0, duration: 13, summon: true }
    },
    {
      id: "thanos", name: "\u706d\u9738", english: "VOID LEGION", color: COLORS.thanos.main,
      trait: "\u865a\u7a7a \u00b7 \u538b\u5236", motto: "\u6218\u573a\u5f52\u4e8e\u4e00\u5ff5\u4e4b\u95f4\u3002",
      icon: "skull", skillIcon: "orbit", skillName: "\u865a\u65e0\u4e4b\u63e1", skillShort: "\u91cd\u521b\u6240\u6709\u654c\u65b9\u6838\u5fc3\u4e0e\u5916\u519b",
      skillDescription: "\u91ca\u653e\u865a\u7a7a\u51b2\u51fb\uff0c\u524a\u5f31\u654c\u519b\u5e76\u8f70\u51fb\u6838\u5fc3\u3002",
      spawn: { x: 0.51, y: 0.14 },
      units: [
        { id: "acolyte", name: "\u865a\u5f71\u536b", icon: "eye", cost: 24, hp: 84, armor: 1, speed: 36, damage: 16, range: 88, cooldown: 1.25, scale: 0.75, role: "\u8fdc\u7a0b\u538b\u5236" },
        { id: "golem", name: "\u7a7a\u6d1e\u50cf", icon: "hexagon", cost: 47, hp: 188, armor: 5, speed: 27, damage: 23, range: 35, cooldown: 1.45, scale: 1.03, role: "\u9ad8\u62a4\u7532\u63a8\u8fdb" },
        { id: "caster", name: "\u8680\u754c\u5e08", icon: "sparkles", cost: 50, hp: 82, armor: 0, speed: 32, damage: 29, range: 168, cooldown: 1.8, scale: 0.79, projectile: true, role: "\u9ad8\u4f24\u6cd5\u7403" },
        { id: "titan", name: "\u6cf0\u5766\u4f7f", icon: "gem", cost: 67, hp: 270, armor: 6, speed: 25, damage: 34, range: 41, cooldown: 1.3, scale: 1.12, role: "\u6838\u5fc3\u653b\u575a" }
      ],
      skill: { charge: 0, duration: 11, blast: true }
    }
  ];

  const factionById = Object.fromEntries(factions.map((faction) => [faction.id, faction]));
  const factionIndex = { gang: 0, fur: 1, thanos: 2 };
  const keys = { 1: 0, 2: 1, 3: 2, 4: 3 };
  const WORLD_WIDTH = Math.round(2200 * Math.sqrt(5));
  const WORLD_HEIGHT = Math.round(1320 * Math.sqrt(5));
  const WALL_MIN_LENGTH = 54;
  const WALL_MAX_LENGTH = 620;
  const WALL_BASE_COST = 46;
  const WALL_COST_PER_PIXEL = 0.31;
  const WALL_HALF_WIDTH = 9;
  const WALL_HP_BASE = 430;
  const WALL_HP_PER_PIXEL = 1.82;
  const WALL_AI_LENGTH = 300;
  const WALL_JOIN_DISTANCE = 30;
  const DIFFICULTIES = [
    {
      id: "loose", name: "\u8f7b\u5939", code: "LOOSE", label: "\u8f7b\u5ea6\u5939\u7d27",
      description: "\u654c\u65b9\u589e\u5175\u8f83\u6162\uff0c\u9002\u5408\u719f\u6089\u5efa\u9020\u4e0e\u96c6\u7ed3\u6307\u4ee4\u3002",
      aiIncome: 0.78, deployRate: 0.72, engageRange: 300, buildRate: 0.68, aggression: 0.8
    },
    {
      id: "firm", name: "\u5939\u7d27", code: "FIRM", label: "\u6807\u51c6\u5939\u7d27",
      description: "\u654c\u65b9\u4f1a\u91c7\u77ff\u3001\u5347\u7ea7\u3001\u5efa\u5854\u5e76\u6301\u7eed\u65bd\u538b\u3002",
      aiIncome: 1.08, deployRate: 1.08, engageRange: 410, buildRate: 1.04, aggression: 1.05
    },
    {
      id: "deadlock", name: "\u6b7b\u7d27", code: "DEADLOCK", label: "\u6b7b\u7d27\u96be\u89e3",
      description: "\u654c\u65b9\u4f1a\u5206\u8def\u65bd\u538b\u3001\u96c6\u706b\u7834\u5899\uff0c\u5e76\u4f18\u5148\u51fb\u5f31\u70b9\u3002",
      aiIncome: 1.45, deployRate: 1.62, engageRange: 530, buildRate: 1.44, aggression: 1.4
    }
  ];
  const difficultyById = Object.fromEntries(DIFFICULTIES.map((difficulty) => [difficulty.id, difficulty]));
  const LEVEL_RULES = [
    { level: 1, nextCost: 210, unlock: 0 },
    { level: 2, nextCost: 430, unlock: 2 },
    { level: 3, nextCost: 0, unlock: 3 }
  ];
  const BUILDING_TYPES = {
    house: { name: "\u6c11\u5c45", icon: "home", cost: 85, hp: 280, radius: 25, population: 1 },
    tower: { name: "\u7bad\u5854", icon: "tower-control", cost: 140, hp: 420, radius: 24, population: 2 },
    wall: { name: "\u57ce\u5899", icon: "brick-wall", cost: 46, hp: 720, radius: WALL_HALF_WIDTH, population: 2, unlock: 2, drawLength: 190 },
    mine: { name: "\u77ff\u573a", icon: "pickaxe", cost: 175, hp: 520, radius: 31, population: 2 },
    banner: { name: "\u65d7\u5e1c\u5854", icon: "flag", cost: 190, hp: 390, radius: 27, population: 2, unlock: 3 }
  };
  const BUILD_ZONES = {
    gang: { x: 0.16, y: 0.52, rx: 0.25, ry: 0.25 },
    fur: { x: 0.72, y: 0.70, rx: 0.23, ry: 0.22 },
    thanos: { x: 0.51, y: 0.14, rx: 0.25, ry: 0.21 }
  };
  const populationCosts = {
    wall: 1, breaker: 2, shot: 2, warden: 3,
    scout: 1, claw: 2, howler: 2, beast: 3,
    acolyte: 1, golem: 2, caster: 2, titan: 3,
    miner: 0,
    guard: 0
  };
  const BUILDING_GARRISON = { mine: 5 };
  const GARRISON_RESPAWN = 20;
  const WALL_SEGMENT_LENGTH = 52;
  const BANNER_BUFF_RANGE = 190;
  const BANNER_ATTACK_BONUS = 0.15;
  const BANNER_SPEED_BONUS = 0.15;
  const TERRITORY_INITIAL_RX = 0.17;
  const TERRITORY_INITIAL_RY = 0.17;
  const TERRITORY_BANNER_RADIUS = 205;
  const TERRITORY_BANNER_FRONT_RANGE = 250;
  const TERRITORY_CONTROL_TARGET = 0.6;
  const TERRITORY_CONTROL_STEP = 48;
  const MIN_ZOOM = 0.55;
  const MAX_ZOOM = 2.6;
  const RENDER_PIXEL_LIMIT = 2_600_000;
  const SOFTWARE_PIXEL_LIMIT = 1_300_000;
  const MINIMAP_INTERVAL = 100;
  const GOLDEN_CICADA_TOGGLE_TARGET = 10;
  const GOLDEN_TOAD = "\u91d1\u87fe";
  const GOLDEN_CICADA_SWITCH_INTERVAL = 900;
  const WINDOW_HIT_EVENT = "corebattle:hit";
  const MINER_UNIT = {
    id: "miner", name: "\u77ff\u5de5", icon: "pickaxe", cost: 40, hp: 95, armor: 0,
    speed: 68, damage: 4, range: 24, cooldown: 1.6, scale: 0.73, role: "\u77ff\u77f3\u91c7\u96c6"
  };
  const refs = {
    canvas: document.getElementById("gameCanvas"), stage: document.getElementById("battleStage"),
    battleHover: document.getElementById("battleHover"), cameraZoom: document.getElementById("cameraZoom"),
    factionRail: document.getElementById("factionRail"), liveFeed: document.getElementById("liveFeed"),
    orderReadout: document.getElementById("orderReadout"), orderValue: document.getElementById("orderValue"),
    resetOrderButton: document.getElementById("resetOrderButton"), battleCallout: document.getElementById("battleCallout"),
    countdown: document.getElementById("countdown"), resourceValue: document.getElementById("resourceValue"),
    incomeValue: document.getElementById("incomeValue"), populationValue: document.getElementById("populationValue"),
    populationFill: document.getElementById("populationFill"), playerFactionLabel: document.getElementById("playerFactionLabel"),
    unitGrid: document.getElementById("unitGrid"), skillButton: document.getElementById("skillButton"),
    skillName: document.getElementById("skillName"), skillDescription: document.getElementById("skillDescription"),
    skillCharge: document.getElementById("skillCharge"), skillSweep: document.getElementById("skillSweep"),
    skillReadyLabel: document.getElementById("skillReadyLabel"), factionSelect: document.getElementById("factionSelect"),
    selectedFactionName: document.getElementById("selectedFactionName"), selectedSkillName: document.getElementById("selectedSkillName"),
    briefMark: document.getElementById("briefMark"), startScreen: document.getElementById("startScreen"),
    deployButton: document.getElementById("deployButton"), pauseScreen: document.getElementById("pauseScreen"),
    resumeButton: document.getElementById("resumeButton"), pauseButton: document.getElementById("pauseButton"),
    restartButton: document.getElementById("restartButton"), pauseRestartButton: document.getElementById("pauseRestartButton"),
    muteButton: document.getElementById("muteButton"), endScreen: document.getElementById("endScreen"),
    endTitle: document.getElementById("endTitle"), endMessage: document.getElementById("endMessage"),
    endEyebrow: document.getElementById("endEyebrow"), resultEmblem: document.getElementById("resultEmblem"),
    statKills: document.getElementById("statKills"), statDeployments: document.getElementById("statDeployments"),
    statDamage: document.getElementById("statDamage"), statTime: document.getElementById("statTime"),
    playAgainButton: document.getElementById("playAgainButton"), toast: document.getElementById("toast"),
    timerValue: document.getElementById("timerValue"), phaseLabel: document.getElementById("phaseLabel"),
    levelValue: document.getElementById("levelValue"), levelFill: document.getElementById("levelFill"),
    levelButton: document.getElementById("levelButton"), levelCost: document.getElementById("levelCost"),
    buildGrid: document.getElementById("buildGrid"), buildHint: document.getElementById("buildHint"),
    demolishButton: document.getElementById("demolishButton"), crisisOverlay: document.getElementById("crisisOverlay"),
    territoryBadge: document.getElementById("territoryBadge"),
    placementHint: document.getElementById("placementHint"), miniMap: document.getElementById("miniMap"),
    minimapShell: document.getElementById("minimapShell"), minimapViewport: document.getElementById("minimapViewport"),
    difficultySelect: document.getElementById("difficultySelect"), difficultyDescription: document.getElementById("difficultyDescription")
  };

  const canvas = refs.canvas;
  const ctx = canvas.getContext("2d", { alpha: false });
  const minimapCtx = refs.miniMap.getContext("2d", { alpha: false });
  let width = 900;
  let height = 520;
  let cameraX = 0;
  let cameraY = 0;
  let cameraZoom = 1;
  let dpr = 1;
  let resizeRequested = true;
  let redrawRequested = true;
  let groundLayer = null;
  let territoryLayer = null;
  let paintedTerritory = null;
  let nextMinimapPaint = 0;
  let renderErrorLogged = false;
  let cameraRevision = 0;
  let renderedCameraRevision = 0;
  let minimapFrameRevision = -1;
  let lastFrame = 0;
  let lastUi = 0;
  let renderClock = 0;
  let selectedFactionId = "gang";
  let selectedDifficultyId = "firm";
  let activeDifficultyId = "firm";
  let playerFactionId = null;
  let gameState = "start";
  let muted = false;
  let elapsed = 0;
  let toastTimer = 0;
  let countdownTimer = 0;
  let uid = 1;
  let playerStats = { kills: 0, deployments: 0, damage: 0 };
  let audioContext = null;
  let order = null;
  let cores = [];
  let units = [];
  let buildings = [];
  let resourceNodes = [];
  let shots = [];
  let effects = [];
  let particles = [];
  let recentFeed = [];
  let resource = 0;
  let income = 0;
  let skillCharge = 0;
  let factionEconomy = {};
  let coreAlive = { gang: true, fur: true, thanos: true };
  let shake = 0;
  let level = 1;
  let houseCount = 0;
  let towerCount = 0;
  let mineCount = 0;
  let aiStrategies = {};
  let selectedBuild = null;
  let demolishMode = false;
  let goldenCicada = false;
  let goldenCicadaClicks = 0;
  let lastDemolishToggleAt = -Infinity;
  let desktopBridge = null;
  let desktopSession = "";
  let desktopSuspended = false;
  const desktopPanels = new Set();
  let crisisLevel = 0;
  let battlePressure = 0;
  let pressureAtmosphereClock = 0;
  let territorySnapshot = { counts: {}, leader: null, shares: {}, ownerAt: new Map() };
  let territorySnapshotKey = "";
  let lastTerritoryCheck = -Infinity;
  let lastMeleeImpact = 0;
  let wallDrag = null;
  let viewport = { x: 0, y: 0, width: 900, height: 520 };
  const pointerState = { id: null, x: 0, y: 0, worldX: 0, worldY: 0, moved: false, panOnly: false };
  let hoverPointer = null;
  const activePointers = new Map();
  const miniMapPointerState = { id: null, moved: false };
  const pinchState = {
    active: false,
    pointers: new Map(),
    distance: 0,
    centerX: 0,
    centerY: 0,
    worldX: 0,
    worldY: 0,
    zoom: 1
  };

  function maxPopulation() {
    const houseBonus = houseCount * 10;
    return 10 + level * 5 + houseBonus;
  }

  function playerUnits() {
    return units.filter((unit) => unit.faction === playerFactionId && !unit.dead);
  }

  function playerPopulation() {
    const unitCost = playerUnits().reduce((sum, unit) => sum + (unit.buildingUnit ? 0 : unit.population ?? populationCosts[unit.id] ?? 1), 0);
    const buildingCost = buildings
      .filter((building) => building.active && building.faction === playerFactionId)
      .reduce((sum, building) => sum + (BUILDING_TYPES[building.type]?.population || 0), 0);
    return unitCost + buildingCost;
  }

  function bannerBonusAt(factionId, x, y) {
    return buildings.some((building) => building.active && building.faction === factionId
      && building.type === "banner" && Math.hypot(building.x - x, building.y - y) <= BANNER_BUFF_RANGE);
  }

  function territoryCircles(factionId) {
    const core = cores.find((entry) => entry.faction === factionId && entry.active);
    if (!core) return [];
    return [
      { x: core.x, y: core.y, rx: TERRITORY_INITIAL_RX * WORLD_WIDTH, ry: TERRITORY_INITIAL_RY * WORLD_HEIGHT, role: "core" },
      ...buildings
        .filter((building) => building.active && building.faction === factionId && building.type === "banner")
        .map((building) => ({ x: building.x, y: building.y, rx: TERRITORY_BANNER_RADIUS, ry: TERRITORY_BANNER_RADIUS, role: "banner" }))
    ];
  }

  function insideTerritory(factionId, x, y, margin = 0) {
    return territoryCircles(factionId).some((circle) => {
      const rx = Math.max(1, circle.rx - margin);
      const ry = Math.max(1, circle.ry - margin);
      return ((x - circle.x) / rx) ** 2 + ((y - circle.y) / ry) ** 2 <= 1;
    });
  }

  function territoryInfluenceAt(circles, x, y) {
    let best = 0;
    for (const circle of circles) {
      const rx = Math.max(1, circle.rx);
      const ry = Math.max(1, circle.ry);
      const normalized = Math.sqrt(((x - circle.x) / rx) ** 2 + ((y - circle.y) / ry) ** 2);
      if (normalized <= 1) best = Math.max(best, 1 - normalized);
    }
    return best;
  }

  function territoryAnalysis(force = false) {
    const factionCircles = factions.map((faction) => territoryCircles(faction.id));
    const snapshotKey = factionCircles.map((circles) => circles
      .map((circle) => `${circle.role}:${Math.round(circle.x)}:${Math.round(circle.y)}:${Math.round(circle.rx)}:${Math.round(circle.ry)}`)
      .join("|")).join(";");
    if (!force && territorySnapshot.ownerAt instanceof Map && territorySnapshotKey === snapshotKey) return territorySnapshot;
    const step = TERRITORY_CONTROL_STEP;
    const counts = Object.fromEntries(factions.map((faction) => [faction.id, 0]));
    const ownerAt = new Map();
    let occupied = 0;
    for (let y = step / 2; y < WORLD_HEIGHT; y += step) {
      for (let x = step / 2; x < WORLD_WIDTH; x += step) {
        let owner = null;
        let influence = 0;
        for (let index = 0; index < factions.length; index += 1) {
          const value = territoryInfluenceAt(factionCircles[index], x, y);
          if (value > influence + 0.0001) {
            owner = factions[index].id;
            influence = value;
          }
        }
        if (!owner) continue;
        occupied += 1;
        counts[owner] += 1;
        ownerAt.set(`${Math.floor(x / step)},${Math.floor(y / step)}`, owner);
      }
    }
    const shares = {};
    for (const faction of factions) {
      shares[faction.id] = { share: occupied ? counts[faction.id] / occupied : 0 };
    }
    const leader = [...factions].sort((a, b) => shares[b.id].share - shares[a.id].share)[0]?.id || null;
    territorySnapshot = { counts, occupied, shares, leader, ownerAt, factionCircles };
    territorySnapshotKey = snapshotKey;
    return territorySnapshot;
  }

  function invalidateTerritoryControl() {
    minimapFrameRevision = -1;
    nextMinimapPaint = 0;
    redrawRequested = true;
  }

  function territoryControlPercent(factionId) {
    return Math.round((territoryAnalysis().shares[factionId]?.share || 0) * 100);
  }

  function territoryControlShare(factionId) {
    return territoryAnalysis().shares[factionId] || { share: 0 };
  }

  function canExpandTerritoryAt(factionId, x, y, radius = 0) {
    const core = cores.find((entry) => entry.faction === factionId && entry.active);
    if (!core) return false;
    if (insideTerritory(factionId, x, y, radius)) return false;
    const reach = TERRITORY_BANNER_RADIUS + radius;
    const coreTerritory = territoryCircles(factionId).find((circle) => circle.role === "core");
    if (coreTerritory && ((x - coreTerritory.x) / (coreTerritory.rx + reach)) ** 2
      + ((y - coreTerritory.y) / (coreTerritory.ry + reach)) ** 2 <= 1.35) return true;
    const point = { x, y };
    return buildings.some((building) => {
      if (!building.active || building.faction !== factionId) return false;
      const anchor = building.type === "wall" ? wallClosestPoint(building, point) : building;
      return Math.hypot(anchor.x - x, anchor.y - y) <= reach + TERRITORY_BANNER_FRONT_RANGE;
    });
  }

  function factionUnitSpeed(unit) {
    return unit.speed * (unit.slow > 0 ? 0.52 : 1)
      * (bannerBonusAt(unit.faction, unit.x, unit.y) ? 1 + BANNER_SPEED_BONUS : 1);
  }

  function factionAttackDamage(unit) {
    return unit.damage * (bannerBonusAt(unit.faction, unit.x, unit.y) ? 1 + BANNER_ATTACK_BONUS : 1);
  }

  function wallEndpoints(wall) {
    if (wall?.wallX1 === undefined) {
      return { x1: wall.x - wall.radius, y1: wall.y, x2: wall.x + wall.radius, y2: wall.y };
    }
    return { x1: wall.wallX1, y1: wall.wallY1, x2: wall.wallX2, y2: wall.wallY2 };
  }

  function wallPoints(wall) {
    if (Array.isArray(wall?.points) && wall.points.length >= 2) {
      return wall.points.map((point) => ({ x: point.x, y: point.y }));
    }
    if (wall?.wallX1 !== undefined) {
      return [
        { x: wall.wallX1, y: wall.wallY1 },
        { x: wall.wallX2, y: wall.wallY2 }
      ];
    }
    return [
      { x: wall.x - wall.radius, y: wall.y },
      { x: wall.x + wall.radius, y: wall.y }
    ];
  }

  function wallSegments(wall) {
    if (Array.isArray(wall?.wallSegments) && wall.wallSegments.length) {
      return wall.wallSegments.filter((segment) => segment.active !== false);
    }
    if (wall?.active === false) return [];
    const points = wallPoints(wall);
    return points.slice(1).map((point, index) => ({
      x1: points[index].x, y1: points[index].y,
      x2: point.x, y2: point.y
    }));
  }

  function wallPlacementScore(factionId, points) {
    const home = cores.find((core) => core.faction === factionId && core.active);
    if (!home) return -Infinity;
    const blocked = buildings.some((building) => building.active && building.faction === factionId && building.type === "wall"
      && wallShapesOverlap({ points }, building, 30));
    if (blocked) return -Infinity;
    const midpoint = points[Math.floor(points.length / 2)];
    const distanceFromCore = distance(home, midpoint);
    return -Math.abs(distanceFromCore - 185) * 0.7 - points.reduce((sum, point) => sum + distance(point, home), 0) * 0.08;
  }

  function createWallSegmentStates(points, hp) {
    const source = points.length >= 2 ? points : [{ x: 0, y: 0 }, { x: 1, y: 0 }];
    const slices = [];
    for (let index = 1; index < source.length; index += 1) {
      const from = source[index - 1];
      const to = source[index];
      const length = Math.hypot(to.x - from.x, to.y - from.y);
      const count = Math.max(1, Math.ceil(length / WALL_SEGMENT_LENGTH));
      for (let part = 0; part < count; part += 1) {
        const t1 = part / count;
        const t2 = (part + 1) / count;
        slices.push({
          x1: from.x + (to.x - from.x) * t1,
          y1: from.y + (to.y - from.y) * t1,
          x2: from.x + (to.x - from.x) * t2,
          y2: from.y + (to.y - from.y) * t2,
          length: length / count
        });
      }
    }
    const totalLength = slices.reduce((sum, segment) => sum + segment.length, 0) || 1;
    return slices.map((segment) => {
      const segmentHp = Math.max(18, hp * segment.length / totalLength);
      return { ...segment, hp: segmentHp, maxHp: segmentHp, active: true };
    });
  }

  function wallHpForSegment(building) {
    const segments = Array.isArray(building?.wallSegments) ? building.wallSegments : [];
    if (!segments.length) return Math.max(1, building.maxHp);
    const active = segments.filter((segment) => segment.active !== false);
    if (!active.length) return 0;
    return active.reduce((sum, segment) => sum + Math.max(0, segment.hp), 0);
  }

  function syncWallHealth(building) {
    if (building?.type !== "wall") return;
    building.hp = Math.max(0, wallHpForSegment(building));
    building.active = building.hp > 0;
  }

  function wallSegmentIndexAt(building, point, padding = 14) {
    if (building?.type !== "wall" || !Array.isArray(building.wallSegments)) return -1;
    let closest = -1;
    let closestDistance = Infinity;
    building.wallSegments.forEach((segment, index) => {
      if (segment.active === false) return;
      const candidate = closestPointOnSegment(point, segment);
      const candidateDistance = Math.hypot(point.x - candidate.x, point.y - candidate.y);
      if (candidateDistance <= padding && candidateDistance < closestDistance) {
        closest = index;
        closestDistance = candidateDistance;
      }
    });
    return closest;
  }

  function connectedWallRuns(building) {
    const source = Array.isArray(building?.wallSegments)
      ? building.wallSegments.map((segment) => ({ ...segment, buildingId: building.id }))
      : [];
    const neighbors = buildings.filter((candidate) => candidate.active && candidate.id !== building?.id
      && candidate.type === "wall" && candidate.faction === building?.faction
      && wallEndpointConnection(candidate, building) <= WALL_JOIN_DISTANCE);
    neighbors.forEach((candidate) => {
      candidate.wallSegments?.forEach((segment) => {
        if (segment.active !== false) source.push({ ...segment, buildingId: candidate.id });
      });
    });
    const runs = [];
    let current = [];
    const joinable = (previous, next) => previous && next
      && Math.hypot(previous.x2 - next.x1, previous.y2 - next.y1) <= 2.5;
    const ordered = [];
    const remaining = source.slice();
    while (remaining.length) {
      const seed = remaining.shift();
      const chain = [seed];
      let extended = true;
      while (extended) {
        extended = false;
        const tail = chain[chain.length - 1];
        const nextIndex = remaining.findIndex((segment) => joinable(tail, segment));
        if (nextIndex >= 0) {
          chain.push(remaining.splice(nextIndex, 1)[0]);
          extended = true;
          continue;
        }
        const head = chain[0];
        const beforeIndex = remaining.findIndex((segment) => joinable(segment, head));
        if (beforeIndex >= 0) {
          chain.unshift(remaining.splice(beforeIndex, 1)[0]);
          extended = true;
        }
      }
      ordered.push(...chain);
    }
    ordered.forEach((segment) => {
      if (segment.active === false) {
        if (current.length) runs.push(current);
        current = [];
        return;
      }
      if (!current.length || joinable(current[current.length - 1], segment)) current.push(segment);
      else {
        runs.push(current);
        current = [segment];
      }
    });
    if (current.length) runs.push(current);
    return runs;
  }

  function wallEndpointConnection(first, second) {
    if (!first?.active || !second?.active) return Infinity;
    if (first === second || first.id === second.id) return 0;
    const endpoints = [
      wallPoints(first)[0], wallPoints(first).at(-1),
      wallPoints(second)[0], wallPoints(second).at(-1)
    ];
    return Math.min(
      Math.hypot(endpoints[0].x - endpoints[2].x, endpoints[0].y - endpoints[2].y),
      Math.hypot(endpoints[0].x - endpoints[3].x, endpoints[0].y - endpoints[3].y),
      Math.hypot(endpoints[1].x - endpoints[2].x, endpoints[1].y - endpoints[2].y),
      Math.hypot(endpoints[1].x - endpoints[3].x, endpoints[1].y - endpoints[3].y)
    );
  }

  function wallPolylineLength(points) {
    let length = 0;
    for (let index = 1; index < points.length; index += 1) {
      length += Math.hypot(points[index].x - points[index - 1].x, points[index].y - points[index - 1].y);
    }
    return length;
  }

  function closestPointOnSegment(point, segment) {
    const dx = segment.x2 - segment.x1;
    const dy = segment.y2 - segment.y1;
    const lengthSq = dx * dx + dy * dy;
    const amount = lengthSq ? clamp(((point.x - segment.x1) * dx + (point.y - segment.y1) * dy) / lengthSq, 0, 1) : 0;
    return { x: segment.x1 + dx * amount, y: segment.y1 + dy * amount };
  }

  function wallClosestPoint(wall, point) {
    const segments = wallSegments(wall);
    let closest = null;
    let closestDistance = Infinity;
    for (const segment of segments) {
      const candidate = closestPointOnSegment(point, segment);
      const candidateDistance = Math.hypot(point.x - candidate.x, point.y - candidate.y);
      if (candidateDistance < closestDistance) {
        closest = candidate;
        closestDistance = candidateDistance;
      }
    }
    return closest || { x: wall.x, y: wall.y };
  }

  function distanceToWall(wall, point) {
    const closest = wallClosestPoint(wall, point);
    return Math.hypot(point.x - closest.x, point.y - closest.y);
  }

  function segmentsCross(a, b) {
    const cross = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    const d1 = cross(a, b, { x: a.x1, y: a.y1 });
    const d2 = cross(a, b, { x: a.x2, y: a.y2 });
    const d3 = cross(b, a, { x: b.x1, y: b.y1 });
    const d4 = cross(b, a, { x: b.x2, y: b.y2 });
    return d1 * d2 <= 0 && d3 * d4 <= 0;
  }

  function distanceToSegment(line, point) {
    return distance(closestPointOnSegment(point, line), point);
  }

  function wallShapesOverlap(a, b, clearance = 18) {
    const first = Array.isArray(a?.points) ? a.points : wallPoints(a || {});
    const second = Array.isArray(b?.points) ? b.points : wallPoints(b || {});
    const centerHit = first.some((point) => distanceToWall(b, point) < clearance + 3)
      || second.some((point) => distanceToWall(a, point) < clearance + 3);
    if (centerHit) return true;
    for (let i = 1; i < first.length; i += 1) {
      const left = { x1: first[i - 1].x, y1: first[i - 1].y, x2: first[i].x, y2: first[i].y };
      for (let j = 1; j < second.length; j += 1) {
        const right = { x1: second[j - 1].x, y1: second[j - 1].y, x2: second[j].x, y2: second[j].y };
        if (segmentsCross(left, right) || distanceToSegment(left, right) < clearance || distanceToSegment(right, left) < clearance) return true;
      }
    }
    return false;
  }

  function blockingWallFor(unit, target) {
    const center = targetCenter(target, unit);
    if (!center) return null;
    const path = { x1: unit.x, y1: unit.y, x2: center.x, y2: center.y };
    return buildings
      .filter((building) => building.active && building.type === "wall" && building.faction !== unit.faction)
      .map((building) => ({
        building,
        distance: distanceToWall(building, unit),
        crossing: wallSegments(building).some((segment) => segmentsCross(path, segment))
      }))
      .filter((entry) => entry.crossing || entry.distance <= (entry.building.wallHalfWidth || WALL_HALF_WIDTH) + 18)
      .sort((a, b) => a.distance - b.distance)[0]?.building || null;
  }

  function resolveWallCollision(unit, previousX, previousY) {
    const walls = buildings.filter((building) => building.active && building.type === "wall"
      && building.faction !== unit.faction
      && distanceToWall(building, unit) <= (building.wallHalfWidth || WALL_HALF_WIDTH) + 9);
    if (!walls.length) return;
    const wall = walls.sort((a, b) => distanceToWall(a, unit) - distanceToWall(b, unit))[0];
    const closest = wallClosestPoint(wall, unit);
    let dx = unit.x - closest.x;
    let dy = unit.y - closest.y;
    const d = Math.hypot(dx, dy) || 1;
    dx /= d;
    dy /= d;
    const push = (wall.wallHalfWidth || WALL_HALF_WIDTH) + 10 - d;
    unit.x += dx * push;
    unit.y += dy * push;
    if (Math.hypot(unit.x - previousX, unit.y - previousY) < 0.2) {
      unit.vx = -dy * Math.abs(unit.vx || unit.speed);
      unit.vy = dx * Math.abs(unit.vy || unit.speed);
    }
  }

  function rgba(hex, alpha) {
    const value = hex.replace("#", "");
    const expanded = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
    const number = parseInt(expanded, 16);
    return `rgba(${(number >> 16) & 255}, ${(number >> 8) & 255}, ${number & 255}, ${alpha})`;
  }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function lerp(a, b, amount) { return a + (b - a) * amount; }
  function random(min, max) { return min + Math.random() * (max - min); }
  function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function emitWindowHit(target, amount, source = null) {
    if (!target || target.faction !== playerFactionId || source?.faction === playerFactionId) return;
    const strength = clamp(Number(amount) || 0, 1, 130);
    try {
      window.dispatchEvent(new CustomEvent(WINDOW_HIT_EVENT, {
        detail: {
          kind: target.kind || "unit",
          faction: target.faction,
          x: Number(target.x) || 0,
          y: Number(target.y) || 0,
          strength
        }
      }));
    } catch {}
  }

  function updateCrisisOverlay(dt = 0) {
    const home = cores.find((core) => core.faction === playerFactionId);
    let target = 0;
    if (!refs.crisisOverlay) return;
    if (gameState === "playing" && home?.active) {
      const hpPressure = Math.pow(clamp(1 - home.hp / Math.max(1, home.maxHp), 0, 1), 0.82);
      const nearbyEnemies = units.filter((unit) => !unit.dead && unit.faction !== playerFactionId && distance(unit, home) < 340).length;
      const nearbyAllies = units.filter((unit) => !unit.dead && unit.faction === playerFactionId && !unit.isMiner && distance(unit, home) < 340).length;
      const siegePressure = clamp((nearbyEnemies - nearbyAllies * 0.55) / 7, 0, 1);
      const damagePressure = clamp(home.hit, 0, 1);
      const contested = units.filter((unit) => !unit.dead && !unit.isMiner && distance(unit, home) < 560).length;
      const frontPressure = clamp((contested - 5) / 17, 0, 1);
      target = clamp(hpPressure * 0.62 + siegePressure * 0.31 + damagePressure * 0.19 + frontPressure * 0.12, 0, 1);
    }
    const previousCrisis = crisisLevel;
    const response = target > crisisLevel ? 5.5 : 0.7;
    crisisLevel += (target - crisisLevel) * clamp(dt * response, 0, 1);
    if (Math.abs(target - crisisLevel) < 0.002) crisisLevel = target;
    if (refs.crisisOverlay && Math.abs(previousCrisis - crisisLevel) > 0.0005) {
      refs.crisisOverlay.style.setProperty("--crisis", crisisLevel.toFixed(3));
      refs.crisisOverlay.classList.toggle("is-critical", crisisLevel >= 0.7);
    }
  }

  function updateBattlePressure(dt) {
    const home = cores.find((core) => core.faction === playerFactionId && core.active);
    let target = 0;
    if (gameState === "playing" && home) {
      const enemies = units.filter((unit) => !unit.dead && !unit.isMiner && unit.faction !== playerFactionId);
      const closeEnemies = enemies.filter((unit) => distance(unit, home) < 780);
      const hpPressure = 1 - home.hp / Math.max(1, home.maxHp);
      target = clamp(closeEnemies.length / 16 * 0.42 + hpPressure * 0.36 + clamp(home.hit, 0, 1) * 0.12
        + clamp((enemies.length - 8) / 24, 0, 1) * 0.1, 0, 1);
    }
    battlePressure += (target - battlePressure) * clamp(dt * (target > battlePressure ? 1.8 : 0.65), 0, 1);
    if (Math.abs(target - battlePressure) < 0.002) battlePressure = target;
    pressureAtmosphereClock += dt * (1 + battlePressure * 1.8);
    if (refs.stage) {
      refs.stage.classList.toggle("is-under-pressure", battlePressure > 0.34);
      refs.stage.classList.toggle("is-critical", battlePressure > 0.72);
    }
  }
  function formatTime(seconds) {
    const value = Math.max(0, Math.floor(seconds));
    return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
  }
  function iconName(name) {
    return name.replace(/(^|-)([a-z0-9])/g, (_, separator, letter) => letter.toUpperCase());
  }

  const iconPaths = new Map();

  function drawLucideIcon(name, x, y, size, color = "#fff", strokeWidth = 2) {
    const paths = window.lucide?.icons && lucide.icons[iconName(name)];
    if (!paths) return;
    ctx.save();
    ctx.translate(x - size / 2, y - size / 2);
    ctx.scale(size / 24, size / 24);
    ctx.strokeStyle = color;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    paths.forEach(([tag, attrs]) => {
      if (tag === "path" && attrs.d) {
        if (!iconPaths.has(attrs.d)) iconPaths.set(attrs.d, new Path2D(attrs.d));
        ctx.stroke(iconPaths.get(attrs.d));
      } else if (tag === "circle") {
        ctx.beginPath();
        ctx.arc(Number(attrs.cx), Number(attrs.cy), Number(attrs.r), 0, TAU);
        ctx.stroke();
      } else if (tag === "rect") {
        ctx.strokeRect(Number(attrs.x), Number(attrs.y), Number(attrs.width), Number(attrs.height));
      } else if (tag === "line") {
        ctx.beginPath();
        ctx.moveTo(Number(attrs.x1), Number(attrs.y1));
        ctx.lineTo(Number(attrs.x2), Number(attrs.y2));
        ctx.stroke();
      } else if (tag === "polyline" || tag === "polygon") {
        const points = String(attrs.points || "").trim().split(/\s+/).map((point) => point.split(",").map(Number));
        if (!points.length || !points[0]) return;
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        points.slice(1).forEach(([px, py]) => ctx.lineTo(px, py));
        if (tag === "polygon") ctx.closePath();
        ctx.stroke();
      } else if (tag === "ellipse") {
        ctx.beginPath();
        ctx.ellipse(Number(attrs.cx), Number(attrs.cy), Number(attrs.rx), Number(attrs.ry), 0, 0, TAU);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  function renderIcons(root = document) {
    try {
      if (!window.lucide || typeof lucide.createIcons !== "function") return false;
      lucide.createIcons({ root });
      return true;
    } catch (error) {
      console.warn("Icon rendering unavailable", error);
      return false;
    }
  }

  function setText(element, value) {
    const text = String(value);
    if (element.textContent !== text) element.textContent = text;
  }

  function publishDesktopSession() {
    if (!desktopBridge) return;
    const home = cores.find((core) => core.faction === playerFactionId);
    const health = home ? home.hp / home.maxHp : 1;
    const phase = gameState === "ended" && refs.endScreen.classList.contains("is-core-demolished")
      ? "demolished" : gameState;
    const signature = `${phase}:${health}`;
    if (signature !== desktopSession) {
      desktopSession = signature;
      desktopBridge.syncSession(phase, health);
    }
  }

  function attachDesktopPanel(panelWindow) {
    const url = new URL(panelWindow.location.href);
    const name = url.searchParams.get("panel");
    if (url.origin !== window.location.origin || panelWindow.opener !== window || desktopPanels.has(name)) return;
    let content;
    if (name === "status") {
      content = document.querySelector(".topbar");
      content.querySelector(".top-actions").remove();
      content.append(refs.factionRail);
    } else if (name === "placement") {
      content = document.querySelector(".command-deck");
    } else if (name === "pause") {
      content = refs.pauseScreen;
    } else return;

    // Adopt the existing nodes so listeners and live game references stay intact.
    desktopPanels.add(name);
    const panelDocument = panelWindow.document;
    panelDocument.documentElement.dataset.desktopPanel = name;
    panelWindow.addEventListener("keydown", handleGameKey);
    panelDocument.addEventListener("contextmenu", (event) => event.preventDefault());
    let measured;
    if (name === "pause") {
      panelDocument.body.append(content);
      measured = content.querySelector(".compact-modal");
    } else {
      const frame = panelDocument.createElement("div");
      const caption = panelDocument.createElement("header");
      caption.className = "window-caption";
      caption.textContent = name === "status" ? "\u6218\u573a\u72b6\u6001" : "\u6218\u672f\u653e\u7f6e\u680f";
      frame.append(caption, content);
      panelDocument.body.append(frame);
      measured = frame;
    }
    const reportHeight = () => desktopBridge.reportPanel(
      name, panelWindow.innerWidth, Math.ceil(measured.getBoundingClientRect().height)
    );
    new panelWindow.ResizeObserver(reportHeight).observe(measured);
    reportHeight();
  }

  function connectDesktop() {
    if (desktopBridge || !window.__coreBattleDesktopBridge) return;
    desktopBridge = window.__coreBattleDesktopBridge;
    document.documentElement.dataset.desktopShell = "pyside6";
    resizeRequested = true;
    window.__coreBattleAttachPanel = attachDesktopPanel;
    for (const name of ["status", "placement", "pause"]) {
      window.open(`desktop_panel.html?panel=${name}`, `corebattle-${name}`);
    }
    desktopBridge.suspended.connect((suspended) => {
      desktopSuspended = suspended;
      lastFrame = performance.now();
      if (suspended) clearPointerInput();
    });
    window.addEventListener(WINDOW_HIT_EVENT, ({ detail }) => {
      if (detail?.kind === "core") desktopBridge.reportCoreHit(Math.round(detail.strength));
    });
    publishDesktopSession();
  }

  function resizeCanvas() {
    resizeRequested = false;
    const nextWidth = refs.stage.clientWidth;
    const nextHeight = refs.stage.clientHeight;
    if (!nextWidth || !nextHeight) return;
    const software = window.__coreBattleSoftwareRendering;
    const budget = software ? SOFTWARE_PIXEL_LIMIT : RENDER_PIXEL_LIMIT;
    const scale = Math.min(window.devicePixelRatio || 1, software ? 1 : 2, Math.sqrt(budget / (nextWidth * nextHeight)));
    const pixelWidth = Math.max(1, Math.floor(nextWidth * scale));
    const pixelHeight = Math.max(1, Math.floor(nextHeight * scale));
    if (width === nextWidth && height === nextHeight && scale === dpr
        && canvas.width === pixelWidth && canvas.height === pixelHeight) return;
    const center = screenToWorld(width / 2, height / 2);
    width = nextWidth;
    height = nextHeight;
    dpr = scale;
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (cores.length) {
      cameraX = center.x - worldViewWidth() / 2;
      cameraY = center.y - worldViewHeight() / 2;
    } else centerCameraOn({ x: 0.16, y: 0.52 });
    clampCamera();
    cameraRevision += 1;
    redrawRequested = true;
  }

  function worldViewWidth() {
    return width / cameraZoom;
  }

  function worldViewHeight() {
    return height / cameraZoom;
  }

  function clampCamera() {
    cameraX = clamp(cameraX, 0, Math.max(0, WORLD_WIDTH - worldViewWidth()));
    cameraY = clamp(cameraY, 0, Math.max(0, WORLD_HEIGHT - worldViewHeight()));
    viewport = { x: cameraX, y: cameraY, width: worldViewWidth(), height: worldViewHeight() };
  }

  function setCamera(x, y) {
    const nextX = clamp(x, 0, Math.max(0, WORLD_WIDTH - worldViewWidth()));
    const nextY = clamp(y, 0, Math.max(0, WORLD_HEIGHT - worldViewHeight()));
    if (nextX !== cameraX || nextY !== cameraY) {
      cameraX = nextX;
      cameraY = nextY;
      cameraRevision += 1;
      viewport = { x: cameraX, y: cameraY, width: worldViewWidth(), height: worldViewHeight() };
    }
  }

  function setCameraZoomAt(nextZoom, centerX = width / 2, centerY = height / 2, anchor = null) {
    const worldAnchor = anchor || screenToWorld(centerX, centerY);
    const next = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
    if (next === cameraZoom && !anchor) return;
    cameraZoom = next;
    cameraX = worldAnchor.x - centerX / cameraZoom;
    cameraY = worldAnchor.y - centerY / cameraZoom;
    clampCamera();
    cameraRevision += 1;
    minimapFrameRevision = -1;
  }

  function resetCameraZoom() {
    cameraZoom = 1;
    clampCamera();
    cameraRevision += 1;
    minimapFrameRevision = -1;
  }

  function centerCameraOn(point) {
    setCamera(point.x * WORLD_WIDTH - worldViewWidth() / 2, point.y * WORLD_HEIGHT - worldViewHeight() * 0.48);
  }

  function screenToWorld(x, y) {
    return { x: x / cameraZoom + cameraX, y: y / cameraZoom + cameraY };
  }

  function worldToScreen(x, y) {
    return { x: (x - cameraX) * cameraZoom, y: (y - cameraY) * cameraZoom };
  }

  function visibleInViewport(x, y, margin = 60) {
    return x >= cameraX - margin && x <= cameraX + worldViewWidth() + margin
      && y >= cameraY - margin && y <= cameraY + worldViewHeight() + margin;
  }

  function buildScenery() {
    const scenery = [];
    const count = Math.round(150 * Math.sqrt(5));
    for (let i = 0; i < count; i += 1) {
      scenery.push({
        x: random(0.01, 0.99), y: random(0.01, 0.99), size: random(0.65, 2.1),
        kind: Math.random() > 0.52 ? "stone" : Math.random() > 0.48 ? "bush" : "grass",
        rotation: random(0, TAU)
      });
    }
    return scenery;
  }

  function createAudio() {
    if (!audioContext) {
      try { audioContext = new (window.AudioContext || window.webkitAudioContext)(); } catch { audioContext = null; }
    }
    if (audioContext && audioContext.state === "suspended") audioContext.resume();
  }

  function tone(frequency, duration = 0.07, type = "sine", volume = 0.025, slide = 0) {
    if (muted) return;
    createAudio();
    if (!audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    if (slide) oscillator.frequency.linearRampToValueAtTime(frequency + slide, audioContext.currentTime + duration);
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  }

  function initFactionInputs() {
    refs.factionSelect.innerHTML = factions.map((faction) => `
      <button class="faction-card" type="button" data-faction="${faction.id}" style="--faction-color:${faction.color}" aria-pressed="false">
        <span class="faction-card-head">
          <span class="faction-emblem"><i data-lucide="${faction.icon}"></i></span>
          <span class="selection-mark"><i data-lucide="check"></i></span>
        </span>
        <p class="faction-role">${faction.english}</p>
        <h3 class="faction-name">${faction.name}</h3>
        <p class="faction-motto">${faction.motto}</p>
        <div class="faction-traits">
          <span class="trait">${faction.trait.split(" \u00b7 ")[0]}</span>
          <span class="trait">${faction.trait.split(" \u00b7 ")[1]}</span>
          <span class="trait">\u4e09\u65b9\u6df7\u6218</span>
        </div>
        <span class="card-skill"><small>\u4e13\u5c5e\u7edd\u6280</small><strong><i data-lucide="${faction.skillIcon}"></i>${faction.skillName}</strong></span>
      </button>
    `).join("");
    refs.factionSelect.querySelectorAll(".faction-card").forEach((card) => {
      card.addEventListener("click", () => selectFaction(card.dataset.faction));
    });
    refs.difficultySelect.innerHTML = DIFFICULTIES.map((difficulty) => `
      <button class="difficulty-option" type="button" role="radio" aria-checked="false" data-difficulty="${difficulty.id}">
        <i data-lucide="${difficulty.id === "loose" ? "unlock" : difficulty.id === "firm" ? "gauge" : "flame"}"></i>
        <span><strong>${difficulty.name}</strong><small>${difficulty.code}</small></span>
      </button>
    `).join("");
    refs.difficultySelect.querySelectorAll("[data-difficulty]").forEach((option) => {
      option.addEventListener("click", () => selectDifficulty(option.dataset.difficulty));
    });
  }

  function selectDifficulty(id) {
    const difficulty = difficultyById[id];
    if (!difficulty) return;
    selectedDifficultyId = id;
    refs.difficultySelect.querySelectorAll("[data-difficulty]").forEach((option) => {
      const selected = option.dataset.difficulty === id;
      option.classList.toggle("is-selected", selected);
      option.setAttribute("aria-checked", String(selected));
    });
    refs.difficultyDescription.textContent = difficulty.label;
    const selectedDifficultyName = document.getElementById("selectedDifficultyName");
    if (selectedDifficultyName) selectedDifficultyName.textContent = difficulty.label;
  }

  function selectFaction(id) {
    if (!factionById[id]) return;
    selectedFactionId = id;
    const faction = factionById[id];
    refs.factionSelect.querySelectorAll(".faction-card").forEach((card) => {
      const selected = card.dataset.faction === id;
      card.classList.toggle("is-selected", selected);
      card.setAttribute("aria-pressed", String(selected));
    });
    refs.selectedFactionName.textContent = faction.name;
    refs.selectedSkillName.textContent = faction.skillName;
    refs.briefMark.innerHTML = `<i data-lucide="${faction.icon}"></i>`;
    refs.briefMark.style.color = faction.color;
    renderIcons(refs.briefMark);
    tone(390, 0.04, "triangle", 0.012, 60);
  }

  function createPlayerConsole() {
    const faction = factionById[playerFactionId];
    refs.playerFactionLabel.textContent = faction.name;
    refs.playerFactionLabel.style.color = faction.color;
    refs.unitGrid.innerHTML = faction.units.map((unit, index) => `
      <button class="unit-card" type="button" data-unit="${unit.id}" data-unlock="${Math.max(1, index)}" style="--unit-color:${faction.color}">
        <span class="unit-top"><span class="unit-glyph"><i data-lucide="${unit.icon}"></i></span><span class="unit-cost">${unit.cost}</span></span>
        <span class="unit-name">${unit.name}</span>
        <span class="unit-meta"><span>${unit.role}</span><span class="key-hint">${index + 1}</span><span class="unit-unlock">L${Math.max(1, index)}</span></span>
      </button>
    `).join("");
    refs.unitGrid.querySelectorAll(".unit-card").forEach((card) => {
      card.addEventListener("click", () => deployPlayerUnit(card.dataset.unit));
    });
    refs.skillName.textContent = faction.skillName;
    refs.skillDescription.textContent = faction.skillShort;
    refs.skillButton.querySelector(".skill-icon").innerHTML = `<i data-lucide="${faction.skillIcon}"></i>`;
    renderIcons(refs.unitGrid);
    renderIcons(refs.skillButton);
    renderBuildConsole();
  }

  function renderBuildConsole() {
    if (!playerFactionId) return;
    refs.buildGrid.innerHTML = Object.entries(BUILDING_TYPES).map(([id, building]) => {
      const unlock = id === "tower" ? 2 : id === "mine" ? 3 : building.unlock || 1;
      return `
      <button class="build-card" type="button" data-build="${id}" data-unlock="${unlock}"
        aria-label="${building.name}\uff0c${building.cost} \u77ff\u77f3\uff0c${building.population} \u4eba\u53e3${unlock > 1 ? `\uff0c${unlock} \u7ea7\u89e3\u9501` : ""}"
        style="--build-color:${factionById[playerFactionId].color}">
        <i data-lucide="${building.icon}"></i><span>${building.name}</span><small>${building.cost}</small>
      </button>
    `;
    }).join("");
    refs.buildGrid.querySelectorAll("[data-build]").forEach((card) => {
      card.addEventListener("click", () => armBuilding(card.dataset.build));
    });
    renderIcons(refs.buildGrid);
  }

  function setDemolishMode(enabled) {
    demolishMode = Boolean(enabled);
    if (demolishMode) selectedBuild = null;
    refs.buildGrid.querySelectorAll("[data-build]").forEach((card) => card.classList.remove("is-active"));
    refs.demolishButton?.classList.toggle("is-active", demolishMode);
    refs.demolishButton?.setAttribute("aria-pressed", String(demolishMode));
    if (demolishMode) {
      refs.buildHint.textContent = goldenCicada ? "\u91d1\u87fe\uff1a\u4e00\u6b21\u62c6\u9664\u4efb\u610f\u58eb\u5175\u3001\u5efa\u7b51\u4e0e\u654c\u65b9\u6838\u5fc3" : "\u62c6\u9664\u5df2\u65b9\u5efa\u7b51\uff1b\u8fde\u7eed\u5207\u6362\u62c6\u9664 10 \u6b21\u89e3\u9501\u91d1\u87fe";
      refs.placementHint.textContent = goldenCicada
        ? "\u91d1\u87fe\u72b6\u6001\uff1a\u70b9\u51fb\u4efb\u610f\u58eb\u5175\u3001\u5efa\u7b51\u6216\u654c\u65b9\u6838\u5fc3\u4e00\u6b21\u5373\u53ef\u94f2\u9664"
        : "\u62c6\u9664\u6a21\u5f0f\uff1a\u5148\u62c6\u5df2\u65b9\u5efa\u7b51\uff0c\u8fde\u7eed\u5f00\u5173 5 \u56de\u89e3\u9501\u91d1\u87fe";
      refs.placementHint.classList.add("is-visible");
    } else if (gameState === "playing") {
      refs.buildHint.textContent = "\u9009\u62e9\u5efa\u7b51\u540e\u70b9\u51fb\u5730\u9762";
      refs.placementHint.classList.remove("is-visible");
      refs.placementHint.textContent = "";
    }
    canvas.classList.toggle("is-demolishing", demolishMode);
    canvas.classList.toggle("is-golden-cicada", demolishMode && goldenCicada);
    updateConsole(true);
  }

  function toggleDemolishMode() {
    if (gameState !== "playing" || !playerFactionId) return;
    const now = performance.now();
    goldenCicadaClicks = now - lastDemolishToggleAt <= GOLDEN_CICADA_SWITCH_INTERVAL
      ? goldenCicadaClicks + 1
      : 1;
    lastDemolishToggleAt = now;
    if (!goldenCicada && goldenCicadaClicks >= GOLDEN_CICADA_TOGGLE_TARGET) {
      unlockGoldenCicada();
      return;
    }
    setDemolishMode(!demolishMode);
    updateGoldenCicadaButton();
    if (!goldenCicada && goldenCicadaClicks > 1) {
      showToast(`\u91d1\u87fe\u89e3\u9501\u8fdb\u5ea6 ${goldenCicadaClicks}/${GOLDEN_CICADA_TOGGLE_TARGET}`);
    }
  }

  function updateGoldenCicadaButton() {
    if (!refs.demolishButton) return;
    refs.demolishButton.classList.toggle("is-golden-cicada", goldenCicada);
    const label = goldenCicada ? "\u91d1\u87fe" : goldenCicadaClicks > 0 && goldenCicadaClicks < GOLDEN_CICADA_TOGGLE_TARGET
      ? `\u62c6\u9664 ${goldenCicadaClicks}/${GOLDEN_CICADA_TOGGLE_TARGET}`
      : "\u62c6\u9664";
    refs.demolishButton.querySelector("span").textContent = label;
    refs.demolishButton.setAttribute("aria-label", goldenCicada ? "\u91d1\u87fe\uff1a\u4e00\u6b21\u62c6\u9664\u4efb\u610f\u58eb\u5175\u3001\u5efa\u7b51\u4e0e\u654c\u65b9\u6838\u5fc3" : label);
  }

  function unlockGoldenCicada() {
    goldenCicada = true;
    goldenCicadaClicks = GOLDEN_CICADA_TOGGLE_TARGET;
    selectedBuild = null;
    refs.buildGrid.querySelectorAll("[data-build]").forEach((card) => card.classList.remove("is-active"));
    refs.demolishButton.innerHTML = `<i data-lucide="sparkles"></i><span>\u91d1\u87fe</span>`;
    renderIcons(refs.demolishButton);
    setDemolishMode(true);
    updateGoldenCicadaButton();
    announce("\u91d1\u87fe\u89c9\u9192", 1500);
    addFeed("<b>\u91d1\u87fe\u89c9\u9192</b>\uff1a\u4efb\u610f\u58eb\u5175\u3001\u5efa\u7b51\u4e0e\u654c\u65b9\u6838\u5fc3\u4e00\u51fb\u94f2\u9664");
    spawnImpact(factionById[playerFactionId].spawn.x * WORLD_WIDTH, factionById[playerFactionId].spawn.y * WORLD_HEIGHT, 36, "#f4d86f", 1.2);
    shake = Math.max(shake, 0.35);
    tone(720, 0.28, "triangle", 0.045, 260);
    showToast("\u91d1\u87fe\u89c9\u9192\uff1a\u4e00\u6b21\u94f2\u9664\u4efb\u610f\u58eb\u5175\u3001\u5efa\u7b51\u4e0e\u654c\u65b9\u6838\u5fc3");
  }

  function armBuilding(typeId) {
    if (gameState !== "playing" || !playerFactionId) return;
    const buildingDef = BUILDING_TYPES[typeId];
    if (!buildingDef) return;
    if (selectedBuild === typeId) {
      selectedBuild = null;
      refs.buildGrid.querySelectorAll("[data-build]").forEach((card) => card.classList.remove("is-active"));
      refs.buildHint.textContent = "\u9009\u62e9\u5efa\u7b51\u540e\u70b9\u51fb\u5730\u9762";
      refs.placementHint.classList.remove("is-visible");
      refs.placementHint.textContent = "";
      canvas.classList.remove("is-wall-drawing");
      wallDrag = null;
      updateConsole(true);
      return;
    }
    if (typeId === "tower" && level < 2) {
      showToast("\u7bad\u5854\u9700\u8981 2 \u7ea7");
      return;
    }
    if (typeId === "mine" && level < 3) {
      showToast("\u77ff\u573a\u9700\u8981 3 \u7ea7");
      return;
    }
    if (buildingDef.unlock && level < buildingDef.unlock) {
      showToast(`${buildingDef.name}\u9700\u8981 ${buildingDef.unlock} \u7ea7`);
      return;
    }
    if (typeId !== "house" && playerPopulation() + buildingDef.population > maxPopulation()) {
      showToast("\u4eba\u53e3\u4e0a\u9650\u4e0d\u8db3\uff0c\u5efa\u7b51\u4e5f\u4f1a\u5360\u7528\u4eba\u53e3");
      return;
    }
    if (resource < buildingDef.cost && typeId !== "wall") {
      showToast(`\u77ff\u77f3\u4e0d\u8db3\uff0c\u8fd8\u9700\u8981 ${Math.ceil(buildingDef.cost - resource)}`);
      return;
    }
    const homeCore = cores.find((core) => core.faction === playerFactionId);
    if (!homeCore?.active) {
      showToast("\u6838\u5fc3\u5df2\u5931\u5b88\uff0c\u65e0\u6cd5\u5efa\u9020");
      return;
    }
    selectedBuild = typeId;
    if (selectedBuild) setDemolishMode(false);
    refs.buildGrid.querySelectorAll("[data-build]").forEach((card) => {
      card.classList.toggle("is-active", card.dataset.build === selectedBuild);
    });
    refs.buildHint.textContent = selectedBuild
      ? (typeId === "wall" ? "\u57ce\u5899\u8fde\u7eed\u7ed8\u5236\u4e2d\uff0c\u518d\u70b9\u57ce\u5899\u53d6\u6d88" : `\u8fde\u7eed\u5e03\u7f6e${buildingDef.name}\uff0c\u518d\u70b9\u4e00\u6b21\u53d6\u6d88`)
      : "\u9009\u62e9\u5efa\u7b51\u540e\u70b9\u51fb\u5730\u9762";
    refs.placementHint.textContent = selectedBuild
      ? (typeId === "wall" ? "\u57ce\u5899\uff1a\u8d8a\u957f\u8017\u8d39\u8d8a\u9ad8"
          : typeId === "banner" ? "\u65d7\u5e1c\u5854\uff1a\u5728\u5df1\u65b9\u56fd\u571f\u5185\u4efb\u610f\u4f4d\u7f6e\u63d2\u65d7"
          : `\u8fde\u7eed\u5e03\u7f6e${buildingDef.name}\uff1a${buildingDef.cost} \u77ff\u77f3`)
      : "";
    refs.placementHint.classList.toggle("is-visible", Boolean(selectedBuild));
    updateConsole(true);
  }

  function canPlaceBuilding(type, x, y) {
    const def = BUILDING_TYPES[type];
    if (!def) return { ok: false, reason: "\u5efa\u7b51\u7c7b\u578b\u65e0\u6548" };
    const homeCore = cores.find((core) => core.faction === playerFactionId);
    if (!homeCore?.active) return { ok: false, reason: "\u6838\u5fc3\u5df2\u5931\u5b88" };
    if (resource < def.cost) return { ok: false, reason: "\u77ff\u77f3\u4e0d\u8db3" };
    if (type === "tower" && level < 2) return { ok: false, reason: "\u7bad\u5854\u9700\u8981 2 \u7ea7" };
    if (type === "mine" && level < 3) return { ok: false, reason: "\u77ff\u573a\u9700\u8981 3 \u7ea7" };
    if (def.unlock && level < def.unlock) return { ok: false, reason: `${def.name}\u9700\u8981 ${def.unlock} \u7ea7` };
    if (type !== "house" && playerPopulation() + def.population > maxPopulation()) return { ok: false, reason: "\u4eba\u53e3\u4e0a\u9650\u4e0d\u8db3" };
    const radius = def.radius;
    if (x < radius || y < radius || x > WORLD_WIDTH - radius || y > WORLD_HEIGHT - radius) return { ok: false, reason: "\u8bf7\u5728\u5730\u56fe\u5185\u5efa\u9020" };
    if (!insideTerritory(playerFactionId, x, y, type === "banner" ? 0 : radius)) {
      return { ok: false, reason: "\u53ea\u80fd\u5728\u5df1\u65b9\u56fd\u571f\u5185\u5efa\u9020" };
    }
    const blocked = cores.some((core) => core.active && distance(core, { x, y }) < core.radius + radius + 18)
      || resourceNodes.some((node) => distance(node, { x, y }) < node.radius + radius + 10)
      || buildings.some((building) => building.active && distance(building, { x, y }) < building.radius + radius + 10);
    if (blocked) return { ok: false, reason: "\u4f4d\u7f6e\u88ab\u5360\u7528" };
    return { ok: true };
  }

  function normalizeWallPoints(points) {
    const source = Array.isArray(points) && points.length >= 2
      ? points
      : [{ x: points?.x1 ?? 0, y: points?.y1 ?? 0 }, { x: points?.x2 ?? 0, y: points?.y2 ?? 0 }];
    const result = [{ x: source[0].x, y: source[0].y }];
    const maximum = WALL_MAX_LENGTH * 1.35;
    let accumulated = 0;
    for (let index = 1; index < source.length && accumulated < maximum; index += 1) {
      const previous = source[index - 1];
      const point = source[index];
      const segmentLength = Math.hypot(point.x - previous.x, point.y - previous.y);
      if (segmentLength < 0.5) continue;
      const room = maximum - accumulated;
      if (segmentLength > room) {
        const ratio = room / segmentLength;
        result.push({ x: previous.x + (point.x - previous.x) * ratio, y: previous.y + (point.y - previous.y) * ratio });
        break;
      }
      result.push({ x: point.x, y: point.y });
      accumulated += segmentLength;
    }
    if (result.length < 2) result.push({ x: result[0].x + 1, y: result[0].y });
    return result;
  }

  function wallSegmentFromDrag(start, end) {
    return wallSegmentFromPoints([start, end]);
  }

  function wallSegmentFromPoints(points) {
    const normalized = normalizeWallPoints(points);
    const length = wallPolylineLength(normalized);
    return { points: normalized, length };
  }

  function appendWallPoint(drag, point) {
    const points = drag.points;
    const previous = points[points.length - 1];
    const spacing = Math.max(7, Math.min(14, drag.pointSpacing || 12));
    const pointDistance = Math.hypot(point.x - previous.x, point.y - previous.y);
    if (pointDistance < spacing) {
      if (drag.finishing && pointDistance > 0.5) points.push({ x: point.x, y: point.y });
      return false;
    }
    const used = wallPolylineLength(points);
    const room = WALL_MAX_LENGTH - used;
    if (room <= 0) return false;
    const ratio = Math.min(1, room / pointDistance);
    points.push({ x: previous.x + (point.x - previous.x) * ratio, y: previous.y + (point.y - previous.y) * ratio });
    if (points.length > 72) {
      const simplified = [points[0]];
      for (let index = 1; index < points.length - 1; index += 2) simplified.push(points[index]);
      simplified.push(points[points.length - 1]);
      drag.points = simplified;
    }
    return true;
  }

  function wallCostForLength(length) {
    return Math.ceil(WALL_BASE_COST + clamp(length, WALL_MIN_LENGTH, WALL_MAX_LENGTH) * WALL_COST_PER_PIXEL);
  }

  function wallHpForLength(length) {
    return Math.round(WALL_HP_BASE + clamp(length, WALL_MIN_LENGTH, WALL_MAX_LENGTH) * WALL_HP_PER_PIXEL);
  }

  function canPlaceWallSegment(start, end) {
    return canPlaceWallPoints([start, end]);
  }

  function canPlaceWallPoints(points) {
    const segment = wallSegmentFromPoints(points);
    const cost = wallCostForLength(segment.length);
    if (!playerFactionId || gameState !== "playing") return { ok: false, reason: "\u6218\u6597\u672a\u5f00\u59cb" };
    const homeCore = cores.find((core) => core.faction === playerFactionId);
    if (!homeCore?.active) return { ok: false, reason: "\u6838\u5fc3\u5df2\u5931\u5b88" };
    if (level < 2) return { ok: false, reason: "\u57ce\u5899\u9700\u8981 2 \u7ea7" };
    if (resource < cost) return { ok: false, reason: "\u77ff\u77f3\u4e0d\u8db3" };
    if (playerPopulation() + BUILDING_TYPES.wall.population > maxPopulation()) return { ok: false, reason: "\u4eba\u53e3\u4e0a\u9650\u4e0d\u8db3" };
    for (const point of segment.points) {
      if (point.x < 20 || point.y < 20 || point.x > WORLD_WIDTH - 20 || point.y > WORLD_HEIGHT - 20) return { ok: false, reason: "\u8bf7\u5728\u5730\u56fe\u5185\u5efa\u9020" };
      if (!insideTerritory(playerFactionId, point.x, point.y, WALL_HALF_WIDTH)) return { ok: false, reason: "\u53ea\u80fd\u5728\u5df1\u65b9\u56fd\u571f\u5185\u5efa\u9020" };
    }
    const wallShape = { points: segment.points };
    const touchingOwnWallIds = new Set(buildings
      .filter((building) => building.active && building.type === "wall" && building.faction === playerFactionId
        && wallEndpointConnection({ points: segment.points, active: true }, building) <= WALL_JOIN_DISTANCE)
      .map((building) => building.id));
    const blocked = cores.some((core) => core.active && distanceToWall(core, wallShape) < core.radius + WALL_HALF_WIDTH + 15)
      || resourceNodes.some((node) => distanceToWall(node, wallShape) < (node.radius || 32) + WALL_HALF_WIDTH + 8)
      || buildings.some((building) => building.active && (building.type === "wall"
        ? !touchingOwnWallIds.has(building.id) && wallShapesOverlap(wallShape, building, 20)
        : distanceToWall(building, wallShape) < building.radius + WALL_HALF_WIDTH + 7));
    if (blocked) return { ok: false, reason: "\u4f4d\u7f6e\u88ab\u5360\u7528" };
    return { ok: true, segment, cost };
  }

  function createWallBuilding(factionId, segment, cost, hp) {
    const points = segment.points.map((point) => ({ x: point.x, y: point.y }));
    const start = points[0];
    const end = points[points.length - 1];
    const wallSegmentsState = createWallSegmentStates(points, hp);
    const segmentCount = wallSegmentsState.length;
    const segmentLength = Math.max(1, segment.length / Math.max(1, segmentCount));
    return {
      kind: "building", type: "wall", faction: factionId,
      id: `building-${uid++}`,
      x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
      y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
      points, wallX1: start.x, wallY1: start.y, wallX2: end.x, wallY2: end.y,
      wallLength: segment.length, wallHalfWidth: WALL_HALF_WIDTH,
      wallSegments: wallSegmentsState, wallSegmentLength: segmentLength, wallSegmentCount: segmentCount,
      radius: WALL_HALF_WIDTH, hp, maxHp: hp, cost, population: BUILDING_TYPES.wall.population,
      active: true, hit: 0, attackClock: random(0, 0.5), bob: random(0, TAU), reserve: 0
    };
  }

  function placeWallPoints(points) {
    if (!playerFactionId || gameState !== "playing") return false;
    const check = canPlaceWallPoints(points);
    if (!check.ok) { showToast(check.reason); return false; }
    resource -= check.cost;
    const wall = createWallBuilding(playerFactionId, check.segment, check.cost, wallHpForLength(check.segment.length));
    buildings.push(wall);
    wallDrag = null;
    refs.buildGrid.querySelectorAll("[data-build]").forEach((card) => card.classList.toggle("is-active", card.dataset.build === selectedBuild));
    refs.buildHint.textContent = "\u57ce\u5899\u8fde\u7eed\u7ed8\u5236\u4e2d\uff0c\u518d\u70b9\u57ce\u5899\u53d6\u6d88";
    refs.placementHint.textContent = "\u57ce\u5899\u8fde\u7eed\u7ed8\u5236\u4e2d\uff1a\u8d8a\u957f\u8017\u8d39\u8d8a\u9ad8";
    refs.placementHint.classList.toggle("is-visible", selectedBuild === "wall");
    spawnImpact(wall.x, wall.y, 10, COLORS[playerFactionId].main, 0.55);
    addFeed(`\u5efa\u9020\u5b8c\u6210\uff1a<b>\u57ce\u5899 ${Math.round(check.segment.length)}</b>`);
    updateConsole(true);
    return true;
  }

  function placeWall(start, end) {
    return placeWallPoints([start, end]);
  }

  function placeBuilding(type, x, y) {
    if (!playerFactionId || gameState !== "playing") return false;
    if (type === "wall") return placeWall({ x, y }, { x: x + (BUILDING_TYPES.wall.drawLength || 190), y });
    const check = canPlaceBuilding(type, x, y);
    if (!check.ok) {
      showToast(check.reason);
      return false;
    }
    const def = BUILDING_TYPES[type];
    resource -= def.cost;
    const placedBuilding = {
      kind: "building", type, faction: playerFactionId,
      id: `building-${uid++}`,
      x, y, radius: def.radius, hp: def.hp, maxHp: def.hp,
      active: true, hit: 0, attackClock: random(0, 0.5), bob: random(0, TAU),
      reserve: type === "mine" ? 900 : 0
    };
    buildings.push(placedBuilding);
    replenishBuildingGarrison(placedBuilding, true);
    if (type === "mine") {
      units.filter((unit) => !unit.dead && unit.faction === playerFactionId && unit.isMiner)
        .forEach((miner) => { miner.miningNode = findMiningNode(miner); });
      showToast("\u77ff\u573a\u5efa\u6210\uff0c\u4e94\u540d\u77ff\u5de5\u5df2\u5f00\u59cb\u91c7\u96c6");
    }
    if (type === "house") houseCount += 1;
    if (type === "tower") towerCount += 1;
    if (type === "mine") mineCount += 1;
    refs.buildGrid.querySelectorAll("[data-build]").forEach((card) => card.classList.toggle("is-active", card.dataset.build === selectedBuild));
    refs.buildHint.textContent = selectedBuild
      ? `\u8fde\u7eed\u5e03\u7f6e${def.name}\uff0c\u518d\u70b9\u4e00\u6b21\u53d6\u6d88`
      : "\u9009\u62e9\u5efa\u7b51\u540e\u70b9\u51fb\u5730\u9762";
    refs.placementHint.textContent = selectedBuild ? `\u8fde\u7eed\u5e03\u7f6e${def.name}\uff1a${def.cost} \u77ff\u77f3` : "";
    refs.placementHint.classList.toggle("is-visible", Boolean(selectedBuild));
    invalidateTerritoryControl();
    spawnImpact(x, y, 12, COLORS[playerFactionId].main, 0.6);
    addFeed(`\u5efa\u9020\u5b8c\u6210\uff1a<b>${def.name}</b>`);
    updateConsole(true);
    return true;
  }

  function upgradeBase() {
    if (gameState !== "playing" || !playerFactionId) return;
    if (level >= LEVEL_RULES.length) {
      showToast("\u57fa\u5730\u5df2\u7ecf\u662f\u6ee1\u7ea7");
      return;
    }
    const homeCore = cores.find((core) => core.faction === playerFactionId);
    if (!homeCore?.active) return;
    const cost = LEVEL_RULES[level - 1].nextCost;
    if (resource < cost) {
      showToast(`\u5347\u7ea7\u9700\u8981 ${cost} \u77ff\u77f3`);
      return;
    }
    resource -= cost;
    level += 1;
    homeCore.maxHp += 240;
    homeCore.hp = Math.min(homeCore.maxHp, homeCore.hp + 240);
    announce(`\u57fa\u5730\u5347\u81f3 ${level} \u7ea7`, 1300);
    addFeed(`\u57fa\u5730\u5347\u7ea7\uff1a<b>${level} \u7ea7</b>`);
    spawnImpact(homeCore.x, homeCore.y, 18, COLORS[playerFactionId].main, 0.8);
    updateConsole(true);
  }

  function grantResources(amount) {
    resource += amount;
    updateConsole(true);
  }

  function createCoreState() {
    cores = factions.map((faction) => ({
      kind: "core",
      faction: faction.id, nx: faction.spawn.x, ny: faction.spawn.y,
      x: faction.spawn.x * WORLD_WIDTH, y: faction.spawn.y * WORLD_HEIGHT,
      maxHp: 1600, hp: 1600, radius: clamp(Math.min(width, height) * 0.075, 27, 48),
      pulse: random(0, TAU), hit: 0, active: true, spawnIndex: 0, attackClock: 0
    }));
    coreAlive = { gang: true, fur: true, thanos: true };
  }

  function createResourceNodes() {
    const seeds = [
      { x: 0.33, y: 0.34, amount: 1200, faction: "neutral" },
      { x: 0.44, y: 0.72, amount: 1500, faction: "neutral" },
      { x: 0.63, y: 0.42, amount: 1300, faction: "neutral" },
      { x: 0.84, y: 0.24, amount: 900, faction: "fur" },
      { x: 0.25, y: 0.75, amount: 900, faction: "gang" },
      { x: 0.46, y: 0.13, amount: 900, faction: "thanos" }
    ];
    resourceNodes = seeds.map((seed, index) => ({
      kind: "resource", id: `node-${index}`, x: seed.x * WORLD_WIDTH, y: seed.y * WORLD_HEIGHT,
      amount: seed.amount, maxAmount: seed.amount, faction: seed.faction, pulse: random(0, TAU)
    }));
  }

  function createStartingBuildings() {
    buildings = [];
    houseCount = 0;
    towerCount = 0;
    mineCount = 0;
    selectedBuild = null;
    demolishMode = false;
    goldenCicada = false;
    goldenCicadaClicks = 0;
    lastDemolishToggleAt = -Infinity;
    refs.demolishButton?.classList.remove("is-active");
    canvas.classList.remove("is-demolishing");
    invalidateTerritoryControl();
  }

  function startGame() {
    createAudio();
    refs.pauseButton.innerHTML = `<i data-lucide="pause"></i>`;
    renderIcons(refs.pauseButton);
    playerFactionId = selectedFactionId;
    activeDifficultyId = selectedDifficultyId;
    gameState = "playing";
    units = [];
    shots = [];
    effects = [];
    particles = [];
    recentFeed = [];
    order = null;
    resource = 260;
    income = 13;
    skillCharge = 0;
    level = 1;
    houseCount = 0;
    towerCount = 0;
    mineCount = 0;
    selectedBuild = null;
    demolishMode = false;
    goldenCicada = false;
    goldenCicadaClicks = 0;
    lastDemolishToggleAt = -Infinity;
    crisisLevel = 0;
    battlePressure = 0;
    pressureAtmosphereClock = 0;
    elapsed = 0;
    lastFrame = performance.now();
    factionEconomy = { gang: 100, fur: 100, thanos: 100 };
    aiStrategies = Object.fromEntries(factions.map((faction) => [faction.id, {
      deployClock: random(0.2, 1.2),
      buildClock: random(0.8, 2.2),
      levelClock: random(1, 3),
      minerClock: random(0.2, 1.8),
      focus: null,
      focusClock: random(0, 2.5),
      lane: null,
      threat: null,
      threatClock: 0,
      squads: [],
      squadSerial: 0
    }]));
    factions.forEach((faction) => { faction.skill.charge = 0; });
    playerStats = { kills: 0, deployments: 0, damage: 0 };
    createCoreState();
    invalidateTerritoryControl();
    createResourceNodes();
    createStartingBuildings();
    resetCameraZoom();
    centerCameraOn(factionById[playerFactionId].spawn);
    createPlayerConsole();
    refs.startScreen.classList.remove("is-open");
    refs.endScreen.classList.remove("is-open");
    refs.endScreen.classList.remove("is-core-demolished");
    refs.pauseScreen.classList.remove("is-open");
    if (refs.crisisOverlay) {
      crisisLevel = 0;
      refs.crisisOverlay.style.setProperty("--crisis", "0");
      refs.crisisOverlay.classList.remove("is-critical");
    }
    refs.phaseLabel.textContent = "\u4e09\u65b9\u4ea4\u6218\u4e2d";
    refs.factionRail.innerHTML = factions.map((faction) => `
      <div class="faction-status" data-status="${faction.id}" style="--status-color:${faction.color}">
        <span class="status-symbol"><i data-lucide="${faction.icon}"></i></span>
        <span class="status-copy">
          <span class="status-name-line"><strong>${faction.name}</strong><span data-core-hp>1600</span></span>
          <span class="core-track"><i data-core-track style="width:100%"></i></span>
        </span>
        <span class="status-count"><b data-army-count>0</b>\u5175\u529b</span>
      </div>
    `).join("");
    refs.factionRail.querySelector(`[data-status="${playerFactionId}"]`).classList.add("is-player");
    renderIcons(refs.factionRail);
    clearOrder(false);
    updateConsole(true);
    announce("\u4e09\u65b9\u5f00\u6218", 1200);
    countdown("3");
    setTimeout(() => countdown("2"), 300);
    setTimeout(() => countdown("1"), 600);
    tone(220, 0.12, "triangle", 0.035, 100);
    for (let i = 0; i < 3; i += 1) {
      const faction = factions[i];
      const unit = faction.units[0];
      spawnUnit(faction.id, unit, faction.spawn.x * WORLD_WIDTH, faction.spawn.y * WORLD_HEIGHT, true);
      factionEconomy[faction.id] -= unit.cost;
    }
  }

  function resetToStart() {
    if (document.fullscreenElement === refs.endScreen) document.exitFullscreen().catch(() => {});
    gameState = "start";
    desktopBridge?.clearNotices();
    clearHover();
    cancelCameraDrag();
    selectedBuild = null;
    demolishMode = false;
    canvas.classList.remove("is-demolishing", "is-golden-cicada");
    refs.pauseButton.innerHTML = `<i data-lucide="pause"></i>`;
    renderIcons(refs.pauseButton);
    playerFactionId = null;
    units = [];
    buildings = [];
    resourceNodes = [];
    shots = [];
    particles = [];
    effects = [];
    cores = [];
    goldenCicada = false;
    goldenCicadaClicks = 0;
    lastDemolishToggleAt = -Infinity;
    resetCameraZoom();
    invalidateTerritoryControl();
    refs.pauseScreen.classList.remove("is-open");
    refs.endScreen.classList.remove("is-open");
    refs.endScreen.classList.remove("is-core-demolished");
    refs.startScreen.classList.add("is-open");
    refs.factionRail.innerHTML = "";
    refs.liveFeed.innerHTML = "";
    refs.unitGrid.innerHTML = "";
    refs.buildGrid.innerHTML = "";
    refs.buildHint.textContent = "";
    refs.placementHint.classList.remove("is-visible");
    refs.toast.classList.remove("show");
    if (refs.demolishButton) {
      refs.demolishButton.innerHTML = `<i data-lucide="trash-2"></i><span>\u62c6\u9664</span>`;
      refs.demolishButton.classList.remove("is-active", "is-golden-cicada");
      refs.demolishButton.setAttribute("aria-pressed", "false");
      refs.demolishButton.setAttribute("aria-label", "\u81ea\u7531\u62c6\u9664\u5efa\u7b51");
      renderIcons(refs.demolishButton);
    }
    refs.levelValue.textContent = "LV.1";
    refs.levelFill.style.width = "33.33%";
    refs.levelCost.textContent = "\u5347\u7ea7 210";
    refs.populationValue.textContent = "0/15";
    refs.timerValue.textContent = "--:--";
    refs.phaseLabel.textContent = "\u5907\u6218\u4e2d";
    crisisLevel = 0;
    battlePressure = 0;
    pressureAtmosphereClock = 0;
    if (refs.crisisOverlay) {
      refs.crisisOverlay.style.setProperty("--crisis", "0");
      refs.crisisOverlay.classList.remove("is-critical");
    }
    publishDesktopSession();
    draw(0);
  }

  function pauseGame() {
    if (gameState !== "playing") return;
    gameState = "paused";
    clearPointerInput();
    refs.pauseScreen.classList.add("is-open");
    refs.pauseButton.innerHTML = `<i data-lucide="play"></i>`;
    renderIcons(refs.pauseButton);
    publishDesktopSession();
  }

  function resumeGame() {
    if (gameState !== "paused") return;
    gameState = "playing";
    refs.pauseScreen.classList.remove("is-open");
    refs.pauseButton.innerHTML = `<i data-lucide="pause"></i>`;
    renderIcons(refs.pauseButton);
    lastFrame = performance.now();
    publishDesktopSession();
  }

  function spawnUnit(factionId, unitDef, atX, atY, silent = false) {
    const spawnX = atX ?? factionById[factionId].spawn.x * WORLD_WIDTH;
    const spawnY = atY ?? factionById[factionId].spawn.y * WORLD_HEIGHT;
    const angle = random(0, TAU);
    const radius = random(12, 35);
    const maxHp = unitDef.hp * (factionId === playerFactionId ? 1 : 1.04);
    const aiSpeed = factionId === playerFactionId ? 1 : Math.min(1.08, 0.96 + aiLevel(factionId) * 0.035);
    const unit = {
      kind: "unit",
      id: uid++, faction: factionId, ...unitDef,
      x: clamp(spawnX + Math.cos(angle) * radius, 15, WORLD_WIDTH - 15),
      y: clamp(spawnY + Math.sin(angle) * radius, 15, WORLD_HEIGHT - 15),
      speed: unitDef.speed * aiSpeed,
      maxHp, hp: maxHp, attackClock: random(0, 0.8), phase: random(0, TAU),
      facing: factionId === "gang" ? 1 : -1, hit: 0, target: null, dead: false,
      shield: 0, reflect: 0, slow: 0, stun: 0, vx: 0, vy: 0, bob: random(0, TAU),
      population: unitDef.population ?? populationCosts[unitDef.id] ?? 1
    };
    units.push(unit);
    for (let i = 0; i < 5; i += 1) {
      particles.push({ x: unit.x, y: unit.y, vx: random(-22, 22), vy: random(-30, 2), life: 0.4, maxLife: 0.4, size: random(1, 3), color: COLORS[factionId].main });
    }
    if (!silent) tone(factionId === "fur" ? 390 : 260, 0.035, "triangle", 0.008, 35);
    return unit;
  }

  function aiLevel(factionId) {
    const core = cores.find((entry) => entry.faction === factionId);
    return Math.min(LEVEL_RULES.length, 1 + Math.floor((core?.maxHp - 1600) / 240));
  }

  function insideBuildZone(factionId, x, y, radius = 0) {
    const zone = BUILD_ZONES[factionId];
    if (!zone) return false;
    if (cores.some((core) => core.active && core.faction === factionId) || buildings.some((building) => building.active && building.faction === factionId)) {
      return insideTerritory(factionId, x, y, radius);
    }
    const centerX = zone.x * WORLD_WIDTH;
    const centerY = zone.y * WORLD_HEIGHT;
    const rx = Math.max(radius, zone.rx * WORLD_WIDTH - radius);
    const ry = Math.max(radius, zone.ry * WORLD_HEIGHT - radius);
    return ((x - centerX) / rx) ** 2 + ((y - centerY) / ry) ** 2 <= 1;
  }

  function aiExpansionSpot(factionId) {
    const core = cores.find((entry) => entry.faction === factionId);
    if (!core) return null;
    const bannerRadius = BUILDING_TYPES.banner.radius;
    const anchors = territoryCircles(factionId);
    for (let ring = 0; ring < 4; ring += 1) {
      for (let step = 0; step < 24; step += 1) {
        const anchor = anchors[(step + ring) % anchors.length];
        const angle = (step / 24) * TAU + factionIndex[factionId] * 0.37;
        const reach = (anchor.role === "core" ? Math.max(anchor.rx, anchor.ry) : anchor.rx)
          + bannerRadius + 34 + ring * 46;
        const point = {
          x: clamp(anchor.x + Math.cos(angle) * reach, 30, WORLD_WIDTH - 30),
          y: clamp(anchor.y + Math.sin(angle) * reach, 30, WORLD_HEIGHT - 30)
        };
        if (canAiPlaceBuilding(factionId, "banner", point.x, point.y)) return point;
      }
    }
    return null;
  }

  function aiBannerSpot(factionId, index = 0) {
    const core = cores.find((entry) => entry.faction === factionId && entry.active);
    if (!core) return null;
    const anchors = [
      { x: core.x, y: core.y, role: "core" },
      ...buildings
        .filter((building) => building.active && building.faction === factionId && building.type === "banner")
        .map((building) => ({ x: building.x, y: building.y, role: "banner" }))
    ];
    for (let ring = 0; ring < 5; ring += 1) {
      for (let step = 0; step < 32; step += 1) {
        const anchor = anchors[(step + ring) % anchors.length];
        const angle = (step / 32) * TAU + factionIndex[factionId] * 0.61 + index * 0.23;
        const reach = (anchor.role === "core" ? 62 : 58) + ring * 52 + Math.floor(index / 8) * 36;
        const point = {
          x: clamp(anchor.x + Math.cos(angle) * reach, 36, WORLD_WIDTH - 36),
          y: clamp(anchor.y + Math.sin(angle) * reach, 36, WORLD_HEIGHT - 36)
        };
        if (canAiPlaceBuilding(factionId, "banner", point.x, point.y)) return point;
      }
    }
    return aiExpansionSpot(factionId);
  }

  function aiIncomeFor(factionId) {
    const difficulty = difficultyById[activeDifficultyId];
    const factionRate = factionId === "gang" ? 9.1 : factionId === "fur" ? 7.9 : 8.5;
    return factionRate * difficulty.aiIncome;
  }

  function sectorFor(factionId, type) {
    const sector = {
      gang: { x1: 0.04, x2: 0.42, y1: 0.31, y2: 0.83 },
      fur: { x1: 0.56, x2: 0.96, y1: 0.49, y2: 0.94 },
      thanos: { x1: 0.28, x2: 0.76, y1: 0.03, y2: 0.36 }
    }[factionId];
    const offset = type === "house" ? 34 : type === "tower" ? 58 : 78;
    return {
      x1: clamp(sector.x1 * WORLD_WIDTH + offset, 50, WORLD_WIDTH - 50),
      x2: clamp(sector.x2 * WORLD_WIDTH - offset, 50, WORLD_WIDTH - 50),
      y1: clamp(sector.y1 * WORLD_HEIGHT + offset, 50, WORLD_HEIGHT - 50),
      y2: clamp(sector.y2 * WORLD_HEIGHT - offset, 50, WORLD_HEIGHT - 50)
    };
  }

  function aiSlotFor(factionId, type, index) {
    const core = cores.find((entry) => entry.faction === factionId);
    const baseAngle = factionIndex[factionId] * 2.1 - 0.7;
    const angle = (baseAngle + (index % 6) * TAU / 6 + (type === "tower" ? 0.4 : 0)) % TAU;
    const distance = type === "banner" ? 225 + Math.floor(index / 6) * 62
      : type === "mine" ? 118 + Math.floor(index / 6) * 38
        : type === "tower" ? 92 + Math.floor(index / 6) * 32
          : 70 + Math.floor(index / 6) * 34 + (index % 3) * 14;
    return {
      x: clamp(core.x + Math.cos(angle) * distance, 30, WORLD_WIDTH - 30),
      y: clamp(core.y + Math.sin(angle) * distance, 30, WORLD_HEIGHT - 30)
    };
  }

  function aiDefenseAngle(factionId) {
    const home = cores.find((core) => core.faction === factionId);
    if (!home) return factionIndex[factionId] * 2.1 - 0.7;
    const enemies = cores.filter((core) => core.active && core.faction !== factionId);
    const threat = aiStrategies[factionId]?.threat?.faction;
    const focus = enemies.find((core) => core.faction === threat)
      || enemies.sort((a, b) => distance(home, a) - distance(home, b))[0];
    return focus ? Math.atan2(focus.y - home.y, focus.x - home.x) : 0;
  }

  function aiWallPlacement(factionId, index = 0) {
    const core = cores.find((entry) => entry.faction === factionId);
    if (!core?.active) return null;
    const angle = aiDefenseAngle(factionId);
    const ring = 155 + Math.floor(index / 3) * 70;
    const bend = (index % 2 === 0 ? -1 : 1) * 0.3 + (Math.random() - 0.5) * 0.16;
    const center = {
      x: clamp(core.x + Math.cos(angle) * ring, 55, WORLD_WIDTH - 55),
      y: clamp(core.y + Math.sin(angle) * ring, 55, WORLD_HEIGHT - 55)
    };
    const span = WALL_AI_LENGTH;
    const start = {
      x: clamp(center.x + Math.cos(angle + Math.PI / 2) * span / 2, 45, WORLD_WIDTH - 45),
      y: clamp(center.y + Math.sin(angle + Math.PI / 2) * span / 2, 45, WORLD_HEIGHT - 45)
    };
    const end = {
      x: clamp(center.x - Math.cos(angle + Math.PI / 2) * span * 0.42, 45, WORLD_WIDTH - 45),
      y: clamp(center.y - Math.sin(angle + Math.PI / 2) * span * 0.42, 45, WORLD_HEIGHT - 45)
    };
    const elbow = {
      x: clamp(center.x + Math.cos(angle) * Math.sin(bend) * 50, 45, WORLD_WIDTH - 45),
      y: clamp(center.y + Math.sin(angle) * Math.sin(bend) * 50, 45, WORLD_HEIGHT - 45)
    };
    return { points: [start, elbow, end], angle, center };
  }

  function canAiPlaceBuilding(factionId, type, x, y) {
    const def = BUILDING_TYPES[type];
    const territoryOk = insideTerritory(factionId, x, y, type === "banner" ? 0 : def.radius);
    if (!territoryOk) return false;
    return !cores.some((core) => core.active && distance(core, { x, y }) < core.radius + def.radius + 18)
      && !resourceNodes.some((node) => distance(node, { x, y }) < 35 + def.radius + 10)
      && !buildings.some((building) => building.active && distance(building, { x, y }) < building.radius + def.radius + 10)
      && (type === "house" || aiPopulation(factionId) + def.population <= aiPopulationCap(factionId));
  }

  function canAiPlaceWall(factionId, points) {
    if (!Array.isArray(points) || points.length < 2) return false;
    if (!points.every((point) => point.x >= 45 && point.y >= 45 && point.x <= WORLD_WIDTH - 45 && point.y <= WORLD_HEIGHT - 45
      && insideTerritory(factionId, point.x, point.y, WALL_HALF_WIDTH))) return false;
    const shape = { points };
    return !cores.some((core) => core.active && distanceToWall(core, shape) < core.radius + WALL_HALF_WIDTH + 15)
      && !resourceNodes.some((node) => distanceToWall(node, shape) < (node.radius || 32) + WALL_HALF_WIDTH + 8)
      && !buildings.some((building) => building.active && (building.type === "wall"
        ? wallShapesOverlap(shape, building, 24)
        : distanceToWall(building, shape) < building.radius + WALL_HALF_WIDTH + 7));
  }

  function aiPopulation(factionId) {
    const unitsCost = units.filter((unit) => !unit.dead && unit.faction === factionId)
      .reduce((sum, unit) => sum + (unit.buildingUnit ? 0 : unit.population ?? populationCosts[unit.id] ?? 1), 0);
    const buildingCost = buildings.filter((building) => building.active && building.faction === factionId)
      .reduce((sum, building) => sum + (BUILDING_TYPES[building.type]?.population || 0), 0);
    return unitsCost + buildingCost;
  }

  function aiPopulationCap(factionId) {
    const factionLevel = aiLevel(factionId);
    const houses = buildings.filter((building) => building.active && building.faction === factionId && building.type === "house").length;
    return 10 + factionLevel * 5 + houses * 10;
  }

  function aiPlaceBuilding(factionId, type) {
    const def = BUILDING_TYPES[type];
    const wallLength = type === "wall" ? WALL_AI_LENGTH : 0;
    const wallCost = type === "wall" ? wallCostForLength(wallLength) : def.cost;
    if (factionEconomy[factionId] < wallCost) return false;
    const ruined = buildings.find((building) => !building.active && building.faction === factionId && building.type === type
      && canAiPlaceBuilding(factionId, type, building.x, building.y));
    if (ruined) {
      ruined.hp = type === "wall" && ruined.wallLength ? wallHpForLength(ruined.wallLength) : def.hp;
      ruined.maxHp = ruined.hp;
      if (type === "wall") {
        ruined.wallSegments = createWallSegmentStates(wallPoints(ruined), ruined.maxHp);
        ruined.wallSegmentCount = ruined.wallSegments.length;
      }
      ruined.active = true;
      ruined.reserve = type === "mine" ? 900 : 0;
      ruined.garrisonRespawn = [];
      replenishBuildingGarrison(ruined, true);
      if (type === "banner") invalidateTerritoryControl();
      factionEconomy[factionId] = Math.max(0, factionEconomy[factionId] - wallCost);
      spawnImpact(ruined.x, ruined.y, 12, COLORS[factionId].main, 0.6);
      addFeed(`${factionById[factionId].name} \u91cd\u5efa\u4e86 <b>${def.name}</b>`);
      return true;
    }
    const count = buildings.filter((building) => building.active && building.faction === factionId && building.type === type).length;
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const wallPlan = type === "wall" ? aiWallPlacement(factionId, count + attempt) : null;
      const point = type === "banner" && attempt >= 4
        ? aiBannerSpot(factionId, count + attempt)
        : wallPlan?.center || aiSlotFor(factionId, type, count + attempt);
      if (!point) continue;
      if (type === "wall" ? !canAiPlaceWall(factionId, wallPlan.points) : !canAiPlaceBuilding(factionId, type, point.x, point.y)) continue;
      const building = type === "wall"
        ? { ...createWallBuilding(factionId, wallSegmentFromPoints(wallPlan.points), wallCost, wallHpForLength(wallPolylineLength(wallPlan.points))), id: `building-${uid++}`, aiBuilt: true }
        : {
          kind: "building", type, faction: factionId,
          id: `building-${uid++}`,
          x: point.x, y: point.y, radius: def.radius, hp: def.hp, maxHp: def.hp,
          active: true, hit: 0, attackClock: random(0, 0.5), bob: random(0, TAU), aiBuilt: true,
          reserve: type === "mine" ? 900 : 0
        };
      buildings.push(building);
      if (type === "banner") invalidateTerritoryControl();
      replenishBuildingGarrison(building, true);
      factionEconomy[factionId] = Math.max(0, factionEconomy[factionId] - wallCost);
      spawnImpact(point.x, point.y, 9, COLORS[factionId].main, 0.55);
      if (Math.random() < 0.35) addFeed(`${factionById[factionId].name} \u5efa\u9020 <b>${def.name}</b>`);
      return true;
    }
    return false;
  }

  function aiBuildEconomy(dt) {
    const difficulty = difficultyById[activeDifficultyId];
    for (const faction of factions) {
      if (faction.id === playerFactionId) continue;
      const homeCore = cores.find((core) => core.faction === faction.id);
      const strategy = aiStrategies[faction.id];
      if (!homeCore?.active || !strategy) continue;
      strategy.buildClock -= dt;
      strategy.levelClock -= dt;
      const factionHouses = buildings.filter((building) => building.active && building.faction === faction.id && building.type === "house").length;
      const factionTowers = buildings.filter((building) => building.active && building.faction === faction.id && building.type === "tower").length;
      const factionWalls = buildings.filter((building) => building.active && building.faction === faction.id && building.type === "wall").length;
      const factionBanners = buildings.filter((building) => building.active && building.faction === faction.id && building.type === "banner").length;
      const factionMines = buildings.filter((building) => building.active && building.faction === faction.id && building.type === "mine").length;
      const defense = aiFrontSummary(faction.id);
      const defending = aiShouldDefend(faction.id);
      const currentLevel = aiLevel(faction.id);
      if (strategy.levelClock <= 0 && currentLevel < LEVEL_RULES.length) {
        const cost = LEVEL_RULES[currentLevel - 1].nextCost;
        if (factionEconomy[faction.id] >= cost) {
          factionEconomy[faction.id] -= cost;
          homeCore.maxHp += 240;
          homeCore.hp = Math.min(homeCore.maxHp, homeCore.hp + 240);
          spawnImpact(homeCore.x, homeCore.y, 12, COLORS[faction.id].main, 0.7);
          strategy.levelClock = random(14, 22) / difficulty.buildRate;
        } else {
          strategy.levelClock = 2;
        }
      }
      if (strategy.buildClock > 0) {
        continue;
      }
      let buildType = null;
      if (aiPopulation(faction.id) + 3 > aiPopulationCap(faction.id) && factionEconomy[faction.id] >= BUILDING_TYPES.house.cost + 35) {
        buildType = "house";
      } else if (currentLevel >= 3 && factionMines < 1 && factionEconomy[faction.id] >= BUILDING_TYPES.mine.cost + 20) {
        buildType = "mine";
      } else if (currentLevel >= 2 && defending && factionEconomy[faction.id] >= BUILDING_TYPES.tower.cost + 35 && defense.soldiers < 7) {
        buildType = "tower";
      } else if (currentLevel >= 2 && factionTowers < (difficulty.aggression > 1 ? 2 : 1) && factionEconomy[faction.id] >= BUILDING_TYPES.tower.cost + 35) {
        buildType = "tower";
      } else if (currentLevel >= 2 && factionWalls < (difficulty.aggression > 1 ? 4 : 2) && factionEconomy[faction.id] >= wallCostForLength(WALL_AI_LENGTH) + 20) {
        buildType = "wall";
      } else if (currentLevel >= 3 && factionBanners < (difficulty.id === "deadlock" ? 6 : difficulty.aggression > 1 ? 4 : 2)
        && factionEconomy[faction.id] >= BUILDING_TYPES.banner.cost + 20) {
        buildType = "banner";
      }
      if (buildType && aiPlaceBuilding(faction.id, buildType)) {
        if (buildType === "mine") {
          units.filter((unit) => !unit.dead && unit.faction === faction.id && unit.isMiner)
            .forEach((miner) => { miner.miningNode = findMiningNode(miner); });
        }
        strategy.buildClock = random(5, 10) / difficulty.buildRate;
      } else {
        strategy.buildClock = 2.4;
      }
    }
  }

  function aiDeploy(dt) {
    const difficulty = difficultyById[activeDifficultyId];
    for (const faction of factions) {
      if (faction.id === playerFactionId) continue;
      const homeCore = cores.find((core) => core.faction === faction.id);
      if (!homeCore?.active) continue;
      let budget = factionEconomy[faction.id] + dt * aiIncomeFor(faction.id);
      factionEconomy[faction.id] = budget;
      const strategy = aiStrategies[faction.id];
      const alive = units.filter((unit) => unit.faction === faction.id && !unit.isMiner).length;
      const armyCap = Math.min(16, 6 + aiLevel(faction.id) * 4);
      if (!strategy) continue;
      if (alive >= armyCap) {
        strategy.deployClock = Math.max(strategy.deployClock, 0.35);
        continue;
      }
      strategy.deployClock -= dt * difficulty.deployRate;
      if (strategy.deployClock > 0) continue;
      const available = faction.units.filter((_, index) => index <= Math.min(2, aiLevel(faction.id)));
      const preference = (elapsed / 19 + factionIndex[faction.id] * 0.7) % available.length;
      const choice = available[Math.floor(preference)] || available[0];
      const economyReserve = aiLevel(faction.id) >= 3 ? BUILDING_TYPES.mine.cost + 35 : BUILDING_TYPES.house.cost + 35;
      const armyReserve = strategy.buildClock <= 0
        ? economyReserve
        : choice.cost;
      if (budget >= armyReserve) {
        factionEconomy[faction.id] -= choice.cost;
        const tacticalOffset = strategy.lane === "flank" ? 70 : 0;
        const unit = spawnUnit(faction.id, choice,
          faction.spawn.x * WORLD_WIDTH + random(-tacticalOffset, tacticalOffset),
          faction.spawn.y * WORLD_HEIGHT + random(-45, 45));
        unit.aiIntent = strategy.threat?.faction || strategy.focus?.faction || nearestCore(unit)?.faction;
        unit.aiSquad = null;
        unit.aiSquadTarget = unit.aiIntent;
        unit.aiTacticalRange = difficulty.engageRange;
        unit.assignedTarget = null;
        strategy.deployClock = random(0.85, 2.35) / difficulty.deployRate;
        if (Math.random() < 0.16) addFeed(`${faction.name} \u6d3e\u51fa\u4e86 <b>${choice.name}</b>`);
      } else {
        strategy.deployClock = 0.5;
      }
    }
  }

  function aiSquadMembers(factionId, squadId) {
    return units.filter((unit) => !unit.dead && !unit.isMiner && unit.faction === factionId && unit.aiSquad === squadId);
  }

  function createAiSquad(factionId, target) {
    const strategy = aiStrategies[factionId];
    if (!strategy) return null;
    const squad = {
      id: `${factionId}-${++strategy.squadSerial}`,
      target: target?.faction || null,
      phase: "gather",
      gatherX: factionById[factionId].spawn.x * WORLD_WIDTH,
      gatherY: factionById[factionId].spawn.y * WORLD_HEIGHT,
      targetId: null,
      targetKind: null,
      age: 0,
      lastOrder: 0,
      waveIndex: strategy.squads.length
    };
    const enemyCores = cores.filter((core) => core.active && core.faction !== factionId);
    if (enemyCores.length && squad.waveIndex % 3 === 2) {
      const alternate = enemyCores.find((core) => core.faction !== target?.faction);
      if (alternate) squad.target = alternate.faction;
    }
    strategy.squads.push(squad);
    return squad;
  }

  function aiSquadHasTowerObstacle(squad, factionId, targetUnit = null) {
    const aim = targetUnit || (squad.target ? cores.find((core) => core.active && core.faction === squad.target) : null);
    if (!aim) return null;
    const towers = buildings.filter((building) => building.active && building.type === "tower" && building.faction !== factionId
      && distance(building, aim) < 430)
      .sort((a, b) => distance(a, aim) - distance(b, aim));
    return towers[0] || null;
  }

  function aiBreachTarget(squad, factionId, center) {
    const targetFaction = squad.target;
    const walls = buildings.filter((building) => building.active && building.type === "wall" && building.faction !== factionId
      && (!targetFaction || building.faction === targetFaction)
      && distance(center, building) < 760);
    if (!walls.length) return null;
    const focus = targetFaction ? cores.find((core) => core.active && core.faction === targetFaction) : null;
    const candidates = [];
    walls.forEach((wall) => {
      wall.wallSegments?.forEach((segment) => {
        if (segment.active === false) return;
        const midpoint = { x: (segment.x1 + segment.x2) / 2, y: (segment.y1 + segment.y2) / 2 };
        const healthRatio = segment.maxHp ? segment.hp / segment.maxHp : 1;
        const lineDistance = focus ? distanceToWall({ x: center.x, y: center.y, points: [center, focus] }, midpoint) : 0;
        const score = distance(center, midpoint) * 0.55 + healthRatio * 170 + lineDistance * 1.8;
        candidates.push({ wall, segment, midpoint, ratio: healthRatio, score });
      });
    });
    if (!candidates.length) return null;
    const best = candidates.sort((a, b) => a.score - b.score)[0];
    return best.wall;
  }

  function aiShouldDefend(factionId) {
    const strategy = aiStrategies[factionId];
    const home = cores.find((core) => core.active && core.faction === factionId);
    if (!strategy || !home) return false;
    const threatNear = strategy.threat && strategy.threat.age < 7
      && Math.hypot(strategy.threat.x - home.x, strategy.threat.y - home.y) < 900;
    const nearbyEnemies = units.filter((unit) => !unit.dead && !unit.isMiner && unit.faction !== factionId
      && distance(unit, home) < 720).length;
    return Boolean(threatNear || nearbyEnemies >= 3);
  }

  function aiFrontSummary(factionId) {
    const home = cores.find((core) => core.active && core.faction === factionId);
    if (!home) return { walls: 0, health: 0, soldiers: 0, defenders: 0 };
    const nearby = (entry) => distance(entry, home) < 780;
    const walls = buildings.filter((entry) => entry.active && entry.faction === factionId && entry.type === "wall" && nearby(entry));
    const wallHealth = walls.reduce((sum, wall) => sum + clamp(wall.hp / Math.max(1, wall.maxHp), 0, 1), 0);
    const soldiers = units.filter((entry) => !entry.dead && !entry.isMiner && entry.faction === factionId && nearby(entry));
    return { walls: walls.length, health: wallHealth, soldiers: soldiers.length, defenders: soldiers.filter((entry) => entry.threatPoint).length };
  }

  function aiSquadNextTarget(squad, factionId) {
    const members = aiSquadMembers(factionId, squad.id);
    if (!members.length) return null;
    const center = members.reduce((sum, unit) => ({ x: sum.x + unit.x / members.length, y: sum.y + unit.y / members.length }), { x: 0, y: 0 });
    const combatUnits = units.filter((unit) => !unit.dead && !unit.isMiner && unit.faction !== factionId);
    const closeCombat = combatUnits
      .map((unit) => ({ unit, value: distance(center, unit) - (unit.faction === squad.target ? 18 : 0) }))
      .filter((entry) => entry.value < 190)
      .sort((a, b) => a.value - b.value)[0]?.unit;
    if (closeCombat) return closeCombat;
    const enemyBuilding = buildings.filter((building) => building.active && building.faction !== factionId && distance(center, building) < 245)
      .sort((a, b) => {
        const priority = (building) => building.type === "banner" ? -68 : building.type === "tower" ? -45 : building.type === "mine" ? -20 : 0;
        return distance(center, a) + priority(a) - distance(center, b) - priority(b);
      })[0];
    if (enemyBuilding) return enemyBuilding;
    const breach = aiBreachTarget(squad, factionId, center);
    if (breach) return breach;
    const towerObstacle = aiSquadHasTowerObstacle(squad, factionId);
    if (towerObstacle && distance(center, towerObstacle) < 440) return towerObstacle;
    const focusCore = cores.find((core) => core.active && core.faction === squad.target);
    return focusCore || nearestCore({ faction: factionId, x: center.x, y: center.y }, squad.target);
  }

  function aiSquadGatherPoint(squad, factionId, members) {
    if (!members.length) return null;
    const home = factionById[factionId].spawn;
    const baseX = home.x * WORLD_WIDTH;
    const baseY = home.y * WORLD_HEIGHT;
    const targetCore = cores.find((core) => core.active && core.faction === squad.target);
    const angle = targetCore ? Math.atan2(targetCore.y - baseY, targetCore.x - baseX) : 0;
    const flank = squad.waveIndex % 2 === 0 ? -1 : 1;
    const side = 48 * flank;
    const count = members.length;
    const center = members.reduce((sum, unit) => ({ x: sum.x + unit.x / count, y: sum.y + unit.y / count }), { x: 0, y: 0 });
    return {
      x: clamp(baseX + Math.cos(angle) * 130 - Math.sin(angle) * side, 35, WORLD_WIDTH - 35),
      y: clamp(baseY + Math.sin(angle) * 130 + Math.cos(angle) * side, 35, WORLD_HEIGHT - 35),
      center
    };
  }

  function issueAiSquadOrders() {
    const difficulty = difficultyById[activeDifficultyId];
    const minSquadSize = difficulty.id === "deadlock" ? 5 : 4;
    const maxSquadSize = difficulty.id === "deadlock" ? 10 : 8;
    const gatherTimeout = difficulty.id === "deadlock" ? 2.4 : 3;
    for (const faction of factions) {
      if (faction.id === playerFactionId) continue;
      const strategy = aiStrategies[faction.id];
      const home = cores.find((core) => core.active && core.faction === faction.id);
      if (!strategy || !home) continue;
      const unassigned = units.filter((unit) => !unit.dead && !unit.isMiner && unit.faction === faction.id && !unit.aiSquad);
      const targetFaction = strategy.threat?.faction || strategy.focus?.faction || nearestCore({ faction: faction.id, x: home.x, y: home.y })?.faction;
      if (unassigned.length) {
        const squad = strategy.squads.find((entry) => entry.phase === "gather" && aiSquadMembers(faction.id, entry.id).length < maxSquadSize)
          || createAiSquad(faction.id, { faction: targetFaction });
        if (squad) unassigned.forEach((unit) => {
          unit.aiSquad = squad.id;
          unit.aiSquadTarget = targetFaction;
          unit.assignedTarget = null;
          unit.target = null;
        });
      }
      strategy.squads = strategy.squads.filter((squad) => aiSquadMembers(faction.id, squad.id).length > 0);
      for (const squad of strategy.squads) {
        const members = aiSquadMembers(faction.id, squad.id);
        squad.age += 1 / 60;
        const gather = aiSquadGatherPoint(squad, faction.id, members);
        const avgDistance = members.reduce((sum, unit) => sum + (gather ? distance(unit, gather) : 999), 0) / Math.max(1, members.length);
        if (strategy.threat && strategy.threat.age < 7) squad.target = strategy.threat.faction;
        const target = aiSquadNextTarget(squad, faction.id);
        const targetInfo = target ? { kind: target.kind, id: target.id || null, x: target.x, y: target.y, faction: target.faction || null } : null;
        const shouldAttack = squad.phase === "attack" || (members.length >= minSquadSize && (avgDistance < 95 || squad.age > gatherTimeout));
        if (!shouldAttack) {
          squad.phase = "gather";
          squad.targetId = null;
          squad.targetKind = null;
          for (const unit of members) {
            unit.assignedTarget = gather ? { target: "point", x: gather.x, y: gather.y } : null;
            unit.target = null;
          }
          continue;
        }
        squad.phase = "attack";
        for (const unit of members) {
          if (targetInfo?.kind === "core") unit.assignedTarget = { target: "core", faction: target.faction };
          else if (targetInfo?.kind === "building" && target?.active) unit.assignedTarget = { target: "building", id: target.id || null, x: target.x, y: target.y, faction: target.faction };
          else unit.assignedTarget = { target: "point", x: targetInfo?.x || home.x, y: targetInfo?.y || home.y, faction: targetInfo?.faction || null };
          unit.target = target;
        }
        squad.targetId = targetInfo?.id || null;
        squad.targetKind = targetInfo?.kind || null;
      }
    }
  }

  function deployPlayerUnit(unitId, skipPopulationCheck = false) {
    if (gameState !== "playing" || !playerFactionId) return;
    const homeCore = cores.find((core) => core.faction === playerFactionId);
    if (!homeCore?.active) {
      showToast("\u672c\u9635\u8425\u6838\u5fc3\u5df2\u5931\u5b88\uff0c\u65e0\u6cd5\u51fa\u5175");
      return;
    }
    const faction = factionById[playerFactionId];
    const unit = faction.units.find((entry) => entry.id === unitId);
    if (!unit) return;
    const unlockLevel = faction.units.indexOf(unit) <= 1 ? 1 : faction.units.indexOf(unit) === 2 ? 2 : 3;
    if (level < unlockLevel) {
      showToast(`\u5347\u5230 ${unlockLevel} \u7ea7\u624d\u80fd\u51fa\u5175\u8be5\u5355\u4f4d`);
      return;
    }
    const population = populationCosts[unit.id] || 1;
    if (!skipPopulationCheck && playerPopulation() + population > maxPopulation()) {
      showToast(`\u4eba\u53e3\u4e0a\u9650\u4e0d\u8db3\uff0c\u5efa\u9020\u6c11\u5c45\u53ef\u63d0\u5347\u4e0a\u9650`);
      return;
    }
    if (resource < unit.cost) {
      showToast(`\u519b\u5907\u4e0d\u8db3\uff0c\u8fd8\u9700\u8981 ${Math.ceil(unit.cost - resource)}`);
      tone(135, 0.075, "sawtooth", 0.018, -20);
      return;
    }
    const spawn = playerSpawnPoint();
    resource -= unit.cost;
    playerStats.deployments += 1;
    const spawned = spawnUnit(playerFactionId, unit, spawn.x, spawn.y);
    if (order) spawned.assignedTarget = order;
    updateConsole(true);
  }

  function playerSpawnPoint() {
    const core = cores.find((entry) => entry.faction === playerFactionId);
    const index = units.filter((unit) => unit.faction === playerFactionId).length;
    const angle = index * 2.39996;
    return {
      x: clamp(core.x + Math.cos(angle) * (core.radius + 12), 12, WORLD_WIDTH - 12),
      y: clamp(core.y + Math.sin(angle) * (core.radius + 12), 12, WORLD_HEIGHT - 12)
    };
  }

  function spawnBuildingUnit(building, unitDef, index, total, respawn = false) {
    const angle = Math.PI * 2 * (index / Math.max(1, total)) + building.bob * 0.2;
    const radius = building.type === "mine" ? building.radius + 20 : building.radius + 26;
    const x = clamp(building.x + Math.cos(angle) * radius, 14, WORLD_WIDTH - 14);
    const y = clamp(building.y + Math.sin(angle) * radius, 14, WORLD_HEIGHT - 14);
    const unit = spawnUnit(building.faction, unitDef, x, y, respawn);
    unit.buildingUnit = true;
    unit.homeBuildingId = building.id;
    unit.homeBuildingType = building.type;
    unit.population = 0;
    unit.isMiner = building.type === "mine";
    if (unit.isMiner) {
      unit.carry = 0;
      unit.miningNode = findMiningNode(unit);
    }
    return unit;
  }

  function replenishBuildingGarrison(building, initial = false) {
    const total = BUILDING_GARRISON[building.type] || 0;
    if (!total || !building.active) return;
    if (!building.id) building.id = `building-${uid++}`;
    if (!building.garrisonRespawn) building.garrisonRespawn = [];
    for (let index = 0; index < total; index += 1) {
      const alreadyAlive = units.some((unit) => !unit.dead && unit.homeBuildingId === building.id && unit.guardIndex === index);
      const alreadyWaiting = building.garrisonRespawn.some((entry) => entry.index === index);
      if (alreadyAlive || alreadyWaiting) continue;
      spawnBuildingUnit(building, MINER_UNIT, index, total, !initial);
    }
  }

  function updateBuildingGarrisons(dt) {
    for (const building of buildings) {
      if (!building.active) continue;
      const respawns = building.garrisonRespawn || [];
      for (const entry of respawns) entry.timer -= dt;
      const ready = respawns.filter((entry) => entry.timer <= 0);
      building.garrisonRespawn = respawns.filter((entry) => entry.timer > 0);
      for (const entry of ready) {
        const total = BUILDING_GARRISON[building.type] || 0;
        const sameSlot = units.find((unit) => unit.homeBuildingId === building.id && unit.guardIndex === entry.index);
        if (sameSlot) sameSlot.dead = true;
        spawnBuildingUnit(building, MINER_UNIT, entry.index, total, true);
      }
    }
  }

  function findMiningNode(miner) {
    const ownedMines = buildings
      .filter((building) => building.active && building.faction === miner.faction && building.type === "mine" && building.reserve > 0)
      .map((building) => ({ ...building, kind: "mine", amount: building.reserve, isOwnedMine: true }))
      .sort((a, b) => distance(miner, a) - distance(miner, b));
    if (ownedMines.length) return ownedMines[0];
    const nodes = resourceNodes.filter((node) => node.amount > 0)
      .map((node) => ({ ...node, isOwnedMine: false }));
    return nodes.sort((a, b) => distance(miner, a) - distance(miner, b))[0] || null;
  }

  function updateMiners(dt) {
    for (const miner of units) {
      if (!miner.isMiner || miner.dead) continue;
      const core = cores.find((entry) => entry.faction === miner.faction && entry.active);
      if (!core) continue;
      if (!miner.miningNode || miner.miningNode.amount <= 0 || miner.miningNode.active === false) miner.miningNode = findMiningNode(miner);
      const target = miner.carry >= 10 || !miner.miningNode ? core : miner.miningNode;
      const dx = target.x - miner.x;
      const dy = target.y - miner.y;
      const d = Math.hypot(dx, dy) || 1;
      miner.bob += dt * 5;
      if (d > 22) {
        const speed = factionUnitSpeed(miner);
        const previousX = miner.x;
        const previousY = miner.y;
        miner.x += dx / d * speed * dt;
        miner.y += dy / d * speed * dt;
        resolveWallCollision(miner, previousX, previousY);
        miner.facing = dx >= 0 ? 1 : -1;
      } else if (miner.carry < 10 && miner.miningNode) {
        const amount = Math.min(10 - miner.carry, 3, miner.miningNode.amount);
        const source = miner.miningNode.isOwnedMine
          ? buildings.find((building) => building.active && building.faction === miner.faction && building.type === "mine" && building.x === miner.miningNode.x && building.y === miner.miningNode.y)
          : resourceNodes.find((node) => node.id === miner.miningNode.id);
        if (source) {
          if (miner.miningNode.isOwnedMine) source.reserve = Math.max(0, source.reserve - amount);
          else source.amount = Math.max(0, source.amount - amount);
        }
        miner.miningNode.amount = Math.max(0, miner.miningNode.amount - amount);
        miner.carry += amount;
        miner.attackClock = 0.25;
        if (Math.random() < 0.12) spawnImpact(miner.miningNode.x, miner.miningNode.y, 2, "#e6c975", 0.35);
      } else {
        const harvested = miner.carry;
        miner.carry = 0;
        resource += harvested;
        if (miner.faction !== playerFactionId) factionEconomy[miner.faction] = (factionEconomy[miner.faction] || 0) + harvested;
        spawnImpact(core.x, core.y, 3, COLORS[miner.faction].light, 0.35);
      }
      miner.x = clamp(miner.x, 12, WORLD_WIDTH - 12);
      miner.y = clamp(miner.y, 12, WORLD_HEIGHT - 12);
    }
  }

  function nearestCore(unit, preferredId = null) {
    const available = cores.filter((core) => core.active && core.faction !== unit.faction);
    if (preferredId) {
      const preferred = available.find((core) => core.faction === preferredId);
      if (preferred) return preferred;
    }
    return available.sort((a, b) => distance(unit, a) - distance(unit, b))[0] || null;
  }

  function chooseTarget(unit) {
    if (unit.isMiner) return null;
    if (unit.assignedTarget?.target === "point") {
      let nearestEnemy = null;
      let nearestDistance = Infinity;
      const engageRange = difficultyById[activeDifficultyId].engageRange;
      for (const candidate of units) {
        if (candidate.dead || candidate.faction === unit.faction) continue;
        const value = distance(unit, candidate);
        if (value < nearestDistance) { nearestEnemy = candidate; nearestDistance = value; }
      }
      for (const building of buildings) {
        if (!building.active || building.faction === unit.faction) continue;
        const value = distance(unit, building) + 35;
        if (value < nearestDistance) { nearestEnemy = building; nearestDistance = value; }
      }
      if (nearestEnemy && nearestDistance < engageRange) return nearestEnemy;
      return null;
    }
    if (unit.assignedTarget?.target === "core") {
      const nearbyEnemy = units.filter((candidate) => !candidate.dead && candidate.faction !== unit.faction && distance(unit, candidate) <= (unit.aiTacticalRange || 150))
        .sort((a, b) => distance(unit, a) - distance(unit, b))[0];
      if (nearbyEnemy) return nearbyEnemy;
      const nearbyBuilding = buildings.filter((building) => building.active && building.faction !== unit.faction && distance(unit, building) <= (unit.aiTacticalRange || 150))
        .sort((a, b) => {
          const priority = (building) => building.type === "banner" ? -78 : building.type === "tower" ? -55 : building.type === "mine" ? -15 : 0;
          return distance(unit, a) + priority(a) - distance(unit, b) - priority(b);
        })[0];
      if (nearbyBuilding) return nearbyBuilding;
      const focus = cores.find((core) => core.faction === unit.assignedTarget.faction && core.active);
      if (focus) return focus;
    }
    if (unit.assignedTarget?.target === "building") {
      const nearbyEnemy = units.filter((candidate) => !candidate.dead && candidate.faction !== unit.faction && distance(unit, candidate) <= unit.range + 48)
        .sort((a, b) => distance(unit, a) - distance(unit, b))[0];
      if (nearbyEnemy) return nearbyEnemy;
      const assigned = buildings.find((building) => building.active && building.id === unit.assignedTarget.id);
      if (assigned) return assigned;
      const fallback = buildings.filter((building) => building.active && building.faction !== unit.faction && distance(unit, building) <= 140)
        .sort((a, b) => distance(unit, a) - distance(unit, b))[0];
      if (fallback) return fallback;
    }
    if (unit.threatPoint && unit.threatPoint.faction) {
      const intruder = units.filter((candidate) => !candidate.dead && candidate.faction === unit.threatPoint.faction
        && distance(unit.threatPoint, candidate) < 260)
        .sort((a, b) => distance(unit, a) - distance(unit, b))[0];
      if (intruder) return intruder;
      const alarmTower = buildings.find((building) => building.active && building.faction !== unit.faction && distance(unit, building) < 120);
      if (alarmTower) return alarmTower;
    }
    let best = null;
    let bestScore = Infinity;
    for (const candidate of units) {
      if (candidate.dead || candidate.faction === unit.faction) continue;
      let score = distance(unit, candidate);
      if (candidate.faction === unit.lastTargetFaction) score -= 12;
      if (unit.assignedTarget && candidate.faction === unit.assignedTarget.faction) score -= 38;
      if (score < bestScore) { best = candidate; bestScore = score; }
    }
    for (const building of buildings) {
      if (!building.active || building.faction === unit.faction) continue;
      const priority = building.type === "banner" ? -90 : building.type === "tower" ? -24 : 60;
      const score = distance(unit, building) + priority;
      if (score < bestScore) { best = building; bestScore = score; }
    }
    if (best && bestScore < Math.max(WORLD_WIDTH, WORLD_HEIGHT) * 0.3) return best;
    return nearestCore(unit, unit.assignedTarget?.target === "core" ? unit.assignedTarget.faction : null);
  }

  function targetCenter(target, viewer = null) {
    if (target?.active === false) return null;
    if (target?.type === "wall") {
      const segments = wallSegments(target);
      if (!segments.length) return null;
      const origin = viewer && Number.isFinite(viewer.x) && Number.isFinite(viewer.y)
        ? viewer
        : { x: target.attackX ?? target.x, y: target.attackY ?? target.y };
      const closest = segments
        .map((segment) => closestPointOnSegment(origin, segment))
        .sort((a, b) => Math.hypot(origin.x - a.x, origin.y - a.y) - Math.hypot(origin.x - b.x, origin.y - b.y))[0];
      return { ...closest, radius: target.wallHalfWidth || WALL_HALF_WIDTH };
    }
    return { x: target.x, y: target.y, radius: target.radius || 10 };
  }

  function updateUnits(dt) {
    updateMiners(dt);
    for (const unit of units) {
      if (unit.dead || unit.isMiner) continue;
      if (unit.assignedTarget?.owner && unit.assignedTarget.owner !== unit.faction) {
        unit.assignedTarget = null;
        unit.target = null;
      }
      unit.hit = Math.max(0, unit.hit - dt * 4);
      unit.shield = Math.max(0, unit.shield - dt * 2.5);
      unit.reflect = Math.max(0, unit.reflect - dt);
      unit.slow = Math.max(0, unit.slow - dt);
      unit.stun = Math.max(0, unit.stun - dt);
      unit.bob += dt * 5;
      const rallyPoint = unit.assignedTarget?.target === "point" ? unit.assignedTarget : null;
      if (rallyPoint) {
        if (distance(unit, rallyPoint) <= 34) {
          const nearbyEnemy = units.find((candidate) => !candidate.dead && candidate.faction !== unit.faction && distance(unit, candidate) <= unit.range + 46);
          if (!nearbyEnemy) {
            unit.assignedTarget = null;
            unit.target = null;
            unit.vx *= 0.4;
            unit.vy *= 0.4;
            continue;
          }
        }
        if (!unit.target || unit.target.dead || unit.target.active === false) unit.target = chooseTarget(unit);
        unit.target = unit.target || rallyPoint;
      } else if (!unit.target || unit.target.dead || unit.target.active === false) {
        unit.target = chooseTarget(unit);
      }
      if (!unit.target) continue;
      unit.lastTargetFaction = unit.target.faction;
      let target = targetCenter(unit.target, unit);
      if (!target) { unit.target = null; continue; }
      const blockingWall = blockingWallFor(unit, unit.target);
      if (blockingWall) {
        unit.target = blockingWall;
        target = targetCenter(blockingWall, unit);
      }
      const d = distance(unit, target);
      if (d <= unit.range + (target.radius || 0) * 0.38) {
        unit.attackClock -= dt;
        if (unit.stun <= 0 && unit.attackClock <= 0) {
          unit.attackClock = unit.cooldown;
          attack(unit, unit.target);
        }
      } else if (unit.stun <= 0) {
        const speed = factionUnitSpeed(unit);
        const dx = (target.x - unit.x) / Math.max(d, 0.1);
        const dy = (target.y - unit.y) / Math.max(d, 0.1);
        const previousX = unit.x;
        const previousY = unit.y;
        unit.vx = lerp(unit.vx, dx * speed, dt * 4.6);
        unit.vy = lerp(unit.vy, dy * speed, dt * 4.6);
        unit.x += unit.vx * dt;
        unit.y += unit.vy * dt;
        resolveWallCollision(unit, previousX, previousY);
        unit.facing = dx >= 0 ? 1 : -1;
      }
      unit.x = clamp(unit.x, 12, WORLD_WIDTH - 12);
      unit.y = clamp(unit.y, 12, WORLD_HEIGHT - 12);
    }
    separateUnits();
  }

  function separateUnits() {
    for (let i = 0; i < units.length; i += 1) {
      const a = units[i];
      if (a.dead) continue;
      for (let j = i + 1; j < units.length; j += 1) {
        const b = units[j];
        if (b.dead) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const minDistance = 11 * (a.scale + b.scale);
        if (d < minDistance) {
          const push = (minDistance - d) * 0.2;
          a.x -= dx / d * push;
          a.y -= dy / d * push;
          b.x += dx / d * push;
          b.y += dy / d * push;
        }
      }
    }
    units = units.filter((unit) => !unit.dead);
  }

  function attack(unit, target) {
    const faction = factionById[unit.faction];
    const targetColor = COLORS[target.faction]?.main || "#f7c56e";
    const damage = factionAttackDamage(unit);
    const hitPoint = targetCenter(target, unit);
    if (unit.projectile) {
      shots.push({
        x: unit.x, y: unit.y - 9, target, faction: unit.faction,
        speed: unit.faction === "thanos" ? 270 : 315, damage,
        size: unit.faction === "thanos" ? 5 : 3, color: faction.color,
        trail: [], dead: false, sourceFaction: unit.faction,
        hitPoint: hitPoint ? { x: hitPoint.x, y: hitPoint.y } : null
      });
      tone(unit.faction === "thanos" ? 210 : 285, 0.04, "sine", 0.007, 35);
    } else {
      dealDamage(target, damage, unit, hitPoint);
      spawnImpact(hitPoint?.x ?? target.x, hitPoint?.y ?? target.y, 4, faction.color, 0.32);
      if (lastMeleeImpact <= 0) {
        spawnDustRing(hitPoint?.x ?? target.x, (hitPoint?.y ?? target.y) + 3, 15, rgba(faction?.light || "#e7d6ae", 0.24));
        lastMeleeImpact = 0.065;
      }
      tone(unit.faction === "gang" ? 130 : 180, 0.035, "triangle", 0.01, -18);
    }
  }

  function dealDamage(target, amount, source = null, hitPoint = null) {
    if (!target || target.dead || target.active === false) return;
    if (target.kind === "core") {
      damageCore(target, amount, source);
      return;
    }
    if (target.kind === "building") {
      damageBuilding(target, amount, source, hitPoint);
      return;
    }
    let damage = amount;
    if (target.armor) damage *= 100 / (100 + target.armor * 8);
    if (target.shield) {
      const absorbed = Math.min(target.shield, damage);
      target.shield -= absorbed;
      damage -= absorbed;
    }
    target.hp -= damage;
    target.hit = 1;
    emitWindowHit(target, damage, source);
    if (source?.faction === playerFactionId && target.faction !== playerFactionId) playerStats.damage += damage;
    spawnDamageText(target.x, target.y - 14, damage, target.faction);
    if (target.reflect > 0 && source && distance(target, source) < 70) {
      source.hp -= damage * target.reflect;
      source.hit = 1;
      if (source.hp <= 0 && !source.dead) killUnit(source, target);
    }
    if (target.maxHp && target.hp <= 0) killUnit(target, source);
  }

  function killUnit(unit, killer) {
    if (unit.dead) return;
    unit.dead = true;
    if (unit.buildingUnit && unit.homeBuildingId) {
      const home = buildings.find((building) => building.id === unit.homeBuildingId && building.active);
      if (home) {
        home.garrisonRespawn = home.garrisonRespawn || [];
        if (!home.garrisonRespawn.some((entry) => entry.index === unit.guardIndex)) {
          home.garrisonRespawn.push({ index: unit.guardIndex, timer: GARRISON_RESPAWN });
        }
      }
    }
    spawnImpact(unit.x, unit.y, 11, COLORS[unit.faction].main, 0.6);
    if (killer?.faction === playerFactionId && unit.faction !== playerFactionId) playerStats.kills += 1;
    if (killer?.faction && Math.random() < 0.2) addFeed(`${factionById[killer.faction].name} \u51fb\u5012 ${factionById[unit.faction].name} \u5355\u4f4d`);
    tone(82, 0.09, "triangle", 0.012, -30);
  }

  function removeUnitImmediately(unit) {
    if (!unit || unit.dead) return;
    unit.dead = true;
    unit.homeBuildingId = null;
    unit.buildingUnit = false;
    spawnImpact(unit.x, unit.y, 7, COLORS[unit.faction].main, 0.45);
  }

  function buildingHitAt(point, ownOnly = !goldenCicada) {
    let nearest = null;
    let best = Infinity;
    for (const building of buildings) {
      if (!building.active || (ownOnly && building.faction !== playerFactionId)) continue;
      const wall = building.type === "wall";
      const separation = wall ? distanceToWall(building, point) : distance(building, point);
      const reach = wall ? (building.wallHalfWidth || WALL_HALF_WIDTH) + 20 : building.radius + 18;
      if (separation <= reach && separation < best) {
        nearest = building;
        best = separation;
      }
    }
    if (nearest) return nearest;
    return cores.find((core) => core.active
      && Math.hypot(core.x - point.x, core.y - point.y) <= core.radius + 20) || null;
  }

  function unitHitAt(point) {
    let nearest = null;
    let best = Infinity;
    for (const unit of units) {
      if (unit.dead) continue;
      const separation = (unit.x - point.x) ** 2 + (unit.y - point.y) ** 2;
      if (separation <= (18 * (unit.scale || 1)) ** 2 && separation < best) {
        nearest = unit;
        best = separation;
      }
    }
    return nearest;
  }

  function demolitionTargetAt(point) {
    if (goldenCicada) {
      const unit = unitHitAt(point);
      if (unit) return unit;
    }
    const target = buildingHitAt(point);
    return target?.kind === "core" && target.faction !== playerFactionId && !goldenCicada ? null : target;
  }

  function demolishUnit(unit) {
    if (!goldenCicada || gameState !== "playing" || !unit || unit.dead) return false;
    const factionName = factionById[unit.faction]?.name || "\u672a\u77e5\u9635\u8425";
    const unitName = unit.name || "\u58eb\u5175";
    unit.dead = true;
    unit.homeBuildingId = null;
    unit.target = null;
    unit.assignedTarget = null;
    if (unit.buildingUnit) unit.buildingUnit = false;
    if (unit.faction !== playerFactionId) playerStats.kills += 1;
    spawnImpact(unit.x, unit.y, 20, "#f4d86f", 0.9);
    for (let index = 0; index < 12; index += 1) {
      particles.push({
        x: unit.x + random(-7, 7), y: unit.y + random(-9, 7),
        vx: random(-62, 62), vy: random(-72, -12), life: random(0.35, 0.85), maxLife: 0.85,
        size: random(1, 2.8), color: index % 3 ? "#f4d86f" : COLORS[unit.faction].light
      });
    }
    addFeed(`\u91d1\u87fe\u94f2\u9664\uff1a<b>${factionName} ${unitName}</b>`);
    showToast(`\u91d1\u87fe\u4e00\u51fb\u94f2\u9664 ${factionName} ${unitName}`);
    shake = Math.max(shake, 0.18);
    tone(210, 0.1, "triangle", 0.022, -70);
    updateConsole(true);
    return true;
  }

  function performDemolition(point) {
    const target = demolitionTargetAt(point);
    if (!target) return false;
    return target.kind === "unit" ? demolishUnit(target) : demolishBuilding(target, point);
  }

  function demolishBuilding(building, point = null) {
    if (!building?.active || gameState !== "playing") return false;
    const def = BUILDING_TYPES[building.type];
    if (!def && building.kind === "core") {
      if (building.faction === playerFactionId) {
        removeCoreWithoutReward(building);
        endGame(null, "demolished");
      } else {
        if (!goldenCicada) {
          showToast("\u9700\u8981\u5148\u8fde\u7eed\u5f00\u5173\u62c6\u9664 10 \u6b21\u89e3\u9501\u91d1\u87fe");
          return false;
        }
        damageCore(building, building.hp, { faction: playerFactionId });
        spawnImpact(building.x, building.y, 34, "#f4d86f", 1.15);
        showToast("\u91d1\u87fe\u4e00\u51fb\u94f2\u9664\u654c\u65b9\u6838\u5fc3");
      }
      updateConsole(true);
      return true;
    }
    if (!def) return false;
    if (!goldenCicada && building.faction !== playerFactionId) return false;
    if (building.type === "wall" && !point) {
      showToast("\u8bf7\u70b9\u51fb\u8981\u62c6\u9664\u7684\u5899\u6bb5");
      return false;
    }
    if (building.type === "wall" && Array.isArray(building.wallSegments) && !goldenCicada) {
      const index = wallSegmentIndexAt(building, point, WALL_SEGMENT_LENGTH);
      const segment = building.wallSegments[index];
      if (!segment || segment.active === false) {
        showToast("\u8bf7\u70b9\u51fb\u8981\u62c6\u9664\u7684\u5899\u6bb5");
        return false;
      }
      const segmentLength = Math.hypot(segment.x2 - segment.x1, segment.y2 - segment.y1);
      const totalLength = Math.max(1, building.wallLength || wallPolylineLength(wallPoints(building)));
      const segmentCost = (building.cost || wallCostForLength(totalLength)) * segmentLength / totalLength;
      const refund = Math.max(1, Math.floor(segmentCost * 0.35 * clamp(segment.hp / Math.max(1, segment.maxHp), 0, 1)));
      segment.active = false;
      syncWallHealth(building);
      resource += refund;
      spawnImpact((segment.x1 + segment.x2) / 2, (segment.y1 + segment.y2) / 2, 7, COLORS[playerFactionId].main, 0.5);
      addFeed(`\u5df2\u62c6\u9664\u5899\u6bb5\uff0c\u8fd4\u8fd8 <b>${refund}</b> \u77ff\u7269`);
      showToast(`\u5899\u6bb5\u5df2\u62c6\u9664\uff0c\u8fd4\u8fd8 ${refund} \u77ff\u7269`);
      tone(180, 0.06, "sawtooth", 0.014, -55);
      updateConsole(true);
      return true;
    }
    const refund = building.faction === playerFactionId
      ? Math.max(1, Math.floor(def.cost * 0.35 * clamp(building.hp / Math.max(1, building.maxHp), 0, 1)))
      : 0;
    building.active = false;
    building.garrisonRespawn = [];
    if (building.type === "banner") invalidateTerritoryControl();
    units.filter((unit) => !unit.dead && unit.homeBuildingId === building.id)
      .forEach(removeUnitImmediately);
    if (building.faction === playerFactionId) {
      if (building.type === "house") houseCount = Math.max(0, houseCount - 1);
      if (building.type === "tower") towerCount = Math.max(0, towerCount - 1);
      if (building.type === "mine") mineCount = Math.max(0, mineCount - 1);
      resource += refund;
    }
    const impactColor = goldenCicada ? "#f4d86f" : COLORS[playerFactionId].main;
    spawnImpact(building.x, building.y, goldenCicada ? 26 : 18, impactColor, goldenCicada ? 0.95 : 0.75);
    addFeed(goldenCicada
      ? `\u91d1\u87fe\u94f2\u9664\uff1a<b>${factionById[building.faction].name} ${def.name}</b>`
      : `\u5df2\u62c6\u9664\uff1a<b>${def.name}</b>\uff0c\u8fd4\u8fd8 ${refund} \u77ff\u7269`);
    showToast(goldenCicada
      ? `\u91d1\u87fe\u4e00\u51fb\u94f2\u9664 ${factionById[building.faction].name} ${def.name}`
      : `${def.name}\u5df2\u62c6\u9664\uff0c\u8fd4\u8fd8 ${refund} \u77ff\u7269`);
    tone(180, 0.08, "sawtooth", 0.018, -55);
    updateConsole(true);
    return true;
  }

  function damageBuilding(building, amount, source = null, hitPoint = null) {
    if (!building.active) return;
    let damagePoint = hitPoint && Number.isFinite(hitPoint.x) && Number.isFinite(hitPoint.y) ? hitPoint : null;
    let destroyedSegment = null;
    if (building.type === "wall" && Array.isArray(building.wallSegments)) {
      const targetPoint = damagePoint || (source && Number.isFinite(source.x) && Number.isFinite(source.y) ? source : building);
      let segmentIndex = wallSegmentIndexAt(building, targetPoint, WALL_SEGMENT_LENGTH);
      if (segmentIndex < 0) segmentIndex = building.wallSegments.findIndex((segment) => segment.active !== false);
      const segment = building.wallSegments[segmentIndex];
      if (!segment || segment.active === false) return;
      damagePoint = closestPointOnSegment(targetPoint, segment);
      segment.hp = Math.max(0, segment.hp - amount);
      if (segment.hp <= 0) {
        segment.active = false;
        destroyedSegment = segment;
      }
      syncWallHealth(building);
    } else {
      building.hp = Math.max(0, building.hp - amount);
    }
    building.hit = 1;
    emitWindowHit(building, amount, source);
    if (building.faction === playerFactionId && source?.faction !== playerFactionId) {
      shake = Math.max(shake, Math.min(0.2, amount / 2200));
    }
    if (building.hp > 0) registerAiThreat(building.faction, source, building);
    if (source?.faction === playerFactionId && building.faction !== playerFactionId) playerStats.damage += amount;
    spawnDamageText(damagePoint?.x ?? building.x, (damagePoint?.y ?? building.y) - 14, amount, building.faction);
    if (building.type === "mine") {
      resource += amount * 0.5;
    }
    if (building.hp <= 0) {
      const conquerorId = source?.faction && source.faction !== building.faction && factionById[source.faction] ? source.faction : null;
      const impactX = destroyedSegment ? (destroyedSegment.x1 + destroyedSegment.x2) / 2 : building.x;
      const impactY = destroyedSegment ? (destroyedSegment.y1 + destroyedSegment.y2) / 2 : building.y;
      if (building.type === "banner" && conquerorId) {
        const previousFaction = building.faction;
        building.faction = conquerorId;
        building.maxHp = Math.max(building.maxHp, BUILDING_TYPES.banner.hp);
        building.hp = Math.round(building.maxHp * 0.65);
        building.hit = 1;
        building.bob = random(0, TAU);
        building.capturePulse = 1;
        invalidateTerritoryControl();
        effects.push({ type: "banner", faction: conquerorId, x: building.x, y: building.y, life: 1.5, maxLife: 1.5, radius: TERRITORY_BANNER_RADIUS });
        for (let index = 0; index < 26; index += 1) {
          particles.push({
            x: building.x + random(-18, 18), y: building.y - 18 + random(-22, 12),
            vx: random(-65, 65), vy: random(-80, -18), life: random(0.45, 1.05), maxLife: 1.05,
            size: random(1, 3.4), color: COLORS[conquerorId].main
          });
        }
        spawnImpact(building.x, building.y, 22, COLORS[conquerorId].main, 0.9);
        addFeed(`<b>${factionById[conquerorId].name}</b> \u593a\u53d6\u4e86 ${factionById[previousFaction].name} \u7684\u65d7\u5e1c\u5854`);
        announce(`${factionById[conquerorId].name} \u593a\u65d7\u6269\u5f20`, 1100);
        shake = Math.max(shake, 0.35);
        tone(330, 0.16, "triangle", 0.028, 90);
        if (building.faction === playerFactionId) updateConsole(true);
        checkVictory();
        return;
      }
      building.active = false;
      building.garrisonRespawn = [];
      if (building.type !== "wall") {
        units.filter((unit) => !unit.dead && unit.homeBuildingId === building.id)
          .forEach(removeUnitImmediately);
        if (building.faction === playerFactionId) {
          if (building.type === "house") houseCount = Math.max(0, houseCount - 1);
          if (building.type === "tower") towerCount = Math.max(0, towerCount - 1);
          if (building.type === "mine") mineCount = Math.max(0, mineCount - 1);
        }
      }
      invalidateTerritoryControl();
      spawnImpact(impactX, impactY, building.type === "wall" ? 8 : 15, COLORS[building.faction].main, 0.7);
      if (building.faction === playerFactionId) updateConsole(true);
      checkVictory();
    }
  }

  function updateShots(dt) {
    for (const shot of shots) {
      if (shot.dead) continue;
      const target = shot.hitPoint || targetCenter(shot.target);
      if (!target) { shot.dead = true; continue; }
      const dx = target.x - shot.x;
      const dy = target.y - shot.y;
      const d = Math.hypot(dx, dy);
      shot.trail.push({ x: shot.x, y: shot.y });
      if (shot.trail.length > 5) shot.trail.shift();
      if (d < Math.max(10, shot.speed * dt + 5)) {
        shot.dead = true;
        if (!shot.visualOnly) dealDamage(shot.target, shot.damage, { faction: shot.faction }, target);
        spawnImpact(target.x, target.y, 6, shot.color, 0.34);
        continue;
      }
      shot.x += dx / d * shot.speed * dt;
      shot.y += dy / d * shot.speed * dt;
    }
    shots = shots.filter((shot) => !shot.dead);
  }

  function damageCore(core, amount, source = null) {
    if (!core.active) return;
    core.hp = Math.max(0, core.hp - amount);
    core.hit = 1;
    emitWindowHit(core, amount, source);
    if (core.faction === playerFactionId) shake = Math.max(shake, Math.min(0.42, 0.15 + amount / 900));
    registerAiThreat(core.faction, source, core);
    updateConsole(true);
    if (core.hp <= 0) {
      core.active = false;
      coreAlive[core.faction] = false;
      invalidateTerritoryControl();
      const faction = factionById[core.faction];
      const conqueror = source?.faction && source.faction !== core.faction ? factionById[source.faction] : null;
      effects.push({ type: "core", faction: core.faction, x: core.x, y: core.y, life: 2.1, maxLife: 2.1, radius: core.radius });
      for (let i = 0; i < 42; i += 1) {
        particles.push({ x: core.x, y: core.y, vx: random(-100, 100), vy: random(-100, 50), life: random(0.5, 1.4), maxLife: 1.4, size: random(1, 4), color: COLORS[core.faction].main });
      }
      addFeed(`<b>${faction.name} \u6838\u5fc3\u5931\u5b88</b>`);
      announce(`${faction.name} \u6838\u5fc3\u6467\u6bc1`, 1200);
      shake = 1;
      tone(70, 0.35, "sawtooth", 0.04, -30);
      updateConsole(true);
      if (core.faction === playerFactionId) endGame(conqueror?.id || null);
      else checkVictory();
      updateConsole(true);
    }
  }

  function removeCoreWithoutReward(core) {
    if (!core?.active) return false;
    core.active = false;
    core.hp = 0;
    coreAlive[core.faction] = false;
    invalidateTerritoryControl();
    effects.push({ type: "core", faction: core.faction, x: core.x, y: core.y, life: 2.1, maxLife: 2.1, radius: core.radius });
    addFeed(`<b>${factionById[core.faction].name} \u6838\u5fc3\u88ab\u62c6\u9664</b>`);
    shake = 0.7;
    return true;
  }

  function updateCores(dt) {
    for (const core of cores) {
      core.pulse += dt * 1.4;
      core.hit = Math.max(0, core.hit - dt * 2.4);
      if (!core.active) continue;
      core.attackClock = Math.max(0, core.attackClock - dt);
      let nearestEnemy = null;
      let nearestDistance = Infinity;
      for (const unit of units) {
        if (unit.dead || unit.faction === core.faction) continue;
        const d = distance(core, unit);
        if (d < nearestDistance) { nearestEnemy = unit; nearestDistance = d; }
      }
      if (nearestEnemy && nearestDistance < 145 && core.attackClock <= 0) {
        core.attackClock = 1.65;
        dealDamage(nearestEnemy, 13);
        shots.push({ x: core.x, y: core.y, target: nearestEnemy, faction: core.faction, speed: 260, damage: 0, visualOnly: true, color: COLORS[core.faction].main, trail: [], dead: false, size: 4 });
      }
    }
  }

  function updateBuildings(dt) {
    updateBuildingGarrisons(dt);
    for (const building of buildings) {
      if (!building.active) continue;
      building.hit = Math.max(0, building.hit - dt * 3);
      building.bob += dt * 1.4;
      building.capturePulse = Math.max(0, (building.capturePulse || 0) - dt * 1.8);
      if (building.type !== "tower") continue;
      building.attackClock = Math.max(0, building.attackClock - dt);
      if (building.attackClock > 0) continue;
      const target = units.filter((unit) => !unit.dead && unit.faction !== building.faction && !unit.isMiner)
        .map((unit) => ({ unit, gap: distance(building, unit) - 11 * (unit.scale || 1) }))
        .filter((entry) => entry.gap <= 230)
        .sort((a, b) => a.gap - b.gap)[0]?.unit;
      if (!target) continue;
      building.attackClock = 1.25;
      shots.push({
        x: building.x, y: building.y - 32, target, faction: building.faction,
        speed: 410, damage: 26, size: 3.2, color: COLORS[building.faction].light,
        trail: [], dead: false, sourceFaction: building.faction
      });
      tone(590, 0.035, "sine", 0.006, -40);
    }
  }

  function checkVictory(allowTerritory = true) {
    if (gameState !== "playing") return;
    const standing = cores.filter((core) => core.active);
    if (standing.length === 1) {
      endGame(standing[0].faction, standing[0].faction === playerFactionId ? "elimination" : "defeat");
      return;
    }
    const control = territoryAnalysis();
    const territoryLeader = allowTerritory && factions.find((faction) => control.shares[faction.id]?.share >= TERRITORY_CONTROL_TARGET);
    if (territoryLeader) {
      endGame(territoryLeader.id, "territory");
      return;
    }
  }

  function endGame(winner, reason = "defeat") {
    if (gameState === "ended") return;
    gameState = "ended";
    clearHover();
    const playerWon = winner === playerFactionId;
    const coreDemolished = reason === "demolished";
    const playerCoreDemolished = coreDemolished && winner !== playerFactionId;
    const territoryVictory = reason === "territory" && Boolean(winner);
    const share = territoryVictory ? territoryControlPercent(winner) : 0;
    const winnerName = winner ? factionById[winner].name : "";
    refs.endScreen.classList.toggle("is-core-demolished", coreDemolished);
    refs.endScreen.classList.add("is-open");
    if (coreDemolished && !desktopBridge) refs.endScreen.requestFullscreen?.()?.catch(() => {});
    refs.endEyebrow.textContent = territoryVictory ? "TERRITORY ASCENDANCY" : playerWon ? "BATTLE COMPLETE" : coreDemolished ? "CORE DISMANTLED" : "CORE LOST";
    refs.endTitle.textContent = territoryVictory
      ? (playerWon ? "\u56fd\u571f\u5f52\u4f60" : `${winnerName} \u7edf\u6cbb\u5927\u9646`)
      : playerWon ? "\u6218\u573a\u5f52\u4f60" : coreDemolished ? "\u6838\u5fc3\u5df2\u62c6\u9664" : winner ? `${winnerName} \u83b7\u80dc` : "\u6838\u5fc3\u5931\u5b88";
    refs.endMessage.textContent = territoryVictory
      ? (playerWon ? `\u4f60\u5df2\u63a7\u5236 ${share}% \u7684\u4e89\u593a\u56fd\u571f\uff0c\u65d7\u5e1c\u5c06\u5927\u9646\u67d3\u6210\u4e86\u81ea\u5df1\u7684\u989c\u8272\u3002`
        : `${winnerName} \u5df2\u63a7\u5236 ${share}% \u7684\u4e89\u593a\u56fd\u571f\uff0c\u8fd9\u573a\u6218\u4e89\u5df2\u7ecf\u7ed3\u675f\u3002`)
      : playerWon
      ? "\u53e6\u5916\u4e24\u5ea7\u6838\u5fc3\u5df2\u88ab\u51fb\u7a7f\uff0c\u4e09\u65b9\u6218\u573a\u53ea\u5269\u4f60\u7684\u65d7\u5e1c\u3002"
      : coreDemolished ? (playerCoreDemolished
        ? "\u4f60\u4e3b\u52a8\u62c6\u9664\u4e86\u81ea\u5df1\u7684\u6838\u5fc3\u3002\u6218\u6597\u5df2\u7ec8\u6b62\uff0c\u8fd9\u7247\u7ea2\u8272\u5c06\u4e00\u76f4\u7559\u5230\u4f60\u8fd4\u56de\u9635\u8425\u3002"
        : "\u91d1\u87fe\u72b6\u6001\u4e0b\u4e00\u51fb\u94f2\u9664\u4e86\u654c\u65b9\u6838\u5fc3\u3002")
        : winner ? `${factionById[winner].name} \u5b88\u4f4f\u4e86\u6838\u5fc3\uff0c\u52a0\u5165\u4e0b\u4e00\u573a\u6218\u6597\u5427\u3002` : "\u4f60\u7684\u6838\u5fc3\u5728\u6df7\u6218\u4e2d\u5012\u4e0b\u4e86\u3002";
    refs.resultEmblem.innerHTML = `<i data-lucide="${playerWon ? "trophy" : "skull"}"></i>`;
    refs.statKills.textContent = playerStats.kills;
    refs.statDeployments.textContent = playerStats.deployments;
    refs.statDamage.textContent = Math.round(playerStats.damage);
    refs.statTime.textContent = formatTime(elapsed);
    refs.playAgainButton.innerHTML = playerWon
      ? `<span>\u518d\u6218\u4e00\u573a</span><i data-lucide="rotate-ccw"></i>`
      : `<span>\u8fd4\u56de\u9635\u8425</span><i data-lucide="rotate-ccw"></i>`;
    crisisLevel = 0;
    battlePressure = 0;
    pressureAtmosphereClock = 0;
    if (refs.crisisOverlay) {
      refs.crisisOverlay.style.setProperty("--crisis", "0");
      refs.crisisOverlay.classList.remove("is-critical");
    }
    renderIcons(refs.resultEmblem);
    renderIcons(refs.playAgainButton);
    updateConsole(true);
    tone(playerWon ? 440 : 120, 0.35, playerWon ? "triangle" : "sawtooth", 0.04, playerWon ? 220 : -45);
  }

  function triggerSkill() {
    if (gameState !== "playing" || !playerFactionId) return;
    const homeCore = cores.find((core) => core.faction === playerFactionId);
    if (!homeCore?.active) {
      showToast("\u672c\u9635\u8425\u6838\u5fc3\u5df2\u5931\u5b88\uff0c\u65e0\u6cd5\u91ca\u653e\u7edd\u6280");
      return;
    }
    if (skillCharge < 100) {
      showToast(`\u7edd\u6280\u5145\u80fd\u4e2d\uff1a${Math.floor(skillCharge)}%`);
      tone(130, 0.08, "triangle", 0.015, -20);
      return;
    }
    const faction = factionById[playerFactionId];
    faction.skill.charge = 0;
    skillCharge = 0;
    refs.skillButton.classList.remove("is-ready");
    refs.skillButton.classList.add("is-disabled");
    if (playerFactionId === "gang") {
      const ownCore = cores.find((core) => core.faction === "gang");
      units.filter((unit) => unit.faction === "gang").forEach((unit) => {
        unit.shield = faction.skill.shield;
        unit.reflect = faction.skill.reflect;
      });
      effects.push({ type: "shield", x: ownCore.x, y: ownCore.y, life: 2.2, maxLife: 2.2, faction: "gang" });
      announce("\u94c1\u5e55\u964d\u4e34", 1500);
      addFeed("\u809b\u95e8\u7d27 \u5168\u519b\u83b7\u5f97 <b>\u94c1\u58c1\u62a4\u76fe</b>");
      tone(170, 0.45, "triangle", 0.04, 140);
    } else if (playerFactionId === "fur") {
      for (let i = 0; i < 8; i += 1) {
        const unit = spawnUnit("fur", { id: "beastling", name: "\u7360\u517d", icon: "paw-print", cost: 0, hp: 42, armor: 0, speed: 68, damage: 8, range: 27, cooldown: 0.64, scale: 0.6, role: "\u517d\u7fa4" }, WORLD_WIDTH * 0.72, WORLD_HEIGHT * 0.70);
        unit.target = nearestCore(unit);
      }
      effects.push({ type: "call", x: WORLD_WIDTH * 0.72, y: WORLD_HEIGHT * 0.70, life: 1.8, maxLife: 1.8, faction: "fur" });
      announce("\u4e07\u517d\u5954\u817e", 1500);
      addFeed("\u626b\u798f\u745e \u53ec\u6765\u4e86 <b>\u4e07\u517d\u5954\u88ad</b>");
      for (let i = 0; i < 16; i += 1) particles.push({ x: WORLD_WIDTH * 0.72, y: WORLD_HEIGHT * 0.70, vx: random(-110, 110), vy: random(-85, 45), life: random(0.4, 1), maxLife: 1, size: random(1, 4), color: COLORS.fur.main });
      tone(340, 0.3, "sawtooth", 0.023, 170);
    } else {
      cores.filter((core) => core.active && core.faction !== playerFactionId).forEach((core) => damageCore(core, 175, { faction: playerFactionId }));
      units.filter((unit) => unit.faction !== playerFactionId).forEach((unit) => {
        unit.slow = 7;
        unit.hp -= 24;
        unit.hit = 1;
        if (unit.hp <= 0 && !unit.dead) killUnit(unit, { faction: playerFactionId });
      });
      effects.push({ type: "void", x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2, life: 2.2, maxLife: 2.2, faction: "thanos" });
      announce("\u865a\u65e0\u4e4b\u63e1", 1500);
      addFeed("\u706d\u9738 \u91ca\u653e\u4e86 <b>\u865a\u65e0\u51b2\u51fb</b>");
      shake = 1;
      tone(80, 0.5, "sawtooth", 0.043, -20);
    }
    updateConsole(true);
  }

  function addFeed(html) {
    if (desktopBridge) {
      const template = document.createElement("template");
      template.innerHTML = html;
      desktopBridge.notify("feed", template.content.textContent);
      return;
    }
    recentFeed.unshift(html);
    recentFeed = recentFeed.slice(0, 3);
    refs.liveFeed.innerHTML = recentFeed.map((entry, index) => `<div class="feed-item" style="opacity:${1 - index * 0.19}">${entry}</div>`).join("");
  }

  function announce(text, duration = 1400) {
    if (desktopBridge) {
      desktopBridge.notify("announce", text);
      return;
    }
    refs.battleCallout.textContent = text;
    refs.battleCallout.classList.remove("show");
    void refs.battleCallout.offsetWidth;
    refs.battleCallout.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => refs.battleCallout.classList.remove("show"), duration);
  }

  function countdown(text) {
    refs.countdown.textContent = text;
    refs.countdown.classList.remove("show");
    void refs.countdown.offsetWidth;
    refs.countdown.classList.add("show");
    clearTimeout(countdownTimer);
    countdownTimer = setTimeout(() => refs.countdown.classList.remove("show"), 800);
  }

  function showToast(text) {
    if (desktopBridge) {
      desktopBridge.notify("toast", text);
      return;
    }
    refs.toast.textContent = text;
    refs.toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => refs.toast.classList.remove("show"), 2000);
  }

  function updateEconomy(dt) {
    income = 13 + Math.floor(elapsed / 45) * 3;
    resource += income * dt;
    factions.forEach((faction) => {
      if (faction.id === playerFactionId) return;
      const homeCore = cores.find((core) => core.faction === faction.id);
      if (!homeCore?.active) return;
      faction.skill.charge = Math.min(100, faction.skill.charge + dt * 2.6);
      if (faction.skill.charge >= 100) {
        faction.skill.charge = 0;
        if (faction.id === "fur") {
          for (let i = 0; i < 5; i += 1) {
            const summon = spawnUnit("fur", faction.units[0], WORLD_WIDTH * faction.spawn.x, WORLD_HEIGHT * faction.spawn.y, true);
            summon.assignedTarget = aiStrategies.fur?.focus || nearestCore(summon);
          }
          const furMine = buildings.find((building) => building.active && building.faction === "fur" && building.type === "mine");
          if (furMine) {
            for (let i = 0; i < 2; i += 1) {
              const summonedMiner = spawnUnit("fur", MINER_UNIT, furMine.x + random(-24, 24), furMine.y + random(20, 42), true);
              summonedMiner.isMiner = true;
              summonedMiner.carry = 0;
              summonedMiner.miningNode = findMiningNode(summonedMiner);
            }
          }
          addFeed("\u626b\u798f\u745e \u517d\u7fa4 <b>\u518d\u6b21\u51fa\u52a8</b>");
        } else if (faction.id === "thanos") {
          cores.filter((core) => core.active && core.faction !== "thanos").forEach((core) => damageCore(core, 70, { faction: "thanos" }));
          addFeed("\u706d\u9738 \u5bf9\u6838\u5fc3\u53d1\u52a8 <b>\u865a\u7a7a\u8f70\u51fb</b>");
        } else {
          units.filter((unit) => unit.faction === "gang").forEach((unit) => { unit.shield = 30; });
          addFeed("\u809b\u95e8\u7d27 \u6218\u7ebf <b>\u518d\u6b21\u52a0\u56fa</b>");
        }
      }
    });
    skillCharge = Math.min(100, skillCharge + dt * 2.7);
  }

  function updateEffects(dt) {
    effects.forEach((effect) => { effect.life -= dt; });
    effects = effects.filter((effect) => effect.life > 0);
    particles.forEach((particle) => {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 95 * dt;
      particle.vx *= 0.98;
    });
    particles = particles.filter((particle) => particle.life > 0);
    shake = Math.max(0, shake - dt * 1.2);
    lastMeleeImpact = Math.max(0, lastMeleeImpact - dt);
  }

  function updateAmbientMotion(dt) {
    if (gameState !== "playing") return;
    const active = units.filter((unit) => !unit.dead && (Math.abs(unit.vx || 0) > 16 || Math.abs(unit.vy || 0) > 16));
    const cadence = difficultyById[activeDifficultyId]?.engageRange > 450 ? 0.12 : 0.2;
    active.forEach((unit, index) => {
      if (Math.random() > dt / cadence) return;
      const side = index % 2 ? 1 : -1;
      particles.push({
        x: unit.x - Math.sign(unit.vx || 1) * 5 + side * 3,
        y: unit.y + 10 * unit.scale,
        vx: -(unit.vx || 0) * 0.08 + random(-8, 8),
        vy: random(-12, -3), life: random(0.28, 0.55), maxLife: 0.55,
        size: random(1.2, 2.5), color: "rgba(222, 202, 152, .48)"
      });
    });
  }

  function spawnImpact(x, y, count, color, life) {
    for (let i = 0; i < count; i += 1) {
      particles.push({ x, y, vx: random(-55, 55), vy: random(-60, 20), life: random(life * 0.5, life), maxLife: life, size: random(1, 3.7), color });
    }
  }

  function spawnDustRing(x, y, radius, color = "rgba(225, 202, 148, .32)") {
    effects.push({ type: "dustRing", x, y, radius, life: 0.72, maxLife: 0.72, color });
  }

  function spawnDamageText(x, y, amount, factionId) {
    effects.push({ type: "text", text: `-${Math.max(1, Math.round(amount))}`, x: x + random(-6, 6), y, life: 0.65, maxLife: 0.65, color: COLORS[factionId]?.light || "#f1dfaa" });
  }

  function updateOrderMarker() {
    if (!order) return;
    refs.orderValue.textContent = order.target === "point"
      ? `\u6211\u65b9\u96c6\u7ed3 ${Math.round(order.x / 22)} : ${Math.round(order.y / 22)}`
      : `\u6211\u65b9\u7a81\u88ad ${factionById[order.faction].name} \u6838\u5fc3`;
    refs.orderReadout.classList.add("has-order");
  }

  function refreshAiFocus() {
    const difficulty = difficultyById[activeDifficultyId];
    for (const faction of factions) {
      if (faction.id === playerFactionId) continue;
      const strategy = aiStrategies[faction.id];
      if (!strategy) continue;
      strategy.focusClock -= 1 / 60;
      strategy.threatClock = Math.max(0, (strategy.threatClock || 0) - 1 / 60);
      if (strategy.threat) strategy.threat.age += 1 / 60;
      if (strategy.threatClock <= 0 && strategy.threat?.age < 9) {
        const threat = strategy.threat;
        const defenders = units.filter((unit) => !unit.dead && !unit.isMiner && unit.faction === faction.id && distance(unit, threat) < 640);
        defenders.forEach((unit) => {
          unit.threatPoint = { x: threat.x, y: threat.y, faction: threat.faction, severity: threat.severity };
          unit.target = null;
          unit.assignedTarget = { target: "point", x: threat.x, y: threat.y, faction: threat.faction };
        });
        strategy.threatClock = 2;
      }
      if (strategy.focusClock > 0 && strategy.focus) continue;
      const enemies = cores.filter((core) => core.active && core.faction !== faction.id);
      const weakest = enemies
        .sort((a, b) => (b.hp / b.maxHp + (b.faction === playerFactionId ? 0.05 : 0)) -
          (a.hp / a.maxHp + (a.faction === playerFactionId ? 0.05 : 0)))[0] || null;
      strategy.focus = weakest ? { faction: weakest.faction, target: "core" } : null;
      strategy.focusClock = random(7, 12) / difficulty.aggression;
      strategy.lane = Math.random() < 0.36 * difficulty.aggression ? "flank" : "main";
    }
  }

  function registerAiThreat(factionId, source, target) {
    if (!source?.faction || source.faction === factionId || !target) return;
    const strategy = aiStrategies[factionId];
    if (!strategy) return;
    const severity = target.kind === "core" ? 2.2 : target.type === "tower" ? 1.5 : target.type === "mine" ? 1.25 : 1;
    const next = strategy.threat;
    const fresh = !next || next.faction !== source.faction || next.age > 5;
    const targetKind = `${target.kind}:${target.type || ""}`;
    if (fresh || severity >= next.severity || next.kind !== targetKind) {
      strategy.threat = {
        faction: source.faction,
        age: 0,
        severity,
        kind: targetKind,
        x: target.x,
        y: target.y,
        targetId: target.id || null
      };
    } else {
      next.age = Math.min(next.age, 2);
      next.x = target.x;
      next.y = target.y;
    }
    strategy.threatClock = 0;
    const nearby = units.filter((unit) => !unit.dead && !unit.isMiner && unit.faction === factionId && distance(unit, target) < 700);
    nearby.forEach((unit) => {
      unit.threatPoint = { x: target.x, y: target.y, faction: source.faction, severity };
      unit.target = null;
      unit.assignedTarget = { target: "point", x: target.x, y: target.y, faction: source.faction };
    });
  }

  function clearOrder(showMessage = true) {
    order = null;
    refs.orderReadout.classList.remove("has-order");
    refs.orderValue.textContent = "\u81ea\u7531\u8fce\u6218";
    units.filter((unit) => unit.faction === playerFactionId).forEach((unit) => { unit.assignedTarget = null; });
    if (demolishMode) setDemolishMode(false);
    if (showMessage && gameState === "playing") showToast("\u5df2\u6062\u590d\u81ea\u7531\u8fce\u6218");
  }

  function handleStagePointer(event) {
    if (gameState !== "playing" || !playerFactionId) return;
    const rect = canvas.getBoundingClientRect();
    const point = screenToWorld(event.clientX - rect.left, event.clientY - rect.top);
    if (demolishMode) {
      if (!performDemolition(point)) {
        showToast(goldenCicada ? "\u8bf7\u70b9\u51fb\u4efb\u610f\u58eb\u5175\u3001\u5efa\u7b51\u6216\u654c\u65b9\u6838\u5fc3" : "\u8bf7\u70b9\u51fb\u5df2\u65b9\u5efa\u7b51\uff0c\u91d1\u87fe\u624d\u80fd\u94f2\u9664\u654c\u65b9\u76ee\u6807");
      }
      return;
    }
    if (selectedBuild) {
      if (selectedBuild === "wall") placeWall(point, point);
      else placeBuilding(selectedBuild, point.x, point.y);
      return;
    }
    const clickedCore = cores.find((core) => core.active && distance(core, point) <= core.radius + 8);
    if (clickedCore && clickedCore.faction !== playerFactionId) {
      order = { owner: playerFactionId, faction: clickedCore.faction, target: "core" };
      units.filter((unit) => unit.faction === playerFactionId).forEach((unit) => { unit.assignedTarget = { ...order }; unit.target = null; });
      updateOrderMarker();
      showToast(`\u6211\u65b9\u6218\u672f\u76ee\u6807\uff1a${factionById[order.faction].name} \u6838\u5fc3`);
      effects.push({ type: "order", x: clickedCore.x, y: clickedCore.y, life: 1.3, maxLife: 1.3, radius: clickedCore.radius });
    } else {
      order = { owner: playerFactionId, target: "point", x: point.x, y: point.y };
      units.filter((unit) => unit.faction === playerFactionId).forEach((unit) => { unit.assignedTarget = { ...order }; unit.target = null; });
      updateOrderMarker();
      showToast("\u6211\u65b9\u96c6\u7ed3\u76ee\u6807\u5df2\u8bbe\u7f6e");
      effects.push({ type: "order", x: point.x, y: point.y, life: 1.3, maxLife: 1.3, radius: 22 });
    }
    tone(520, 0.055, "sine", 0.012, 100);
  }

  function trackHover(event, x, y) {
    if (event.pointerType === "touch" || x < 0 || y < 0 || x >= width || y >= height) {
      clearHover();
    } else {
      hoverPointer = { x, y };
    }
  }

  function clearHover() {
    hoverPointer = null;
    refs.battleHover.hidden = true;
    canvas.classList.remove("is-targeting");
  }

  function previewPoint() {
    if (hoverPointer && hoverPointer.x < width && hoverPointer.y < height) {
      return screenToWorld(hoverPointer.x, hoverPointer.y);
    }
    if (pointerState.id !== null && !pointerState.moved && !pointerState.panOnly) {
      return { x: pointerState.worldX, y: pointerState.worldY };
    }
    return null;
  }

  function cancelPlacement() {
    if (gameState !== "playing") return false;
    if (demolishMode) setDemolishMode(false);
    else if (selectedBuild) {
      cancelCameraDrag();
      armBuilding(selectedBuild);
    } else return false;
    return true;
  }

  function zoomWithWheel(event) {
    if (gameState !== "playing" || pinchState.active || wallDrag) return;
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const distance = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1);
    trackHover(event, x, y);
    setCameraZoomAt(cameraZoom * Math.exp(-clamp(distance, -400, 400) * 0.002), x, y);
  }

  function beginCameraDrag(event) {
    const isTouch = event.pointerType === "touch";
    const panOnly = event.button === 1 && !isTouch;
    if (gameState !== "playing" || pinchState.active || (event.button !== 0 && !panOnly)) return;
    // An up event can be lost when focus switches between the deck and the battlefield.
    if (!isTouch && activePointers.has(event.pointerId)) cancelCameraDrag(event.pointerId);
    if (activePointers.has(event.pointerId) || (activePointers.size
        && (!isTouch || [...activePointers.values()].some((pointer) => pointer.type !== "touch")))) return;
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const worldPoint = screenToWorld(x, y);
    trackHover(event, x, y);
    activePointers.set(event.pointerId, { x, y, type: event.pointerType || "mouse" });
    try { canvas.setPointerCapture?.(event.pointerId); } catch {}
    if (isTouch && activePointers.size >= 2) {
      beginPinch();
      return;
    }
    pointerState.id = event.pointerId;
    pointerState.x = x;
    pointerState.y = y;
    pointerState.worldX = worldPoint.x;
    pointerState.worldY = worldPoint.y;
    pointerState.moved = false;
    pointerState.panOnly = panOnly;
    if (selectedBuild === "wall" && !panOnly) {
      wallDrag = { pointerId: event.pointerId, startX: pointerState.worldX, startY: pointerState.worldY, endX: pointerState.worldX, endY: pointerState.worldY, points: [{ x: pointerState.worldX, y: pointerState.worldY }] };
      canvas.classList.add("is-wall-drawing");
      return;
    }
    if (!demolishMode || panOnly) {
      canvas.classList.add("is-dragging");
      document.body.classList.add("is-camera-grabbing");
    }
  }

  function pinchMetrics() {
    const points = Array.from(pinchState.pointers.values());
    if (points.length < 2) return null;
    const [first, second] = points;
    return {
      distance: Math.max(1, Math.hypot(second.x - first.x, second.y - first.y)),
      centerX: (first.x + second.x) / 2,
      centerY: (first.y + second.y) / 2
    };
  }

  function beginPinch() {
    pinchState.pointers = new Map([...activePointers].filter(([, pointer]) => pointer.type === "touch").slice(0, 2));
    const metrics = pinchMetrics();
    if (!metrics) return;
    wallDrag = null;
    pointerState.id = null;
    pointerState.moved = true;
    pinchState.active = true;
    pinchState.distance = metrics.distance;
    pinchState.centerX = metrics.centerX;
    pinchState.centerY = metrics.centerY;
    pinchState.zoom = cameraZoom;
    const anchor = screenToWorld(metrics.centerX, metrics.centerY);
    pinchState.worldX = anchor.x;
    pinchState.worldY = anchor.y;
    canvas.classList.remove("is-wall-drawing");
    canvas.classList.add("is-pinching");
    document.body.classList.add("is-camera-grabbing");
  }

  function updatePinch() {
    const metrics = pinchMetrics();
    if (!metrics) return;
    const nextZoom = clamp(pinchState.zoom * metrics.distance / Math.max(1, pinchState.distance), MIN_ZOOM, MAX_ZOOM);
    setCameraZoomAt(nextZoom, metrics.centerX, metrics.centerY, { x: pinchState.worldX, y: pinchState.worldY });
  }

  function finishPinch() {
    if (!pinchState.active) return;
    pinchState.active = false;
    pinchState.pointers.clear();
    activePointers.clear();
    pointerState.id = null;
    pointerState.moved = false;
    canvas.classList.remove("is-pinching", "is-dragging", "is-wall-drawing");
    document.body.classList.remove("is-camera-grabbing");
  }

  function beginTouchCamera(event) {
    if (gameState !== "playing") return;
    event.preventDefault();
    clearHover();
    const rect = canvas.getBoundingClientRect();
    if (event.touches.length >= 2) {
      activePointers.clear();
      for (const touch of Array.from(event.touches).slice(0, 2)) {
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        const worldPoint = screenToWorld(x, y);
        activePointers.set(touch.identifier, { x, y, type: "touch", worldX: worldPoint.x, worldY: worldPoint.y });
      }
      beginPinch();
      return;
    }
    const touch = event.touches[0];
    if (!touch) return;
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    const worldPoint = screenToWorld(x, y);
    activePointers.set(touch.identifier, { x, y, type: "touch", worldX: worldPoint.x, worldY: worldPoint.y });
    pointerState.id = touch.identifier;
    pointerState.x = x;
    pointerState.y = y;
    pointerState.worldX = worldPoint.x;
    pointerState.worldY = worldPoint.y;
    pointerState.moved = false;
    pointerState.panOnly = false;
    if (selectedBuild === "wall") {
      wallDrag = { pointerId: pointerState.id, startX: pointerState.worldX, startY: pointerState.worldY, endX: pointerState.worldX, endY: pointerState.worldY, points: [{ x: pointerState.worldX, y: pointerState.worldY }] };
      canvas.classList.add("is-wall-drawing");
      return;
    }
    canvas.classList.add("is-dragging");
    document.body.classList.add("is-camera-grabbing");
  }

  function moveTouchCamera(event) {
    if (pinchState.active) {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      pinchState.pointers.clear();
      for (const touch of Array.from(event.touches).slice(0, 2)) {
        pinchState.pointers.set(touch.identifier, { x: touch.clientX - rect.left, y: touch.clientY - rect.top });
      }
      updatePinch();
      return;
    }
    if (pointerState.id === null) return;
    const touch = Array.from(event.touches).find((entry) => entry.identifier === pointerState.id);
    if (!touch) return;
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    if (wallDrag?.pointerId === pointerState.id) {
      pointerState.x = x;
      pointerState.y = y;
      const worldPoint = screenToWorld(x, y);
      pointerState.worldX = worldPoint.x;
      pointerState.worldY = worldPoint.y;
      wallDrag.endX = worldPoint.x;
      wallDrag.endY = worldPoint.y;
      appendWallPoint(wallDrag, { x: wallDrag.endX, y: wallDrag.endY });
      pointerState.moved = true;
      return;
    }
    const dx = x - pointerState.x;
    const dy = y - pointerState.y;
    if (!pointerState.moved && Math.hypot(dx, dy) > 3) pointerState.moved = true;
    if (!pointerState.moved) return;
    setCamera(cameraX - dx / cameraZoom, cameraY - dy / cameraZoom);
    pointerState.x = x;
    pointerState.y = y;
  }

  function endTouchCamera(event) {
    if (pinchState.active) {
      event.preventDefault();
      activePointers.clear();
      finishPinch();
      return;
    }
    if (pointerState.id === null) return;
    const ended = Array.from(event.changedTouches).some((touch) => touch.identifier === pointerState.id);
    if (!ended) return;
    event.preventDefault();
    const wasMoved = pointerState.moved;
    const pointerId = pointerState.id;
    activePointers.delete(pointerId);
    canvas.classList.remove("is-dragging");
    document.body.classList.remove("is-camera-grabbing");
    if (wallDrag?.pointerId === pointerId) {
      const touch = Array.from(event.changedTouches || []).find((entry) => entry.identifier === wallDrag.pointerId);
      const drag = wallDrag;
      wallDrag = null;
      pointerState.id = null;
      canvas.classList.remove("is-wall-drawing");
      if (touch) {
        const rect = canvas.getBoundingClientRect();
        const worldPoint = screenToWorld(touch.clientX - rect.left, touch.clientY - rect.top);
        drag.finishing = true;
        appendWallPoint(drag, worldPoint);
        placeWallPoints(drag.points);
      }
      return;
    }
    const releasePoint = screenToWorld(pointerState.x, pointerState.y);
    pointerState.id = null;
    if (!wasMoved && event.changedTouches.length) {
      if (demolishMode) {
        if (!performDemolition(releasePoint)) {
          showToast(goldenCicada ? "\u8bf7\u70b9\u51fb\u4efb\u610f\u58eb\u5175\u3001\u5efa\u7b51\u6216\u654c\u65b9\u6838\u5fc3" : "\u8bf7\u70b9\u51fb\u5df2\u65b9\u5efa\u7b51\uff0c\u91d1\u87fe\u624d\u80fd\u94f2\u9664\u654c\u65b9\u76ee\u6807");
        }
      } else {
        handleStagePointer(event.changedTouches[0]);
      }
    }
  }

  function moveCameraDrag(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const worldPoint = screenToWorld(x, y);
    trackHover(event, x, y);
    const tracked = activePointers.get(event.pointerId);
    if (tracked?.type === "mouse" && event.isTrusted && !(event.buttons & (pointerState.panOnly ? 4 : 1))) {
      cancelCameraDrag(event.pointerId);
      return;
    }
    if (tracked) {
      tracked.x = x;
      tracked.y = y;
    }
    if (pinchState.active) {
      if (pinchState.pointers.has(event.pointerId)) {
        pinchState.pointers.set(event.pointerId, { x, y });
        event.preventDefault();
        updatePinch();
      }
      return;
    }
    if (pointerState.id !== event.pointerId) return;
    pointerState.worldX = worldPoint.x;
    pointerState.worldY = worldPoint.y;
    if (wallDrag?.pointerId === event.pointerId) {
      wallDrag.endX = worldPoint.x;
      wallDrag.endY = worldPoint.y;
      appendWallPoint(wallDrag, { x: wallDrag.endX, y: wallDrag.endY });
      pointerState.moved = true;
      return;
    }
    const dx = x - pointerState.x;
    const dy = y - pointerState.y;
    if (!pointerState.moved && Math.hypot(dx, dy) > 3) pointerState.moved = true;
    if (!pointerState.moved || (demolishMode && !pointerState.panOnly)) return;
    setCamera(cameraX - dx / cameraZoom, cameraY - dy / cameraZoom);
    pointerState.x = x;
    pointerState.y = y;
  }

  function endCameraDrag(event) {
    if (!activePointers.has(event.pointerId)) return;
    activePointers.delete(event.pointerId);
    if (pinchState.active) {
      event.preventDefault();
      releasePointerCapture(event.pointerId);
      finishPinch();
      return;
    }
    if (pointerState.id !== event.pointerId) return;
    const wasMoved = pointerState.moved;
    pointerState.id = null;
    releasePointerCapture(event.pointerId);
    canvas.classList.remove("is-dragging");
    document.body.classList.remove("is-camera-grabbing");
    if (wallDrag?.pointerId === event.pointerId) {
      const rect = canvas.getBoundingClientRect();
      const end = screenToWorld(event.clientX - rect.left, event.clientY - rect.top);
      const drag = wallDrag;
      wallDrag = null;
      canvas.classList.remove("is-wall-drawing");
      drag.finishing = true;
      appendWallPoint(drag, end);
      placeWallPoints(drag.points);
      return;
    }
    if (!wasMoved && !pointerState.panOnly && event.button === 0) handleStagePointer(event);
  }

  function cancelCameraDrag(pointerId = pointerState.id) {
    if (pinchState.active) {
      activePointers.clear();
      finishPinch();
      return;
    }
    if (pointerId !== null) activePointers.delete(pointerId);
    if (pointerId === null) return;
    releasePointerCapture(pointerId);
    if (pointerState.id === pointerId) {
      pointerState.id = null;
      pointerState.moved = false;
      canvas.classList.remove("is-dragging");
      document.body.classList.remove("is-camera-grabbing");
    }
    if (wallDrag?.pointerId === pointerId) {
      wallDrag = null;
      canvas.classList.remove("is-wall-drawing");
    }
  }

  function releasePointerCapture(pointerId) {
    try {
      if (canvas.hasPointerCapture?.(pointerId)) canvas.releasePointerCapture(pointerId);
    } catch {
      // Capture is optional on older embedded browsers.
    }
  }

  function updateMinimap(timestamp, control) {
    if (minimapFrameRevision !== cameraRevision) {
      minimapFrameRevision = cameraRevision;
      setText(refs.cameraZoom, `${Math.round(cameraZoom * 100)}%`);
      const mapRect = refs.miniMap.getBoundingClientRect();
      const shellRect = refs.minimapShell.getBoundingClientRect();
      const mapLeft = mapRect.left - shellRect.left - refs.minimapShell.clientLeft;
      const mapTop = mapRect.top - shellRect.top - refs.minimapShell.clientTop;
      refs.minimapViewport.style.left = `${mapLeft + cameraX / WORLD_WIDTH * mapRect.width}px`;
      refs.minimapViewport.style.top = `${mapTop + cameraY / WORLD_HEIGHT * mapRect.height}px`;
      refs.minimapViewport.style.width = `${clamp(worldViewWidth() / WORLD_WIDTH, 0, 1) * mapRect.width}px`;
      refs.minimapViewport.style.height = `${clamp(worldViewHeight() / WORLD_HEIGHT, 0, 1) * mapRect.height}px`;
    }
    if (timestamp < nextMinimapPaint) return;
    nextMinimapPaint = timestamp + MINIMAP_INTERVAL;
    const mapCtx = minimapCtx;
    const mapWidth = refs.miniMap.width;
    const mapHeight = refs.miniMap.height;
    mapCtx.fillStyle = "#667b55";
    mapCtx.fillRect(0, 0, mapWidth, mapHeight);
    mapCtx.globalAlpha = 0.72;
    mapCtx.drawImage(territoryLayer, 0, 0, mapWidth, mapHeight);
    mapCtx.globalAlpha = 1;
    for (const faction of factions) {
      const circles = control.factionCircles[factionIndex[faction.id]];
      if (!circles.length) continue;
      mapCtx.save();
      mapCtx.beginPath();
      for (const circle of circles) {
        mapCtx.moveTo(circle.x / WORLD_WIDTH * mapWidth + circle.rx / WORLD_WIDTH * mapWidth, circle.y / WORLD_HEIGHT * mapHeight);
        mapCtx.ellipse(circle.x / WORLD_WIDTH * mapWidth, circle.y / WORLD_HEIGHT * mapHeight,
          circle.rx / WORLD_WIDTH * mapWidth, circle.ry / WORLD_HEIGHT * mapHeight, 0, 0, TAU);
      }
      mapCtx.fillStyle = rgba(COLORS[faction.id].main, 0.09);
      mapCtx.fill();
      mapCtx.restore();
    }
    mapCtx.fillStyle = "rgba(213, 198, 139, .25)";
    resourceNodes.forEach((node) => {
      mapCtx.beginPath();
      mapCtx.arc(node.x / WORLD_WIDTH * mapWidth, node.y / WORLD_HEIGHT * mapHeight, 2, 0, TAU);
      mapCtx.fill();
    });
    cores.forEach((core) => {
      mapCtx.fillStyle = COLORS[core.faction].main;
      mapCtx.beginPath();
      mapCtx.arc(core.x / WORLD_WIDTH * mapWidth, core.y / WORLD_HEIGHT * mapHeight, core.active ? 3 : 2, 0, TAU);
      mapCtx.fill();
    });
    units.forEach((unit) => {
      if (unit.dead) return;
      mapCtx.fillStyle = COLORS[unit.faction].light;
      mapCtx.fillRect(unit.x / WORLD_WIDTH * mapWidth - 1, unit.y / WORLD_HEIGHT * mapHeight - 1, 2, 2);
    });
  }

  function moveCameraFromMinimap(event) {
    const rect = refs.miniMap.getBoundingClientRect();
    const x = clamp((event.clientX - rect.left) / Math.max(rect.width, 1), 0, 1);
    const y = clamp((event.clientY - rect.top) / Math.max(rect.height, 1), 0, 1);
    centerCameraOn({ x, y });
  }

  function beginMinimapDrag(event) {
    if (gameState !== "playing" || !playerFactionId || event.button > 0) return;
    event.preventDefault();
    miniMapPointerState.id = event.pointerId;
    miniMapPointerState.moved = false;
    moveCameraFromMinimap(event);
    try {
      refs.miniMap.setPointerCapture?.(event.pointerId);
    } catch {
      // Pointer capture is optional on embedded touch browsers.
    }
  }

  function moveMinimapDrag(event) {
    if (miniMapPointerState.id !== event.pointerId) return;
    event.preventDefault();
    miniMapPointerState.moved = true;
    moveCameraFromMinimap(event);
  }

  function endMinimapDrag(event) {
    if (miniMapPointerState.id !== event.pointerId) return;
    miniMapPointerState.id = null;
    try {
      if (refs.miniMap.hasPointerCapture?.(event.pointerId)) refs.miniMap.releasePointerCapture(event.pointerId);
    } catch {
      // The browser may already have released capture after touchend.
    }
  }

  function cancelMinimapDrag(pointerId = miniMapPointerState.id) {
    if (pointerId === null) return;
    try {
      if (refs.miniMap.hasPointerCapture?.(pointerId)) refs.miniMap.releasePointerCapture(pointerId);
    } catch {
      // Release is best-effort.
    }
    if (miniMapPointerState.id === pointerId) miniMapPointerState.id = null;
  }

  function updateConsole(force = false) {
    if (!force && performance.now() - lastUi < 90) return;
    lastUi = performance.now();
    if (!playerFactionId) return;
    const faction = factionById[playerFactionId];
    const playerCore = cores.find((core) => core.faction === playerFactionId);
    const canDeploy = Boolean(playerCore?.active) && gameState === "playing";
    setText(refs.resourceValue, Math.floor(resource));
    setText(refs.incomeValue, `+${income}/s`);
    const population = playerPopulation();
    const populationCap = maxPopulation();
    setText(refs.populationValue, `${population}/${populationCap}`);
    refs.populationFill.style.width = `${clamp(population / populationCap * 100, 0, 100)}%`;
    setText(refs.levelValue, `LV.${level}`);
    refs.levelFill.style.width = `${level / LEVEL_RULES.length * 100}%`;
    const maxLevel = level >= LEVEL_RULES.length;
    const levelCost = maxLevel ? 0 : LEVEL_RULES[level - 1].nextCost;
    setText(refs.levelCost, maxLevel ? `\u5df2\u6ee1\u7ea7` : `\u5347\u7ea7 ${levelCost}`);
    refs.levelButton.classList.toggle("is-disabled", !canDeploy || maxLevel || resource < levelCost);
    refs.unitGrid.querySelectorAll(".unit-card").forEach((card) => {
      const unit = card.dataset.action === "miner" ? MINER_UNIT : faction.units.find((entry) => entry.id === card.dataset.unit);
      const unlock = Number(card.dataset.unlock);
      const locked = level < unlock;
      card.classList.toggle("is-locked", locked);
      card.classList.toggle("is-disabled", !canDeploy || !unit || locked || resource < unit.cost || population + (populationCosts[unit?.id] || 0) > populationCap);
    });
    refs.buildGrid.querySelectorAll("[data-build]").forEach((card) => {
      const type = card.dataset.build;
      const def = BUILDING_TYPES[type];
      const blockedByLevel = (type === "tower" && level < 2) || (type === "mine" && level < 3)
        || Boolean(def.unlock && level < def.unlock);
      const blockedByPopulation = type !== "house" && population + def.population > populationCap;
      const blockedByContext = !canDeploy || resource < def.cost || blockedByLevel
        || (type !== "house" && blockedByPopulation);
      card.classList.toggle("is-disabled", blockedByContext);
      card.classList.toggle("is-locked", blockedByLevel);
      card.setAttribute("aria-disabled", String(blockedByContext));
      card.classList.toggle("is-active", selectedBuild === type);
    });
    const coreStatus = canDeploy ? "\u5efa\u7b51\u5360\u4eba\u53e3" : "\u6838\u5fc3\u5931\u5b88";
    setText(refs.buildHint, selectedBuild === "wall"
      ? "\u57ce\u5899\uff1a\u6309\u4f4f\u5e76\u62d6\u52a8\u7ed8\u5236"
      : selectedBuild === "banner"
        ? "\u65d7\u5e1c\u5854\uff1a\u5728\u5df1\u65b9\u56fd\u571f\u5185\u4efb\u610f\u63d2\u65d7"
        : `\u6c11\u5c45 ${houseCount}\u5ea7  ${coreStatus}`);
    updateTerritoryBadge(faction);
    setText(refs.skillCharge, `${Math.floor(skillCharge)}%`);
    refs.skillSweep.style.transform = `scaleX(${skillCharge / 100})`;
    const ready = skillCharge >= 100 && canDeploy;
    setText(refs.skillReadyLabel, ready ? "\u53ef\u4ee5\u91ca\u653e" : "\u5145\u80fd\u4e2d");
    refs.skillButton.classList.toggle("is-ready", ready);
    refs.skillButton.classList.toggle("is-disabled", !ready);
    refs.factionRail.querySelectorAll("[data-status]").forEach((row) => {
      const id = row.dataset.status;
      const core = cores.find((entry) => entry.faction === id);
      const value = Math.max(0, Math.ceil(core?.hp || 0));
      setText(row.querySelector("[data-core-hp]"), value);
      row.querySelector("[data-core-track]").style.width = `${(value / (core?.maxHp || 1600)) * 100}%`;
      setText(row.querySelector("[data-army-count]"), units.filter((unit) => unit.faction === id).length);
      row.classList.toggle("is-dead", !core?.active);
      row.classList.toggle("is-hit", Boolean(core?.hit > 0.46));
      row.classList.toggle("is-low", Boolean(core?.active && core.hp / core.maxHp <= 0.35));
    });
    const leader = cores.filter((core) => core.active).sort((a, b) => b.hp - a.hp)[0];
    if (leader) setText(refs.phaseLabel, leader.faction === playerFactionId ? "\u6211\u65b9\u4f18\u52bf" : "\u4e09\u65b9\u4ea4\u6218\u4e2d");
    setText(refs.timerValue, formatTime(elapsed));
    publishDesktopSession();
  }

  function updateTerritoryBadge(faction) {
    if (!refs.territoryBadge) return;
    const bannerCount = buildings.filter((building) => building.active && building.faction === faction.id && building.type === "banner").length;
    const percent = territoryControlPercent(faction.id);
    refs.territoryBadge.style.setProperty("--territory-color", faction.color);
    const key = `${faction.id}:${percent}:${bannerCount}`;
    if (refs.territoryBadge.dataset.content !== key) {
      refs.territoryBadge.innerHTML = `<i aria-hidden="true"></i><span>\u56fd\u571f \u00b7 ${faction.name}</span><strong>\u63a7\u5236 ${percent}%</strong><small>\u65d7\u5e1c\u5854 ${bannerCount}</small>`;
      refs.territoryBadge.dataset.content = key;
    }
    refs.territoryBadge.classList.toggle("is-visible", gameState === "playing");
  }

  function update(dt) {
    if (gameState === "playing") {
      updateEconomy(dt);
      refreshAiFocus();
      aiBuildEconomy(dt);
      aiDeploy(dt);
      issueAiSquadOrders();
      updateUnits(dt);
      updateShots(dt);
      updateCores(dt);
      updateBuildings(dt);
      updateEffects(dt);
      if (elapsed - lastTerritoryCheck >= 0.6) {
        lastTerritoryCheck = elapsed;
        checkVictory();
      }
      updateAmbientMotion(dt);
      updateBattlePressure(dt);
      updateCrisisOverlay(dt);
      updateConsole();
      if (elapsed > 360) {
        const standing = cores.filter((core) => core.active).sort((a, b) => b.hp - a.hp);
        standing.slice(1).forEach((core) => {
          core.hp = Math.max(0, core.hp - dt * 2);
          if (core.hp <= 0) damageCore(core, 0, { faction: standing[0]?.faction || null });
        });
      }
    } else if (gameState === "ended") {
      updateEffects(dt);
      updateBattlePressure(dt);
      updateCrisisOverlay(dt);
    }
  }

  function buildGroundLayer() {
    groundLayer = document.createElement("canvas");
    groundLayer.width = 3072;
    groundLayer.height = Math.round(WORLD_HEIGHT * groundLayer.width / WORLD_WIDTH);
    const ctx = groundLayer.getContext("2d", { alpha: false });
    ctx.scale(groundLayer.width / WORLD_WIDTH, groundLayer.height / WORLD_HEIGHT);
    const gradient = ctx.createLinearGradient(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    gradient.addColorStop(0, "#97aa79");
    gradient.addColorStop(0.48, "#7d9366");
    gradient.addColorStop(1, "#647d5e");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    ctx.save();
    ctx.globalAlpha = 0.11;
    ctx.strokeStyle = "#e2d6a5";
    ctx.lineWidth = 1;
    const gridStep = 96;
    ctx.beginPath();
    for (let x = gridStep; x < WORLD_WIDTH; x += gridStep) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD_HEIGHT);
    }
    for (let y = gridStep; y < WORLD_HEIGHT; y += gridStep) {
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD_WIDTH, y);
    }
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.17;
    ctx.strokeStyle = "#d4c590";
    ctx.lineWidth = 2;
    for (let i = 0; i < 21; i += 1) {
      const y = WORLD_HEIGHT * (0.055 + i * 0.047);
      ctx.beginPath();
      const offset = Math.sin(i * 1.7) * 16;
      ctx.moveTo(0, y + offset);
      ctx.bezierCurveTo(WORLD_WIDTH * 0.25, y - 25, WORLD_WIDTH * 0.7, y + 18, WORLD_WIDTH, y - 8);
      ctx.stroke();
    }
    ctx.restore();
    for (const item of buildScenery()) {
      const x = item.x * WORLD_WIDTH;
      const y = item.y * WORLD_HEIGHT;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(item.rotation);
      if (item.kind === "stone") {
        ctx.fillStyle = "rgba(43, 64, 42, 0.34)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 7 * item.size, 4 * item.size, 0, 0, TAU);
        ctx.fill();
      } else if (item.kind === "bush") {
        ctx.fillStyle = "rgba(39, 77, 43, 0.3)";
        ctx.beginPath();
        ctx.arc(-5 * item.size, 0, 5 * item.size, 0, TAU);
        ctx.arc(2 * item.size, -3 * item.size, 6 * item.size, 0, TAU);
        ctx.arc(7 * item.size, 1, 4 * item.size, 0, TAU);
        ctx.fill();
      } else {
        ctx.strokeStyle = "rgba(44, 79, 40, 0.34)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 3);
        ctx.lineTo(-2 * item.size, -7 * item.size);
        ctx.moveTo(0, 3);
        ctx.lineTo(4 * item.size, -5 * item.size);
        ctx.stroke();
      }
      ctx.restore();
    }
    const roads = [
      [0.16, 0.52, 0.72, 0.36], [0.16, 0.52, 0.51, 0.14],
      [0.72, 0.70, 0.51, 0.14], [0.72, 0.70, 0.35, 0.31]
    ];
    ctx.save();
    ctx.setLineDash([3, 8]);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(230, 220, 179, 0.17)";
    roads.forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1 * WORLD_WIDTH, y1 * WORLD_HEIGHT);
      ctx.lineTo(x2 * WORLD_WIDTH, y2 * WORLD_HEIGHT);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawGround() {
    if (!groundLayer) buildGroundLayer();
    const viewWidth = worldViewWidth();
    const viewHeight = worldViewHeight();
    const left = Math.max(0, Math.floor(cameraX) - 8);
    const top = Math.max(0, Math.floor(cameraY) - 8);
    const sourceWidth = Math.min(WORLD_WIDTH, Math.ceil(cameraX + viewWidth) + 8) - left;
    const sourceHeight = Math.min(WORLD_HEIGHT, Math.ceil(cameraY + viewHeight) + 8) - top;
    const sx = groundLayer.width / WORLD_WIDTH;
    const sy = groundLayer.height / WORLD_HEIGHT;
    ctx.drawImage(groundLayer, left * sx, top * sy, sourceWidth * sx, sourceHeight * sy,
      left, top, sourceWidth, sourceHeight);
    ctx.save();
    const drift = (renderClock * 17) % 390;
    for (let i = 0; i < 15; i += 1) {
      const baseX = cameraX - 210 + ((i * 257 + drift) % (viewWidth + 420));
      const baseY = cameraY + ((i * 173 + renderClock * 7) % (viewHeight + 120)) - 60;
      ctx.globalAlpha = 0.05 + (i % 4) * 0.011;
      ctx.fillStyle = i % 3 ? "#eadcb4" : "#c9d3ad";
      ctx.beginPath();
      ctx.ellipse(baseX, baseY, 38 + (i % 5) * 11, 2.2 + (i % 3) * 1.1, -0.06, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 0.055 + battlePressure * 0.055;
    ctx.fillStyle = "#c6b18e";
    for (let i = 0; i < 5; i += 1) {
      const hazeX = cameraX + ((i * 331 + pressureAtmosphereClock * 5) % (viewWidth + 260)) - 130;
      const hazeY = cameraY + (i * 211 + renderClock * 2.2) % (viewHeight + 60) - 30;
      ctx.beginPath();
      ctx.ellipse(hazeX, hazeY, 95 + i * 15, 14 + i * 3, -0.04, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBattleAtmosphere() {
    if (!cores.length || gameState === "start") return;
    const home = cores.find((core) => core.faction === playerFactionId);
    const center = home || { x: cameraX + worldViewWidth() / 2, y: cameraY + worldViewHeight() / 2 };
    const screenCenter = worldToScreen(center.x, center.y);
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const glow = ctx.createRadialGradient(screenCenter.x, screenCenter.y, 10, screenCenter.x, screenCenter.y, Math.max(width, height) * 0.9);
    glow.addColorStop(0, `rgba(239, 187, 103, ${0.018 + battlePressure * 0.034})`);
    glow.addColorStop(0.5, "rgba(104, 81, 48, 0)");
    glow.addColorStop(1, `rgba(30, 16, 13, ${0.035 + battlePressure * 0.12})`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    if (battlePressure > 0.03) {
      ctx.globalAlpha = 0.045 + battlePressure * 0.055;
      ctx.strokeStyle = "#d8b77c";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 15]);
      for (let i = 0; i < 3; i += 1) {
        const y = height * (0.2 + i * 0.27) + Math.sin(pressureAtmosphereClock * 0.24 + i) * 12;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(width * 0.28, y - 18, width * 0.68, y + 16, width, y - 5);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function paintTerritoryCells(control) {
    const cell = TERRITORY_CONTROL_STEP;
    const columns = Math.ceil(WORLD_WIDTH / cell);
    const rows = Math.ceil(WORLD_HEIGHT / cell);
    territoryLayer ||= document.createElement("canvas");
    if (territoryLayer.width !== columns || territoryLayer.height !== rows) {
      territoryLayer.width = columns;
      territoryLayer.height = rows;
    }
    const layerCtx = territoryLayer.getContext("2d");
    layerCtx.clearRect(0, 0, columns, rows);
    for (const [key, owner] of control.ownerAt) {
      const [column, row] = key.split(",").map(Number);
      layerCtx.fillStyle = COLORS[owner].main;
      layerCtx.fillRect(column, row, 1, 1);
    }
    paintedTerritory = control;
    nextMinimapPaint = 0;
  }

  function drawTerritories(control) {
    if (paintedTerritory !== control) paintTerritoryCells(control);
    ctx.save();
    ctx.globalAlpha = 0.105;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(territoryLayer, 0, 0, territoryLayer.width * TERRITORY_CONTROL_STEP,
      territoryLayer.height * TERRITORY_CONTROL_STEP);
    ctx.restore();
    for (const faction of factions) {
      const circles = control.factionCircles[factionIndex[faction.id]];
      if (!circles.length) continue;
      const color = COLORS[faction.id];
      ctx.save();
      ctx.beginPath();
      for (const circle of circles) {
        const left = circle.x - circle.rx;
        const right = circle.x + circle.rx;
        const top = circle.y - circle.ry;
        const bottom = circle.y + circle.ry;
        if (right < cameraX - 40 || left > cameraX + worldViewWidth() + 40 || bottom < cameraY - 40 || top > cameraY + worldViewHeight() + 40) continue;
        ctx.moveTo(circle.x + circle.rx, circle.y);
        ctx.ellipse(circle.x, circle.y, circle.rx, circle.ry, 0, 0, TAU);
      }
      ctx.fillStyle = rgba(color.main, 0.032);
      ctx.fill();
      ctx.strokeStyle = rgba(color.light, 0.5);
      ctx.lineWidth = 2;
      ctx.setLineDash([9, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
      for (const circle of circles) {
        if (circle.role !== "banner") continue;
        ctx.strokeStyle = rgba(color.light, 0.23);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(circle.x, circle.y, circle.rx * 0.7, circle.ry * 0.7, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawCore(core) {
    if (!visibleInViewport(core.x, core.y, core.radius + 52)) return;
    const faction = factionById[core.faction];
    const color = COLORS[core.faction];
    const scale = core.active ? 1 + Math.sin(core.pulse) * 0.04 : 1;
    ctx.save();
    ctx.translate(core.x, core.y);
    ctx.scale(scale, scale);
    const pulseRadius = core.radius * (2.1 + Math.sin(core.pulse * 1.4) * 0.06);
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, pulseRadius);
    aura.addColorStop(0, rgba(color.main, core.active ? 0.28 : 0.06));
    aura.addColorStop(0.55, rgba(color.main, core.active ? 0.12 : 0.03));
    aura.addColorStop(1, rgba(color.main, 0));
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, pulseRadius, 0, TAU);
    ctx.fill();
    if (core.active) {
      ctx.strokeStyle = rgba(color.main, 0.28);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, core.radius * 1.55, -Math.PI * 0.15 + core.pulse * 0.6, Math.PI * 1.1 + core.pulse * 0.6);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = core.active ? color.dark : "#4d5050";
    ctx.strokeStyle = core.active ? color.light : "#777b74";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const angle = Math.PI / 6 + i * TAU / 6;
      const x = Math.cos(angle) * core.radius;
      const y = Math.sin(angle) * core.radius;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = core.active ? "rgba(25, 28, 22, 0.58)" : "rgba(32, 35, 33, 0.8)";
    ctx.beginPath();
    ctx.arc(0, 0, core.radius * 0.69, 0, TAU);
    ctx.fill();
    drawLucideIcon(faction.icon, 0, 0, core.radius * 0.9, core.active ? color.light : "#a4aaa0", 1.6);
    if (core.active && core.hit > 0) {
      ctx.strokeStyle = rgba("#fff1c9", core.hit * 0.75);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, core.radius * 1.03, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.fillStyle = core.active ? rgba("#172017", 0.8) : "rgba(30,36,31,0.72)";
    ctx.strokeStyle = core.active ? rgba(color.main, 0.8) : "rgba(150,157,147,0.45)";
    ctx.lineWidth = 1;
    ctx.font = `700 ${clamp(core.radius * 0.25, 8, 11)}px "Microsoft YaHei UI", sans-serif`;
    const tagText = core.active ? `${faction.name}  ${Math.ceil(core.hp)}` : `${faction.name} \u5931\u5b88`;
    const tagWidth = Math.max(92, ctx.measureText(tagText).width + 26);
    ctx.beginPath();
    ctx.roundRect(core.x - tagWidth / 2, core.y + core.radius + 10, tagWidth, 20, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = core.active ? color.light : "#b3b9ae";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tagText, core.x, core.y + core.radius + 20);
    ctx.restore();
  }

  function drawUnit(unit) {
    if (unit.dead || !visibleInViewport(unit.x, unit.y, 45)) return;
    const color = COLORS[unit.faction];
    const faction = factionById[unit.faction];
    const bob = Math.sin(unit.bob) * 1.2;
    const scale = unit.scale;
    const walking = Math.abs(unit.vx || 0) + Math.abs(unit.vy || 0) > 16;
    if (walking && Math.floor(renderClock * 12 + unit.id) % 4 === 0) {
      ctx.fillStyle = "rgba(224, 207, 161, .2)";
      ctx.beginPath();
      ctx.ellipse(unit.x - Math.sign(unit.vx || 1) * 6, unit.y + 11 * scale, 5 * scale, 2 * scale, 0, 0, TAU);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(unit.x, unit.y + bob);
    ctx.scale(unit.facing, 1);
    ctx.fillStyle = "rgba(24, 37, 23, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 9 * scale, 12 * scale, 4.4 * scale, 0, 0, TAU);
    ctx.fill();
    if (unit.shield > 0) {
      ctx.strokeStyle = rgba(color.light, 0.67);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 14 * scale, 0, TAU);
      ctx.stroke();
    }
    ctx.strokeStyle = color.dark;
    ctx.lineWidth = 3.3 * scale;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-2 * scale, 2 * scale);
    ctx.lineTo(-6 * scale, 11 * scale);
    ctx.moveTo(2 * scale, 2 * scale);
    ctx.lineTo(6 * scale, 11 * scale);
    ctx.stroke();
    ctx.strokeStyle = color.main;
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.moveTo(0, -3 * scale);
    ctx.lineTo(0, 5 * scale);
    ctx.stroke();
    ctx.fillStyle = unit.hit > 0 ? "#fff4d6" : color.main;
    ctx.strokeStyle = color.dark;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0, -7 * scale, 7 * scale, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1a251e";
    ctx.beginPath();
    ctx.arc(2.5 * scale, -8 * scale, 1.25 * scale, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = color.light;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(4 * scale, -3 * scale);
    ctx.lineTo(7 * scale, 1 * scale);
    ctx.stroke();
    if (unit.role === "\u53cd\u4f24\u91cd\u7532" || unit.role === "\u6218\u7ebf\u6838\u5fc3") {
      ctx.fillStyle = color.dark;
      ctx.beginPath();
      ctx.roundRect(-9 * scale, -11 * scale, 18 * scale, 15 * scale, 3);
      ctx.fill();
      ctx.strokeStyle = color.light;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    if (unit.projectile) {
      ctx.strokeStyle = color.light;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-8 * scale, -5 * scale, 6 * scale, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
    if (unit.icon === "axe" || unit.icon === "gem") {
      ctx.fillStyle = color.light;
      ctx.fillRect(8 * scale, -12 * scale, 2.5 * scale, 17 * scale);
      ctx.beginPath();
      ctx.moveTo(10 * scale, -12 * scale);
      ctx.lineTo(16 * scale, -8 * scale);
      ctx.lineTo(10 * scale, -5 * scale);
      ctx.fill();
    }
    if (faction.id === "fur") {
      ctx.fillStyle = color.light;
      ctx.beginPath();
      ctx.arc(-4 * scale, -13 * scale, 2.4 * scale, 0, TAU);
      ctx.arc(4 * scale, -13 * scale, 2.4 * scale, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    const hpRatio = clamp(unit.hp / unit.maxHp, 0, 1);
    const barWidth = 23 * unit.scale;
    ctx.fillStyle = "rgba(19, 28, 20, 0.74)";
    ctx.fillRect(unit.x - barWidth / 2, unit.y - 24 * unit.scale, barWidth, 3);
    ctx.fillStyle = hpRatio > 0.42 ? color.main : "#e9aa5b";
    ctx.fillRect(unit.x - barWidth / 2, unit.y - 24 * unit.scale, barWidth * hpRatio, 3);
    if (unit.shield > 0) {
      ctx.fillStyle = color.light;
      ctx.fillRect(unit.x - barWidth / 2, unit.y - 27 * unit.scale, barWidth * clamp(unit.shield / 62, 0, 1), 2);
    }
  }

  function drawShot(shot) {
    if (!visibleInViewport(shot.x, shot.y, 96)) return;
    ctx.save();
    if (!shot.visualOnly) {
      for (let i = 0; i < shot.trail.length; i += 1) {
        const point = shot.trail[i];
        ctx.fillStyle = rgba(shot.color, (i + 1) / shot.trail.length * 0.2);
        ctx.beginPath();
        ctx.arc(point.x, point.y, shot.size * 0.8, 0, TAU);
        ctx.fill();
      }
    }
    ctx.fillStyle = shot.color;
    ctx.beginPath();
    ctx.arc(shot.x, shot.y, shot.size, 0, TAU);
    ctx.fill();
    ctx.shadowColor = shot.color;
    ctx.shadowBlur = 9;
    ctx.fillStyle = "#f8edd1";
    ctx.beginPath();
    ctx.arc(shot.x, shot.y, Math.max(1, shot.size * 0.45), 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawEffects() {
    for (const effect of effects) {
      if (effect.type !== "void" && !visibleInViewport(effect.x, effect.y, Math.max(180, (effect.radius || 0) + 48))) continue;
      const progress = 1 - effect.life / effect.maxLife;
      ctx.save();
      if (effect.type === "text") {
        ctx.globalAlpha = 1 - progress;
        ctx.fillStyle = effect.color;
        ctx.font = '700 11px "Microsoft YaHei UI", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(effect.text, effect.x, effect.y - progress * 21);
      } else if (effect.type === "order") {
        const radius = effect.radius * (1 + progress * 1.2);
        ctx.globalAlpha = (1 - progress) * 0.85;
        ctx.strokeStyle = "#f4d98d";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, radius, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(effect.x - 18, effect.y);
        ctx.lineTo(effect.x + 18, effect.y);
        ctx.moveTo(effect.x, effect.y - 18);
        ctx.lineTo(effect.x, effect.y + 18);
        ctx.stroke();
      } else if (effect.type === "shield") {
        const color = COLORS[effect.faction];
        ctx.globalAlpha = (1 - progress) * 0.85;
        ctx.strokeStyle = color.light;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 30 + progress * 110, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = (1 - progress) * 0.16;
        ctx.fillStyle = color.main;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 35 + progress * 120, 0, TAU);
        ctx.fill();
      } else if (effect.type === "call") {
        ctx.globalAlpha = (1 - progress) * 0.75;
        ctx.strokeStyle = COLORS.fur.light;
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i += 1) {
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, 20 + progress * (65 + i * 16), i * 0.6, i * 0.6 + 1.8);
          ctx.stroke();
        }
      } else if (effect.type === "void") {
        ctx.globalAlpha = (1 - progress) * 0.82;
        ctx.strokeStyle = COLORS.thanos.light;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, Math.min(width, height) * (0.1 + progress * 0.62), 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = (1 - progress) * 0.12;
        ctx.fillStyle = COLORS.thanos.main;
      ctx.fillRect(cameraX, cameraY, worldViewWidth(), worldViewHeight());
      } else if (effect.type === "dustRing") {
        ctx.globalAlpha = (1 - progress) * 0.52;
        ctx.strokeStyle = effect.color;
        ctx.lineWidth = 2 - progress;
        ctx.beginPath();
        ctx.ellipse(effect.x, effect.y, effect.radius * (0.3 + progress * 1.1),
          effect.radius * (0.12 + progress * 0.4), 0, 0, TAU);
        ctx.stroke();
      } else if (effect.type === "banner") {
        const color = COLORS[effect.faction];
        ctx.globalAlpha = (1 - progress) * 0.8;
        ctx.strokeStyle = color.light;
        ctx.lineWidth = 2.5 - progress;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 36 + progress * effect.radius, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = (1 - progress) * 0.13;
        ctx.fillStyle = color.main;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 40 + progress * effect.radius, 0, TAU);
        ctx.fill();
      } else if (effect.type === "core") {
        ctx.globalAlpha = (1 - progress) * 0.65;
        ctx.fillStyle = COLORS[effect.faction].main;
        for (let i = 0; i < 14; i += 1) {
          const angle = i * TAU / 14 + progress;
          const radius = progress * 170;
          ctx.beginPath();
          ctx.arc(effect.x + Math.cos(angle) * radius, effect.y + Math.sin(angle) * radius, 3, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    for (const particle of particles) {
      if (!visibleInViewport(particle.x, particle.y, 12)) continue;
      ctx.save();
      ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawOrderTarget() {
    if (!order || gameState !== "playing") return;
    const target = order.target === "point"
      ? { x: order.x, y: order.y, radius: 22 }
      : cores.find((core) => core.faction === order.faction && core.active);
    if (!target) return;
    ctx.save();
    ctx.globalAlpha = 0.78;
    ctx.strokeStyle = "#f2d993";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.radius + 11 + Math.sin(renderClock * 4) * 2, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#f5e3aa";
    ctx.font = '700 9px "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("\u6211\u65b9\u76ee\u6807", target.x, target.y - target.radius - 17);
    ctx.restore();
  }

  function drawDemolishPreview() {
    if (!demolishMode || gameState !== "playing" || !playerFactionId) return;
    const point = previewPoint();
    if (!point) return;
    const target = demolitionTargetAt(point);
    if (!target) return;
    ctx.save();
    const previewColor = goldenCicada ? "#f4d86f" : "#f09b78";
    ctx.strokeStyle = previewColor;
    ctx.fillStyle = goldenCicada ? "rgba(233, 193, 76, .16)" : "rgba(194, 76, 53, .12)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    if (target.kind === "unit") {
      const unitRadius = 18 * (target.scale || 1);
      ctx.beginPath();
      ctx.arc(target.x, target.y, unitRadius + 8, 0, TAU);
      ctx.fill();
      ctx.stroke();
      if (goldenCicada) {
        ctx.strokeStyle = "#f5d66f";
        ctx.lineWidth = 3;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(target.x, target.y, unitRadius + 12, 0, TAU);
        ctx.stroke();
      }
    } else if (target.type === "wall") {
      const points = wallPoints(target);
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      points.slice(1).forEach((entry) => ctx.lineTo(entry.x, entry.y));
      ctx.stroke();
    } else if (target.kind === "core") {
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius + 12, 0, TAU);
      ctx.fill();
      ctx.stroke();
      if (goldenCicada) {
        ctx.strokeStyle = "#f5d66f";
        ctx.lineWidth = 4;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.radius + 17, 0, TAU);
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius + 10, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle = goldenCicada ? "#fff1a8" : "#ffe1c7";
    ctx.font = '700 10px "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = "center";
    const label = target.kind === "unit"
      ? `\u91d1\u87fe\u00b7${factionById[target.faction].name} ${target.name || "\u58eb\u5175"}`
      : target.kind === "core"
        ? goldenCicada ? "\u91d1\u87fe\u00b7\u4e00\u51fb\u94f2\u9664\u6838\u5fc3" : "\u9700\u89e3\u9501\u91d1\u87fe"
        : goldenCicada ? `\u91d1\u87fe\u00b7${factionById[target.faction].name} ${BUILDING_TYPES[target.type].name}` : BUILDING_TYPES[target.type].name;
    const labelOffset = target.kind === "unit" ? 34 * (target.scale || 1) : target.radius + 19;
    ctx.fillText(label, target.x, target.y - labelOffset);
    ctx.restore();
  }

  function drawBuilding(building) {
    if (!building.active) return;
    if (!visibleInViewport(building.x, building.y, building.type === "wall" ? (building.wallLength || 40) + 30 : 55)) return;
    const color = COLORS[building.faction];
    if (building.type === "wall") { drawWallBuilding(building, color); return; }
    const bob = Math.sin(building.bob) * 0.8;
    ctx.save();
    ctx.translate(building.x, building.y + bob);
    ctx.fillStyle = "rgba(24, 37, 23, .28)";
    ctx.beginPath();
    ctx.ellipse(0, 14, building.radius * 1.2, 7, 0, 0, TAU);
    ctx.fill();
    if (building.type === "house") {
      ctx.fillStyle = building.hit > 0 ? "#fff1cf" : "#b49b70";
      ctx.strokeStyle = color.dark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-18, -10, 36, 27, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color.dark;
      ctx.beginPath();
      ctx.moveTo(-24, -9);
      ctx.lineTo(0, -29);
      ctx.lineTo(24, -9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#403326";
      ctx.fillRect(-5, 2, 10, 15);
    } else if (building.type === "tower") {
      ctx.fillStyle = "#77765f";
      ctx.strokeStyle = color.dark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-15, 16);
      ctx.lineTo(-10, -19);
      ctx.lineTo(10, -19);
      ctx.lineTo(15, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color.main;
      ctx.fillRect(-17, -25, 34, 8);
      drawLucideIcon("crosshair", 0, -10, 13, color.light, 1.5);
    } else if (building.type === "mine") {
      ctx.fillStyle = building.hit > 0 ? "#f0d69d" : "#655d49";
      ctx.strokeStyle = color.dark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-27, 15);
      ctx.lineTo(-18, -13);
      ctx.lineTo(8, -24);
      ctx.lineTo(27, -6);
      ctx.lineTo(22, 15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#191d18";
      ctx.beginPath();
      ctx.moveTo(-12, 14);
      ctx.lineTo(-8, -3);
      ctx.quadraticCurveTo(1, -13, 10, -3);
      ctx.lineTo(13, 14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#b9a56b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-19, -9);
      ctx.lineTo(-10, 8);
      ctx.moveTo(-19, -9);
      ctx.lineTo(-24, 4);
      ctx.stroke();
      ctx.fillStyle = "#dfc777";
      for (const [x, y, size] of [[-20, 8, 3], [-14, 11, 2.4], [19, 9, 2.7], [8, -15, 2.2], [-5, -18, 2]]) {
        ctx.beginPath();
        ctx.moveTo(x, y - size);
        ctx.lineTo(x + size, y);
        ctx.lineTo(x, y + size);
        ctx.lineTo(x - size, y);
        ctx.closePath();
        ctx.fill();
      }
      drawLucideIcon("pickaxe", 14, -11, 12, color.light, 1.5);
    } else if (building.type === "wall") {
      ctx.fillStyle = "#8a8775";
      ctx.strokeStyle = color.dark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-28, -17, 56, 33, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#a5a18c";
      for (let i = -2; i <= 2; i += 1) ctx.fillRect(i * 10 - 4, -25, 8, 10);
      ctx.strokeStyle = "rgba(52, 54, 44, .45)";
      ctx.lineWidth = 1;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * 16, -15);
        ctx.lineTo(i * 16, 14);
        ctx.stroke();
      }
    } else if (building.type === "banner") {
      if (building.capturePulse > 0) {
        ctx.save();
        ctx.globalAlpha = building.capturePulse * 0.42;
        ctx.strokeStyle = color.light;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 30 + (1 - building.capturePulse) * 54, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = rgba(color.main, 0.3);
      ctx.fillStyle = rgba(color.main, 0.075);
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, BANNER_BUFF_RANGE, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#6f654c";
      ctx.strokeStyle = color.dark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-23, 5, 46, 22, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#9b8b65";
      for (let index = -2; index <= 2; index += 1) ctx.fillRect(index * 9 - 4, -2, 8, 9);
      ctx.strokeStyle = "#d9c58c";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-11, 18);
      ctx.lineTo(-11, -35);
      ctx.stroke();
      ctx.fillStyle = color.main;
      ctx.beginPath();
      ctx.moveTo(-9, -33);
      ctx.lineTo(25, -23);
      ctx.lineTo(14, -11);
      ctx.lineTo(25, 1);
      ctx.lineTo(-9, -1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = color.light;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.strokeStyle = rgba(color.light, 0.38);
      ctx.lineWidth = 1;
      const flutter = Math.sin(renderClock * 4.2 + building.bob) * 3;
      ctx.beginPath();
      ctx.moveTo(-4, -26);
      ctx.quadraticCurveTo(7 + flutter, -19, 21 + flutter, -23);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, -16);
      ctx.quadraticCurveTo(8 - flutter, -10, 19 - flutter, -13);
      ctx.stroke();
      drawLucideIcon("flag", 6, 10, 13, color.light, 1.4);
    }
    ctx.fillStyle = "rgba(16, 20, 15, .78)";
    ctx.fillRect(-19, 23, 38, 4);
    ctx.fillStyle = building.hp / building.maxHp > .35 ? color.main : "#df8d54";
    ctx.fillRect(-19, 23, 38 * clamp(building.hp / building.maxHp, 0, 1), 4);
    ctx.restore();
  }

  function drawWallBuilding(building, color) {
    const segments = wallSegments(building).map((segment) => ({ ...segment }));
    const runs = connectedWallRuns(building);
    if (!segments.length) return;
    ctx.save();
    ctx.translate(0, 10);
    ctx.strokeStyle = "rgba(24, 37, 23, .3)";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 22;
    for (const run of runs) {
      ctx.beginPath();
      ctx.moveTo(run[0].x1, run[0].y1);
      run.forEach((segment) => ctx.lineTo(segment.x2, segment.y2));
      ctx.stroke();
    }
    ctx.translate(0, -10);
    for (const run of runs) {
      const averageHp = run.reduce((sum, segment) => sum + clamp(segment.hp / Math.max(1, segment.maxHp), 0, 1), 0) / run.length;
      ctx.save();
      ctx.strokeStyle = color.dark;
      ctx.lineWidth = 21;
      ctx.beginPath();
      ctx.moveTo(run[0].x1, run[0].y1);
      run.forEach((segment) => ctx.lineTo(segment.x2, segment.y2));
      ctx.stroke();
      ctx.strokeStyle = building.hit > 0 ? "#e4dec4" : "#858477";
      ctx.lineWidth = 17;
      ctx.stroke();
      ctx.strokeStyle = averageHp > 0.35 ? color.main : "#c98b54";
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 23]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    for (const segment of segments) {
      const ratio = segment.maxHp ? clamp(segment.hp / segment.maxHp, 0, 1) : 1;
      const angle = Math.atan2(segment.y2 - segment.y1, segment.x2 - segment.x1);
      const segmentLength = Math.hypot(segment.x2 - segment.x1, segment.y2 - segment.y1);
      const middleX = (segment.x1 + segment.x2) / 2;
      const middleY = (segment.y1 + segment.y2) / 2;
      ctx.save();
      ctx.translate(middleX, middleY);
      ctx.rotate(angle);
      const units = Math.max(1, Math.round(segmentLength / 25));
      for (let index = 0; index < units; index += 1) {
        const x = -segmentLength / 2 + (index + 0.5) * segmentLength / units;
        ctx.fillStyle = "#9e9c8c";
        ctx.fillRect(x - 4, -13, 8, 5);
      }
      ctx.strokeStyle = "rgba(48, 51, 43, .2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-segmentLength / 2, 0);
      ctx.lineTo(segmentLength / 2, 0);
      ctx.stroke();
      ctx.restore();
      if (ratio < 0.72) {
        ctx.save();
        ctx.translate(middleX, middleY - 11);
        ctx.fillStyle = "rgba(30, 34, 28, .58)";
        ctx.fillRect(-18, -2, 36, 4);
        ctx.fillStyle = ratio > 0.35 ? color.light : "#d98c57";
        ctx.fillRect(-18, -2, 36 * ratio, 4);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawWallPreview() {
    if (!wallDrag || gameState !== "playing") return;
    const previewPoints = wallDrag.points.length >= 2 ? wallDrag.points.slice() : [wallDrag.points[0], { x: wallDrag.endX, y: wallDrag.endY }];
    const segment = wallSegmentFromPoints(previewPoints);
    const check = canPlaceWallPoints(previewPoints);
    const color = check.ok ? COLORS[playerFactionId].light : "#dd755a";
    ctx.save();
    ctx.globalAlpha = 0.86;
    ctx.strokeStyle = color;
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(segment.points[0].x, segment.points[0].y);
    segment.points.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    ctx.fillStyle = color;
    ctx.font = '700 11px "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = "center";
    const midpoint = segment.points[Math.floor(segment.points.length / 2)];
    ctx.fillText(
      `${Math.round(segment.length)}  \u00b7  ${check.cost ?? wallCostForLength(segment.length)} \u77ff\u77f3`,
      midpoint.x,
      midpoint.y - 22
    );
  }

  function drawBuildingPreview() {
    if (!selectedBuild || selectedBuild === "wall" || gameState !== "playing" || !playerFactionId) return;
    const def = BUILDING_TYPES[selectedBuild];
    if (!def) return;
    const point = previewPoint();
    if (!point) return;
    const check = canPlaceBuilding(selectedBuild, point.x, point.y);
    const color = check.ok ? COLORS[playerFactionId].light : "#e0785e";
    const territoryRange = selectedBuild === "banner" ? TERRITORY_BANNER_RADIUS : def.radius + 18;
    ctx.save();
    ctx.globalAlpha = 0.52;
    ctx.strokeStyle = color;
    ctx.fillStyle = rgba(check.ok ? COLORS[playerFactionId].main : "#a84432", 0.12);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(point.x, point.y, def.radius + 8, 0, TAU);
    ctx.fill();
    ctx.stroke();
    if (selectedBuild === "banner") {
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.arc(point.x, point.y, territoryRange, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = color;
    ctx.font = '700 10px "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(16, 22, 17, .72)";
    const labelWidth = ctx.measureText(check.ok ? def.name : check.reason).width + 14;
    ctx.beginPath();
    ctx.roundRect(point.x - labelWidth / 2, point.y - def.radius - 27, labelWidth, 17, 3);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.fillText(check.ok ? def.name : check.reason, point.x, point.y - def.radius - 13);
  }

  function drawBattleHover() {
    const hovering = hoverPointer && hoverPointer.x < width && hoverPointer.y < height
      && pointerState.id === null && !pinchState.active && gameState === "playing";
    const point = hovering ? screenToWorld(hoverPointer.x, hoverPointer.y) : null;
    const target = point && !selectedBuild && !demolishMode
      ? cores.find((core) => core.active && distance(core, point) <= core.radius + 8)
        || unitHitAt(point) || buildingHitAt(point, false)
      : null;
    canvas.classList.toggle("is-targeting", Boolean(gameState === "playing" && (selectedBuild
      || (target?.kind === "core" && target.faction !== playerFactionId))));
    const tip = refs.battleHover;
    tip.hidden = !target;
    if (!target) return;
    const name = target.kind === "core" ? "\u6838\u5fc3"
      : target.kind === "unit" ? target.name : BUILDING_TYPES[target.type].name;
    setText(tip, `${factionById[target.faction].name} \u00b7 ${name}  ${Math.ceil(target.hp)}/${target.maxHp}`);
    tip.style.left = `${clamp(hoverPointer.x + 14, 6, width - 196)}px`;
    tip.style.top = `${clamp(hoverPointer.y + 16, 6, height - 51)}px`;
    tip.dataset.kind = target.kind;

    const at = target.type === "wall" ? wallClosestPoint(target, point) : target;
    const radius = target.type === "wall" ? 15 : (target.radius || 15 * (target.scale || 1)) + 5;
    ctx.save();
    ctx.strokeStyle = COLORS[target.faction].light;
    ctx.lineWidth = 1.6 / cameraZoom;
    ctx.beginPath();
    ctx.arc(at.x, at.y, radius, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  function drawResourceNode(node) {
    if (!visibleInViewport(node.x, node.y, 60)) return;
    ctx.save();
    ctx.translate(node.x, node.y);
    ctx.globalAlpha = node.amount <= 0 ? .3 : 1;
    ctx.fillStyle = "rgba(30, 38, 27, .3)";
    ctx.beginPath();
    ctx.ellipse(0, 13, 31, 10, 0, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 5; i += 1) {
      const angle = i * 1.25 + 0.25;
      const radius = 8 + (i % 3) * 5;
      ctx.fillStyle = i % 2 ? "#b7a565" : "#d2bd7c";
      ctx.strokeStyle = "#5d563e";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      ctx.lineTo(Math.cos(angle) * radius + 7, Math.sin(angle) * radius + 9);
      ctx.lineTo(Math.cos(angle) * radius - 3, Math.sin(angle) * radius + 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(18, 23, 16, .75)";
    ctx.font = '700 8px "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(`${node.amount}`, 0, -20);
    ctx.restore();
  }

  function draw(dt, timestamp = performance.now()) {
    renderClock += dt;
    ctx.save();
    if (shake > 0 || worldViewWidth() > WORLD_WIDTH || worldViewHeight() > WORLD_HEIGHT) {
      ctx.fillStyle = "#71865e";
      ctx.fillRect(0, 0, width, height);
    }
    if (shake > 0) ctx.translate(random(-shake * 3, shake * 3), random(-shake * 3, shake * 3));
    ctx.scale(cameraZoom, cameraZoom);
    ctx.translate(-cameraX, -cameraY);
    drawGround();
    if (cores.length) {
      const control = territoryAnalysis();
      drawTerritories(control);
      resourceNodes.forEach(drawResourceNode);
      drawBuildingPreview();
      buildings.forEach(drawBuilding);
      drawWallPreview();
      cores.forEach(drawCore);
      drawOrderTarget();
      drawDemolishPreview();
      units.forEach(drawUnit);
      shots.forEach(drawShot);
      drawEffects();
      drawBattleHover();
      updateMinimap(timestamp, control);
    } else {
      ctx.fillStyle = "rgba(244, 238, 215, 0.7)";
      ctx.textAlign = "center";
      ctx.font = '700 13px "Microsoft YaHei UI", sans-serif';
      ctx.fillText("\u6218\u573a\u5f85\u547d", cameraX + worldViewWidth() / 2, cameraY + worldViewHeight() / 2);
    }
    ctx.restore();
    drawBattleAtmosphere();
    renderedCameraRevision = cameraRevision;
    redrawRequested = false;
  }

  function frame(timestamp) {
    requestAnimationFrame(frame);
    const seconds = Math.max(0, (timestamp - lastFrame) / 1000);
    lastFrame = timestamp;
    if (desktopSuspended || (desktopBridge && document.hidden)) return;
    const dt = Math.min(seconds, 0.05);
    try {
      if (resizeRequested) resizeCanvas();
      const wasMoving = gameState === "playing" || (gameState === "ended" && (shake > 0 || effects.length || particles.length));
      if (gameState === "playing") elapsed += seconds;
      update(dt);
      if (wasMoving || redrawRequested || cameraRevision !== renderedCameraRevision) draw(dt, timestamp);
    } catch (error) {
      if (!renderErrorLogged) {
        renderErrorLogged = true;
        console.error("Battle frame failed", error);
      }
    }
  }

  function clearPointerInput() {
    clearHover();
    cancelCameraDrag();
    cancelMinimapDrag();
  }

  function handleGameKey(event) {
    if (event.ctrlKey || event.altKey || event.metaKey || event.isComposing || desktopSuspended) return;
    const escape = event.key === "Escape";
    if (escape || event.code === "KeyP" || event.key.toLowerCase() === "p") {
      if (event.repeat || (gameState !== "playing" && gameState !== "paused")) return;
      event.preventDefault();
      if (gameState === "paused") resumeGame();
      else if (!escape || !cancelPlacement()) pauseGame();
    } else if (keys[event.key] !== undefined && gameState === "playing") {
      deployPlayerUnit(factionById[playerFactionId].units[keys[event.key]].id);
    } else if (event.key === " " && gameState === "playing") {
      event.preventDefault();
      triggerSkill();
    }
  }

  function bindEvents() {
    refs.stage.addEventListener("contextmenu", (event) => event.preventDefault());
    refs.stage.addEventListener("auxclick", (event) => {
      if (event.button !== 0) event.preventDefault();
    });
    canvas.addEventListener("pointerdown", beginCameraDrag);
    canvas.addEventListener("pointermove", moveCameraDrag);
    canvas.addEventListener("pointerup", endCameraDrag);
    canvas.addEventListener("pointerleave", clearHover);
    canvas.addEventListener("wheel", zoomWithWheel, { passive: false });
    canvas.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      cancelPlacement();
    });
    canvas.addEventListener("auxclick", (event) => {
      if (event.button !== 0) event.preventDefault();
    });
    canvas.addEventListener("pointercancel", (event) => cancelCameraDrag(event.pointerId));
    canvas.addEventListener("lostpointercapture", (event) => {
      if (activePointers.has(event.pointerId) && !canvas.hasPointerCapture(event.pointerId)) cancelCameraDrag(event.pointerId);
    });
    refs.demolishButton.addEventListener("click", toggleDemolishMode);
    if (!("PointerEvent" in window)) {
      canvas.addEventListener("touchstart", beginTouchCamera, { passive: false });
      canvas.addEventListener("touchmove", moveTouchCamera, { passive: false });
      canvas.addEventListener("touchend", endTouchCamera, { passive: false });
      canvas.addEventListener("touchcancel", endTouchCamera, { passive: false });
    }
    refs.miniMap.addEventListener("pointerdown", beginMinimapDrag);
    refs.miniMap.addEventListener("pointermove", moveMinimapDrag);
    refs.miniMap.addEventListener("pointerup", endMinimapDrag);
    refs.miniMap.addEventListener("pointercancel", (event) => cancelMinimapDrag(event.pointerId));
    refs.miniMap.addEventListener("lostpointercapture", (event) => {
      if (miniMapPointerState.id === event.pointerId) miniMapPointerState.id = null;
    });
    refs.levelButton.addEventListener("click", upgradeBase);
    refs.deployButton.addEventListener("click", startGame);
    refs.playAgainButton.addEventListener("click", resetToStart);
    refs.pauseButton.addEventListener("click", () => {
      if (gameState === "playing") pauseGame();
      else if (gameState === "paused") resumeGame();
    });
    refs.resumeButton.addEventListener("click", resumeGame);
    refs.pauseRestartButton.addEventListener("click", resetToStart);
    refs.restartButton.addEventListener("click", () => {
      if (gameState === "playing" || gameState === "paused" || gameState === "ended") {
        resetToStart();
      }
    });
    refs.skillButton.addEventListener("click", triggerSkill);
    refs.minimapViewport.style.display = "block";
    document.querySelectorAll("[data-camera]").forEach((button) => {
      button.addEventListener("click", () => {
        if (!playerFactionId) return;
        if (button.dataset.camera === "base") centerCameraOn(factionById[playerFactionId].spawn);
        else if (button.dataset.camera === "center") centerCameraOn({ x: 0.5, y: 0.5 });
        else {
          const target = cores.filter((core) => core.active && core.faction !== playerFactionId)
            .sort((a, b) => distance(a, factionById[playerFactionId].spawn) - distance(b, factionById[playerFactionId].spawn))[0];
          if (target) centerCameraOn({ x: target.x / WORLD_WIDTH, y: target.y / WORLD_HEIGHT });
        }
      });
    });
    document.addEventListener("contextmenu", (event) => event.preventDefault());
    const controls = document.getElementById("controlGuide");
    document.querySelectorAll(".control-guide").forEach((guide) => guide.append(controls.content.cloneNode(true)));
    const soundButtons = document.querySelectorAll("[data-sound-toggle]");
    const toggleSound = () => {
      muted = !muted;
      const label = muted ? "\u6062\u590d\u58f0\u97f3" : "\u9759\u97f3";
      for (const button of soundButtons) {
        if (!button.isConnected) continue;
        button.innerHTML = `<i data-lucide="${muted ? "volume-x" : "volume-2"}"></i>`;
        button.setAttribute("aria-label", label);
        button.setAttribute("title", label);
        renderIcons(button);
      }
      if (!muted) tone(440, 0.06, "triangle", 0.02);
    };
    soundButtons.forEach((button) => button.addEventListener("click", toggleSound));
    refs.resetOrderButton.addEventListener("click", () => clearOrder(true));
    window.addEventListener("keydown", handleGameKey);
    const requestResize = () => { resizeRequested = true; };
    if ("ResizeObserver" in window) new ResizeObserver(requestResize).observe(refs.stage);
    window.addEventListener("resize", requestResize);
    window.addEventListener("blur", clearPointerInput);
    document.addEventListener("visibilitychange", () => {
      lastFrame = performance.now();
      if (document.hidden) {
        clearPointerInput();
        if (!desktopBridge && gameState === "playing") pauseGame();
      }
    });
    renderIcons();
    window.addEventListener("corebattle:desktop-ready", connectDesktop);
    connectDesktop();
  }

  initFactionInputs();
  selectFaction(selectedFactionId);
  selectDifficulty(selectedDifficultyId);
  bindEvents();
  resizeCanvas();
  draw(0);
  lastFrame = performance.now();
  requestAnimationFrame(frame);

  if (new URLSearchParams(window.location.search).has("debug")) {
    window.__coreBattle = {
      state: () => ({
        gameState, playerFactionId, difficulty: activeDifficultyId, level, houseCount, towerCount, mineCount, crisisLevel, battlePressure,
        resource, elapsed, population: playerPopulation(), populationCap: maxPopulation(),
        camera: {
          x: cameraX, y: cameraY, zoom: cameraZoom, revision: cameraRevision, renderedRevision: renderedCameraRevision,
          viewport: { ...viewport }
        },
        demolition: {
          mode: demolishMode,
          goldenCicada,
          clicks: goldenCicadaClicks,
          targetClicks: GOLDEN_CICADA_TOGGLE_TARGET
        },
        cores: cores.map((core) => ({ ...core })), units: units.map((unit) => ({ ...unit })),
        buildings: buildings.map((building) => ({ ...building })),
        resourceNodes: resourceNodes.map((node) => ({ ...node })),
        ai: Object.fromEntries(factions.map((faction) => [faction.id, {
          level: aiLevel(faction.id),
          maxHp: cores.find((core) => core.faction === faction.id)?.maxHp,
          economy: factionEconomy[faction.id],
          buildings: buildings.filter((building) => building.active && building.faction === faction.id).length,
          miners: units.filter((unit) => !unit.dead && unit.faction === faction.id && unit.isMiner).length
        }])),
        skills: Object.fromEntries(factions.map((faction) => [faction.id, faction.skill.charge]))
      }),
      damageCore: (faction, amount) => {
        const core = cores.find((entry) => entry.faction === faction);
        if (core) damageCore(core, amount);
      },
      attackCore: (faction, amount, sourceFaction) => {
        const core = cores.find((entry) => entry.faction === faction);
        if (core) damageCore(core, amount, sourceFaction ? { faction: sourceFaction } : null);
      },
      damageActor: (kind, id, amount, sourceFaction = "gang", hitPoint = null) => {
        const target = kind === "building" ? buildings.find((entry) => entry.id === id)
          : units.find((entry) => entry.id === id);
        if (target) dealDamage(target, amount, { faction: sourceFaction }, hitPoint);
      },
      demolishUnit: (unitId) => {
        const unit = units.find((entry) => String(entry.id) === String(unitId));
        return demolishUnit(unit);
      },
      setLevel: (value) => {
        level = clamp(Math.floor(value), 1, LEVEL_RULES.length);
        updateConsole(true);
      },
      setPopulationToCap: () => {
        const target = maxPopulation();
        let current = playerPopulation();
        let guard = 0;
        while (current < target && guard < 200) {
          const point = playerSpawnPoint();
          spawnUnit(playerFactionId, factionById[playerFactionId].units[0], point.x, point.y, true);
          const next = playerPopulation();
          if (next <= current) break;
          current = next;
          guard += 1;
        }
        updateConsole(true);
        return { population: playerPopulation(), cap: maxPopulation() };
      },
      placeBuilding: (type, x, y) => placeBuilding(type, x, y),
      addResourceNode: (x, y, amount = 1000, faction = "neutral") => {
        const node = { kind: "resource", id: `node-${uid++}`, x, y, amount, maxAmount: amount, faction, pulse: random(0, TAU) };
        resourceNodes.push(node);
        return node.id;
      },
      demolishBuilding: (buildingId, point = null) => {
        const building = buildings.find((entry) => entry.id === buildingId);
        return demolishBuilding(building, point);
      },
      demolishCore: (faction, point = null) => {
        const core = cores.find((entry) => entry.faction === faction);
        return demolishBuilding(core, point);
      },
      triggerDemolishToggle: (count = 1) => {
        for (let index = 0; index < count; index += 1) toggleDemolishMode();
        return { mode: demolishMode, goldenCicada, clicks: goldenCicadaClicks };
      },
      setGoldenCicada: (enabled) => {
        if (enabled) unlockGoldenCicada();
        else {
          goldenCicada = false;
          goldenCicadaClicks = 0;
          lastDemolishToggleAt = -Infinity;
          setDemolishMode(false);
          refs.demolishButton.innerHTML = `<i data-lucide="trash-2"></i><span>\u62c6\u9664</span>`;
          renderIcons(refs.demolishButton);
        }
        updateGoldenCicadaButton();
        return goldenCicada;
      },
      screenToWorld,
      worldToScreen,
      demolitionTargetAt,
      setCameraZoomAt,
      getCameraView: () => ({
        x: cameraX, y: cameraY, zoom: cameraZoom,
        width: worldViewWidth(), height: worldViewHeight(), screenWidth: width, screenHeight: height
      }),
      setDemolishMode,
      placeWall: (start, end) => {
        const beforeIds = new Set(buildings.map((building) => building.id));
        const ok = placeWall(start, end);
        const building = buildings.find((entry) => !beforeIds.has(entry.id)) || null;
        return { ok, building };
      },
      placeWallPoints: (points) => {
        const beforeIds = new Set(buildings.map((building) => building.id));
        const ok = placeWallPoints(points);
        const building = buildings.find((entry) => !beforeIds.has(entry.id)) || null;
        return { ok, building };
      },
      spawnUnit: (faction, unitId, x, y, options = {}) => {
        const factionEntry = factionById[faction];
        const unitDef = unitId === "miner" ? MINER_UNIT : factionEntry?.units.find((entry) => entry.id === unitId);
        if (!factionEntry || !unitDef) return null;
        const unit = spawnUnit(faction, unitDef, x, y, true);
        if (options.assignedTarget) unit.assignedTarget = { ...options.assignedTarget };
        if (options.target) unit.target = options.target;
        return unit.id;
      },
      clearBuildings: () => { buildings = []; houseCount = 0; towerCount = 0; mineCount = 0; },
      damageUnit: (unitId, amount) => {
        const unit = units.find((entry) => entry.id === unitId);
        if (unit) dealDamage(unit, amount, { faction: "gang" });
      },
      testThreat: (faction, sourceFaction) => {
        const core = cores.find((entry) => entry.faction === faction);
        if (core) registerAiThreat(faction, { faction: sourceFaction }, core);
      },
      chargeSkill: (faction, charge = 100) => {
        const entry = factionById[faction];
        if (entry) entry.skill.charge = charge;
      },
      economyTick: (dt = 0.1) => updateEconomy(dt),
      combatTick: (dt = 1 / 30) => {
        updateUnits(dt);
        updateShots(dt);
        updateCores(dt);
        updateBuildings(dt);
        updateEffects(dt);
      },
      aiTick: (dt = 0.25) => {
        aiBuildEconomy(dt);
        aiDeploy(dt);
        issueAiSquadOrders();
        updateMiners(dt);
        refreshAiFocus();
      },
      setFactionResources: (faction, amount) => { factionEconomy[faction] = amount; },
      buildingRules: () => ({
        world: { width: WORLD_WIDTH, height: WORLD_HEIGHT },
        zones: BUILD_ZONES,
        garrison: { ...BUILDING_GARRISON, respawn: GARRISON_RESPAWN },
        banner: { range: BANNER_BUFF_RANGE, attack: BANNER_ATTACK_BONUS, speed: BANNER_SPEED_BONUS, territoryRadius: TERRITORY_BANNER_RADIUS },
        territory: { initialRx: TERRITORY_INITIAL_RX, initialRy: TERRITORY_INITIAL_RY },
        control: { target: TERRITORY_CONTROL_TARGET, step: TERRITORY_CONTROL_STEP }
      }),
      canPlaceBuilding,
      canAiPlaceBuilding,
      invalidateTerritoryControl,
      debugTerritorySnapshot: () => ({
        snapshotKey: territorySnapshotKey,
        counts: { ...territorySnapshot.counts },
        occupied: territorySnapshot.occupied,
        shares: Object.fromEntries(factions.map((faction) => [faction.id, { ...(territorySnapshot.shares[faction.id] || {}) }])),
        activeBanners: buildings.filter((building) => building.active && building.type === "banner").length
      }),
      recordTerritoryOwnerAt: (x, y) => {
        const column = Math.floor(x / TERRITORY_CONTROL_STEP);
        const row = Math.floor(y / TERRITORY_CONTROL_STEP);
        return territoryAnalysis().ownerAt.get(`${column},${row}`) || null;
      },
      captureBanner: (buildingId, sourceFaction = "fur") => {
        const building = buildings.find((entry) => entry.id === buildingId && entry.active && entry.type === "banner");
        if (building) damageBuilding(building, Number.MAX_SAFE_INTEGER, { faction: sourceFaction });
        return building ? { faction: building.faction, hp: building.hp, active: building.active } : null;
      },
      refreshConsole: () => updateConsole(true),
      pauseSimulation: () => { if (gameState === "playing") gameState = "paused"; },
      resumeSimulation: () => { if (gameState === "paused") gameState = "playing"; },
      factionBonuses: (faction, x, y) => ({
        banner: bannerBonusAt(faction, x, y),
        attackMultiplier: bannerBonusAt(faction, x, y) ? 1 + BANNER_ATTACK_BONUS : 1,
        speedMultiplier: bannerBonusAt(faction, x, y) ? 1 + BANNER_SPEED_BONUS : 1
      }),
      territory: (faction) => territoryCircles(faction),
      insideTerritory,
      canExpandTerritoryAt,
      aiExpansionSpot,
      aiBannerSpot,
      territoryControl: (force = false) => {
        const control = territoryAnalysis(force);
        return {
          occupied: control.occupied,
          counts: { ...control.counts },
          leader: control.leader,
          target: TERRITORY_CONTROL_TARGET,
          shares: Object.fromEntries(factions.map((faction) => [faction.id, {
            share: control.shares[faction.id]?.share || 0,
            percent: territoryControlPercent(faction.id)
          }]))
        };
      },
      checkVictory,
      addBannerForTest: (factionId, x, y) => {
        const def = BUILDING_TYPES.banner;
        if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
        const building = {
          kind: "building", type: "banner", faction: factionId,
          id: `building-${uid++}`, x, y, radius: def.radius, hp: def.hp, maxHp: def.hp,
          active: true, hit: 0, attackClock: 0, bob: 0, population: def.population, capturePulse: 0
        };
        buildings.push(building);
        invalidateTerritoryControl();
        return building.id;
      },
      aiTactics: () => Object.fromEntries(factions.map((faction) => [faction.id, {
        focus: aiStrategies[faction.id]?.focus || null,
        threat: aiStrategies[faction.id]?.threat || null,
        squads: (aiStrategies[faction.id]?.squads || []).map((squad) => ({
          ...squad,
          members: aiSquadMembers(faction.id, squad.id).length
        }))
      }])),
      grantResources,
      centerCamera: (x, y) => centerCameraOn({ x, y })
    };
  }
})();
