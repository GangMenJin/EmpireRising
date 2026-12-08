const fs = require("fs");

const edit = (name, entries) => {
  let source = fs.readFileSync(name, "utf8");
  for (const [label, from, to] of entries) {
    if (!source.includes(from)) throw new Error(`${name} missing ${label}: ${from}`);
    source = source.split(from).join(to);
  }
  fs.writeFileSync(name, source, "utf8");
};

let html = fs.readFileSync("docs/play/index.html", "utf8");

const htmlEntries = [
  ["title", "<title>?????</title>", "<title>\\u809b\\u95e8\\u7d27\\u5927\\u6218</title>"],
  ["brand", "<h1>?????</h1>", "<h1>\\u809b\\u95e8\\u7d27\\u5927\\u6218</h1>"],
  ["phase", "<span id=\"phaseLabel\">???</span>", "<span id=\"phaseLabel\">\\u5907\\u6218\\u4e2d</span>"],
  ["mute", "<button class=\"icon-button\" id=\"muteButton\" type=\"button\" aria-label=\"??\" title=\"??\">", "<button class=\"icon-button\" id=\"muteButton\" type=\"button\" aria-label=\"\\u9759\\u97f3\" title=\"\\u9759\\u97f3\">"],
  ["pause", "<button class=\"icon-button\" id=\"pauseButton\" type=\"button\" aria-label=\"??\" title=\"??\">", "<button class=\"icon-button\" id=\"pauseButton\" type=\"button\" aria-label=\"\\u6682\\u505c\" title=\"\\u6682\\u505c\">"],
  ["restart", "<button class=\"icon-button\" id=\"restartButton\" type=\"button\" aria-label=\"????\" title=\"????\">", "<button class=\"icon-button\" id=\"restartButton\" type=\"button\" aria-label=\"\\u91cd\\u65b0\\u5f00\\u59cb\" title=\"\\u91cd\\u65b0\\u5f00\\u59cb\">"],
  ["canvas", "aria-label=\"??????\"></canvas>", "aria-label=\"\\u4e09\\u65b9\\u5b9e\\u65f6\\u6218\\u573a\"></canvas>"],
  ["rail", "aria-label=\"??????\"></section>", "aria-label=\"\\u9635\\u8425\\u6838\\u5fc3\\u72b6\\u6001\"></section>"],
  ["order label", "<span><small>????</small><strong id=\"orderValue\">????</strong></span>", "<span><small>\\u5f53\\u524d\\u6307\\u4ee4</small><strong id=\"orderValue\">\\u81ea\\u7531\\u8fce\\u6218</strong></span>"],
  ["order reset", "aria-label=\"??????\" title=\"??????\"", "aria-label=\"\\u6e05\\u9664\\u6218\\u672f\\u6307\\u4ee4\" title=\"\\u6e05\\u9664\\u6218\\u672f\\u6307\\u4ee4\""],
  ["deck", "aria-label=\"?????\"", "aria-label=\"\\u4f5c\\u6218\\u63a7\\u5236\\u53f0\""],
  ["resource", "<span><small>??</small><strong id=\"resourceValue\">0</strong></span>", "<span><small>\\u519b\\u5907</small><strong id=\"resourceValue\">0</strong></span>"],
  ["army", "<span>????</span>\n          <small id=\"playerFactionLabel\">???</small>", "<span>\\u6218\\u7ebf\\u7f16\\u961f</span>\n          <small id=\"playerFactionLabel\">\\u672a\\u9009\\u62e9</small>"],
  ["skill label", "<span>????</span>\n          <small id=\"skillReadyLabel\">???</small>", "<span>\\u9635\\u8425\\u7edd\\u6280</span>\n          <small id=\"skillReadyLabel\">\\u5145\\u80fd\\u4e2d</small>"],
  ["skill name", "<strong id=\"skillName\">????</strong>", "<strong id=\"skillName\">\\u9009\\u62e9\\u9635\\u8425</strong>"],
  ["skill desc", "<small id=\"skillDescription\">?????????</small>", "<small id=\"skillDescription\">\\u7edd\\u6280\\u5c06\\u5728\\u6218\\u573a\\u4e0a\\u751f\\u6548</small>"],
  ["start title", "<h2 id=\"startTitle\">?????</h2>", "<h2 id=\"startTitle\">\\u809b\\u95e8\\u7d27\\u5927\\u6218</h2>"],
  ["start copy", "<p>?????????????????????</p>", "<p>\\u4e09\\u65b9\\u540c\\u65f6\\u5f00\\u6218\\u3002\\u5b88\\u4f4f\\u6838\\u5fc3\\uff0c\\u51fb\\u7a7f\\u53e6\\u5916\\u4e24\\u5ea7\\u5821\\u5792\\u3002</p>"],
  ["selected faction", "<span><small>????</small><strong id=\"selectedFactionName\">???</strong></span>", "<span><small>\\u51fa\\u6218\\u9635\\u8425</small><strong id=\"selectedFactionName\">\\u809b\\u95e8\\u7d27</strong></span>"],
  ["selected skill", "<span><small>??</small><strong id=\"selectedSkillName\">????</strong></span>", "<span><small>\\u7edd\\u6280</small><strong id=\"selectedSkillName\">\\u94c1\\u5e55\\u964d\\u4e34</strong></span>"],
  ["deploy", "<span>????</span>\n            <i data-lucide=\"chevrons-right\"></i>", "<span>\\u8fdb\\u5165\\u6218\\u573a</span>\n            <i data-lucide=\"chevrons-right\"></i>"],
  ["pause title", "<h2 id=\"pauseTitle\">????</h2>", "<h2 id=\"pauseTitle\">\\u6218\\u573a\\u6682\\u505c</h2>"],
  ["pause copy", "<p>????????</p>", "<p>\\u4e09\\u65b9\\u6218\\u7ebf\\u5df2\\u51bb\\u7ed3\\u3002</p>"],
  ["resume", "<i data-lucide=\"play\"></i><span>????</span>", "<i data-lucide=\"play\"></i><span>\\u7ee7\\u7eed\\u6218\\u6597</span>"],
  ["pause return", "<button class=\"text-button\" id=\"pauseRestartButton\" type=\"button\">??????</button>", "<button class=\"text-button\" id=\"pauseRestartButton\" type=\"button\">\\u8fd4\\u56de\\u9635\\u8425\\u9009\\u62e9</button>"],
  ["end title", "<h2 id=\"endTitle\">????</h2>", "<h2 id=\"endTitle\">\\u8fb9\\u533a\\u5931\\u5b88</h2>"],
  ["end copy", "<p id=\"endMessage\">???????</p>", "<p id=\"endMessage\">\\u6838\\u5fc3\\u5df2\\u88ab\\u6467\\u6bc1\\u3002</p>"],
  ["kills", "<div><small>??</small><strong id=\"statKills\">0</strong></div>", "<div><small>\\u51fb\\u5012</small><strong id=\"statKills\">0</strong></div>"],
  ["deployments", "<div><small>??</small><strong id=\"statDeployments\">0</strong></div>", "<div><small>\\u6d3e\\u5175</small><strong id=\"statDeployments\">0</strong></div>"],
  ["damage", "<div><small>??</small><strong id=\"statDamage\">0</strong></div>", "<div><small>\\u4f24\\u5bb3</small><strong id=\"statDamage\">0</strong></div>"],
  ["time", "<div><small>??</small><strong id=\"statTime\">00:00</strong></div>", "<div><small>\\u7528\\u65f6</small><strong id=\"statTime\">00:00</strong></div>"],
  ["again", "<span>????</span>\n          <i data-lucide=\"rotate-ccw\"></i>", "<span>\\u518d\\u6218\\u4e00\\u573a</span>\n          <i data-lucide=\"rotate-ccw\"></i>"]
];
for (const [label, from, to] of htmlEntries) {
  if (html.includes(to)) continue;
  const escapedTo = to.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => `\\u${hex}`);
  if (html.includes(escapedTo)) continue;
  const entityTo = escapedTo.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => `&#x${hex.toUpperCase()};`);
  if (html.includes(entityTo)) continue;
  if (!html.includes(from)) throw new Error(`index.html missing ${label}: ${from}`);
  html = html.split(from).join(escapedTo);
}
html = html.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => `&#x${hex.toUpperCase()};`);
fs.writeFileSync("docs/play/index.html", html, "utf8");

let game = fs.readFileSync("docs/play/game.js", "utf8");

const gameEntries = [
  ["gang name", "id: \"gang\", name: \"???\"", "id: \"gang\", name: \"\\u809b\\u95e8\\u7d27\""],
  ["gang trait", "english: \"IRONHOLD\", color: COLORS.gang.main,\n      trait: \"?? ? ??\", motto: \"??????????\"", "english: \"IRONHOLD\", color: COLORS.gang.main,\n      trait: \"\\u94c1\\u58c1 \\u00b7 \\u53cd\\u51fb\", motto: \"\\u8d8a\\u538b\\u8d8a\\u7d27\\uff0c\\u5bf8\\u571f\\u4e0d\\u8ba9\\u3002\""],
  ["gang skill", "skillIcon: \"shield-check\", skillName: \"????\", skillShort: \"8 ????????\",\n      skillDescription: \"????????????????\"", "skillIcon: \"shield-check\", skillName: \"\\u94c1\\u5e55\\u964d\\u4e34\", skillShort: \"8 \\u79d2\\u62a4\\u76fe\\u4e0e\\u8346\\u68d8\\u53cd\\u4f24\",\n      skillDescription: \"\\u5168\\u519b\\u83b7\\u5f97\\u62a4\\u76fe\\uff0c\\u5e76\\u53cd\\u5f39\\u8fd1\\u8ddd\\u79bb\\u4f24\\u5bb3\\u3002\""],
  ["wall", "id: \"wall\", name: \"???\", icon: \"shield\"", "id: \"wall\", name: \"\\u94c1\\u58c1\\u536b\", icon: \"shield\""],
  ["wall role", "scale: 0.88, role: \"????\" }", "scale: 0.88, role: \"\\u53cd\\u4f24\\u91cd\\u7532\" }"],
  ["breaker", "id: \"breaker\", name: \"???\", icon: \"axe\"", "id: \"breaker\", name: \"\\u7834\\u95e8\\u9524\", icon: \"axe\""],
  ["breaker role", "scale: 0.9, role: \"????\" }", "scale: 0.9, role: \"\\u91cd\\u51fb\\u7834\\u9635\" }"],
  ["shot", "id: \"shot\", name: \"???\", icon: \"crosshair\"", "id: \"shot\", name: \"\\u788e\\u9aa8\\u5f29\", icon: \"crosshair\""],
  ["shot role", "scale: 0.77, projectile: true, role: \"????\" }", "scale: 0.77, projectile: true, role: \"\\u7a7f\\u523a\\u8fdc\\u7a0b\" }"],
  ["warden", "id: \"warden\", name: \"???\", icon: \"link\"", "id: \"warden\", name: \"\\u9501\\u94fe\\u957f\", icon: \"link\""],
  ["warden role", "scale: 1.04, role: \"????\" }", "scale: 1.04, role: \"\\u6218\\u7ebf\\u6838\\u5fc3\" }"],
  ["fur trait", "english: \"WILDPACT\", color: COLORS.fur.main,\n      trait: \"?? ? ??\", motto: \"??????????\"", "english: \"WILDPACT\", color: COLORS.fur.main,\n      trait: \"\\u517d\\u7fa4 \\u00b7 \\u8fc5\\u6377\", motto: \"\\u547c\\u5578\\u6210\\u519b\\uff0c\\u7fa4\\u8d77\\u800c\\u653b\\u3002\""],
  ["fur skill", "skillIcon: \"paw-print\", skillName: \"????\", skillShort: \"?? 8 ?????\",\n      skillDescription: \"????????????????\"", "skillIcon: \"paw-print\", skillName: \"\\u4e07\\u517d\\u5954\\u817e\", skillShort: \"\\u53ec\\u5524 8 \\u53ea\\u8fc5\\u6377\\u7360\\u517d\",\n      skillDescription: \"\\u7acb\\u523b\\u53ec\\u5524\\u8fc5\\u6377\\u517d\\u7fa4\\uff0c\\u51b2\\u6563\\u654c\\u65b9\\u9635\\u7ebf\\u3002\""],
  ["scout", "id: \"scout\", name: \"???\", icon: \"footprints\"", "id: \"scout\", name: \"\\u5de1\\u6797\\u5ba2\", icon: \"footprints\""],
  ["scout role", "scale: 0.71, role: \"????\" }", "scale: 0.71, role: \"\\u6781\\u901f\\u9a9a\\u6270\" }"],
  ["claw", "id: \"claw\", name: \"???\", icon: \"claw\"", "id: \"claw\", name: \"\\u5229\\u722a\\u536b\", icon: \"claw\""],
  ["claw role", "scale: 0.84, role: \"????\" }", "scale: 0.84, role: \"\\u8fd1\\u6218\\u7a81\\u51fb\" }"],
  ["howler", "id: \"howler\", name: \"???\", icon: \"wind\"", "id: \"howler\", name: \"\\u568e\\u98ce\\u624b\", icon: \"wind\""],
  ["howler role", "scale: 0.78, projectile: true, role: \"????\" }", "scale: 0.78, projectile: true, role: \"\\u98ce\\u5203\\u5c04\\u624b\" }"],
  ["thanos trait", "english: \"VOID LEGION\", color: COLORS.thanos.main,\n      trait: \"?? ? ??\", motto: \"?????????\"", "english: \"VOID LEGION\", color: COLORS.thanos.main,\n      trait: \"\\u865a\\u7a7a \\u00b7 \\u538b\\u5236\", motto: \"\\u6218\\u573a\\u5f52\\u4e8e\\u4e00\\u5ff5\\u4e4b\\u95f4\\u3002\""],
  ["thanos skill", "skillIcon: \"orbit\", skillName: \"????\", skillShort: \"???????????\",\n      skillDescription: \"?????????????????\"", "skillIcon: \"orbit\", skillName: \"\\u865a\\u65e0\\u4e4b\\u63e1\", skillShort: \"\\u91cd\\u521b\\u6240\\u6709\\u654c\\u65b9\\u6838\\u5fc3\\u4e0e\\u5916\\u519b\",\n      skillDescription: \"\\u91ca\\u653e\\u865a\\u7a7a\\u51b2\\u51fb\\uff0c\\u524a\\u5f31\\u654c\\u519b\\u5e76\\u8f70\\u51fb\\u6838\\u5fc3\\u3002\""],
  ["acolyte", "id: \"acolyte\", name: \"???\", icon: \"eye\"", "id: \"acolyte\", name: \"\\u865a\\u5f71\\u536b\", icon: \"eye\""],
  ["acolyte role", "scale: 0.75, role: \"????\" }", "scale: 0.75, role: \"\\u8fdc\\u7a0b\\u538b\\u5236\" }"],
  ["golem", "id: \"golem\", name: \"???\", icon: \"hexagon\"", "id: \"golem\", name: \"\\u7a7a\\u6d1e\\u50cf\", icon: \"hexagon\""],
  ["golem role", "scale: 1.03, role: \"?????\" }", "scale: 1.03, role: \"\\u9ad8\\u62a4\\u7532\\u63a8\\u8fdb\" }"],
  ["caster", "id: \"caster\", name: \"???\", icon: \"sparkles\"", "id: \"caster\", name: \"\\u8680\\u754c\\u5e08\", icon: \"sparkles\""],
  ["caster role", "scale: 0.79, projectile: true, role: \"????\" }", "scale: 0.79, projectile: true, role: \"\\u9ad8\\u4f24\\u6cd5\\u7403\" }"],
  ["titan role", "id: \"titan\", name: \"???\", icon: \"gem\", cost: 67, hp: 270, armor: 6, speed: 25, damage: 34, range: 41, cooldown: 1.3, scale: 1.12, role: \"????\"", "id: \"titan\", name: \"\\u6cf0\\u5766\\u4f7f\", icon: \"gem\", cost: 67, hp: 270, armor: 6, speed: 25, damage: 34, range: 41, cooldown: 1.3, scale: 1.12, role: \"\\u6838\\u5fc3\\u653b\\u575a\""],
  ["phase playing", "refs.phaseLabel.textContent = \"?????\";", "refs.phaseLabel.textContent = \"\\u4e09\\u65b9\\u4ea4\\u6218\\u4e2d\";"],
  ["announce start", "announce(\"????\", 1200);", "announce(\"\\u4e09\\u65b9\\u5f00\\u6218\", 1200);"],
  ["countdown", "countdown(\"??\")", "countdown(\"\\u5f00\\u6218\")"],
  ["phase start", "refs.phaseLabel.textContent = \"???\";", "refs.phaseLabel.textContent = \"\\u5907\\u6218\\u4e2d\";"],
  ["feed spawn", "${faction.name} ??? <b>${choice.name}</b>", "${faction.name} \\u6d3e\\u51fa\\u4e86 <b>${choice.name}</b>"],
  ["not enough", "`???????? ${Math.ceil(unit.cost - resource)}`", "`\\u519b\\u5907\\u4e0d\\u8db3\\uff0c\\u8fd8\\u9700\\u8981 ${Math.ceil(unit.cost - resource)}`"],
  ["feed kill", "${factionById[killer.faction].name} ?? ${factionById[unit.faction].name} ??", "${factionById[killer.faction].name} \\u51fb\\u5012 ${factionById[unit.faction].name} \\u5355\\u4f4d"],
  ["core lost feed", "`<b>${faction.name} ????</b>`", "`<b>${faction.name} \\u6838\\u5fc3\\u5931\\u5b88</b>`"],
  ["core lost callout", "`${faction.name} ????`", "`${faction.name} \\u6838\\u5fc3\\u6467\\u6bc1`"],
  ["win title", "playerWon ? \"????\" : winner ? `${factionById[winner].name} ??` : \"????\"", "playerWon ? \"\\u6218\\u573a\\u5f52\\u4f60\" : winner ? `${factionById[winner].name} \\u83b7\\u80dc` : \"\\u6838\\u5fc3\\u5931\\u5b88\""],
  ["win copy", "? \"??????????????????????\"", "? \"\\u53e6\\u5916\\u4e24\\u5ea7\\u6838\\u5fc3\\u5df2\\u88ab\\u51fb\\u7a7f\\uff0c\\u4e09\\u65b9\\u6218\\u573a\\u53ea\\u5269\\u4f60\\u7684\\u65d7\\u5e1c\\u3002\""],
  ["lose copy", "winner ? `${factionById[winner].name} ???????????????` : \"????????????\"", "winner ? `${factionById[winner].name} \\u5b88\\u4f4f\\u4e86\\u6838\\u5fc3\\uff0c\\u52a0\\u5165\\u4e0b\\u4e00\\u573a\\u6218\\u6597\\u5427\\u3002` : \"\\u4f60\\u7684\\u6838\\u5fc3\\u5728\\u6df7\\u6218\\u4e2d\\u5012\\u4e0b\\u4e86\\u3002\""],
  ["charge toast", "`??????${Math.floor(skillCharge)}%`", "`\\u7edd\\u6280\\u5145\\u80fd\\u4e2d\\uff1a${Math.floor(skillCharge)}%`"],
  ["iron curtain", "effects.push({ type: \"shield\", x: ownCore.x, y: ownCore.y, life: 2.2, maxLife: 2.2, faction: \"gang\" });\n      announce(\"????\", 1500);\n      addFeed(\"??? ???? <b>????</b>\");", "effects.push({ type: \"shield\", x: ownCore.x, y: ownCore.y, life: 2.2, maxLife: 2.2, faction: \"gang\" });\n      announce(\"\\u94c1\\u5e55\\u964d\\u4e34\", 1500);\n      addFeed(\"\\u809b\\u95e8\\u7d27 \\u5168\\u519b\\u83b7\\u5f97 <b>\\u94c1\\u58c1\\u62a4\\u76fe</b>\");"],
  ["beastling", "id: \"beastling\", name: \"??\"", "id: \"beastling\", name: \"\\u7360\\u517d\""],
  ["beastling role", "role: \"??\" }", "role: \"\\u517d\\u7fa4\" }"],
  ["stampede", "effects.push({ type: \"call\", x: width * 0.72, y: height * 0.70, life: 1.8, maxLife: 1.8, faction: \"fur\" });\n      announce(\"????\", 1500);\n      addFeed(\"??? ??? <b>????</b>\");", "effects.push({ type: \"call\", x: width * 0.72, y: height * 0.70, life: 1.8, maxLife: 1.8, faction: \"fur\" });\n      announce(\"\\u4e07\\u517d\\u5954\\u817e\", 1500);\n      addFeed(\"\\u626b\\u798f\\u745e \\u53ec\\u6765\\u4e86 <b>\\u4e07\\u517d\\u5954\\u88ad</b>\");"],
  ["void grip", "effects.push({ type: \"void\", x: width / 2, y: height / 2, life: 2.2, maxLife: 2.2, faction: \"thanos\" });\n      announce(\"????\", 1500);\n      addFeed(\"?? ??? <b>????</b>\");", "effects.push({ type: \"void\", x: width / 2, y: height / 2, life: 2.2, maxLife: 2.2, faction: \"thanos\" });\n      announce(\"\\u865a\\u65e0\\u4e4b\\u63e1\", 1500);\n      addFeed(\"\\u706d\\u9738 \\u91ca\\u653e\\u4e86 <b>\\u865a\\u65e0\\u51b2\\u51fb</b>\");"],
  ["ai fur feed", "for (let i = 0; i < 5; i += 1) spawnUnit(\"fur\", faction.units[0], width * faction.spawn.x, height * faction.spawn.y, true);\n          addFeed(\"??? ?? <b>????</b>\");", "for (let i = 0; i < 5; i += 1) spawnUnit(\"fur\", faction.units[0], width * faction.spawn.x, height * faction.spawn.y, true);\n          addFeed(\"\\u626b\\u798f\\u745e \\u517d\\u7fa4 <b>\\u518d\\u6b21\\u51fa\\u52a8</b>\");"],
  ["ai thanos feed", "addFeed(\"?? ????? <b>????</b>\");", "addFeed(\"\\u706d\\u9738 \\u5bf9\\u6838\\u5fc3\\u53d1\\u52a8 <b>\\u865a\\u7a7a\\u8f70\\u51fb</b>\");"],
  ["ai gang feed", "units.filter((unit) => unit.faction === \"gang\").forEach((unit) => { unit.shield = 30; });\n          addFeed(\"??? ?? <b>????</b>\");", "units.filter((unit) => unit.faction === \"gang\").forEach((unit) => { unit.shield = 30; });\n          addFeed(\"\\u809b\\u95e8\\u7d27 \\u6218\\u7ebf <b>\\u518d\\u6b21\\u52a0\\u56fa</b>\");"],
  ["order marker", "`?? ${factionById[order.faction].name} ??`", "`\\u7a81\\u88ad ${factionById[order.faction].name} \\u6838\\u5fc3`"],
  ["order empty", "refs.orderValue.textContent = \"????\";", "refs.orderValue.textContent = \"\\u81ea\\u7531\\u8fce\\u6218\";"],
  ["order cleared", "if (showMessage && gameState === \"playing\") showToast(\"???????\");", "if (showMessage && gameState === \"playing\") showToast(\"\\u5df2\\u6062\\u590d\\u81ea\\u7531\\u8fce\\u6218\");"],
  ["order selected", "clearOrder(false);\n      showToast(\"???????\");", "clearOrder(false);\n      showToast(\"\\u5df2\\u9009\\u62e9\\u81ea\\u7531\\u8fce\\u6218\");"],
  ["order target", "`?????${factionById[order.faction].name} ??`", "`\\u6218\\u672f\\u76ee\\u6807\\uff1a${factionById[order.faction].name} \\u6838\\u5fc3`"],
  ["skill state", "ready ? \"????\" : \"???\"", "ready ? \"\\u53ef\\u4ee5\\u91ca\\u653e\" : \"\\u5145\\u80fd\\u4e2d\""],
  ["phase leader", "leader.faction === playerFactionId ? \"????\" : \"?????\"", "leader.faction === playerFactionId ? \"\\u6211\\u65b9\\u4f18\\u52bf\" : \"\\u4e09\\u65b9\\u4ea4\\u6218\\u4e2d\""],
  ["role chars", "unit.role === \"????\" || unit.role === \"????\"", "unit.role === \"\\u53cd\\u4f24\\u91cd\\u7532\" || unit.role === \"\\u6218\\u7ebf\\u6838\\u5fc3\""],
  ["order fill", "ctx.fillText(\"????\", target.x", "ctx.fillText(\"\\u6218\\u672f\\u76ee\\u6807\", target.x"],
  ["stage idle", "ctx.fillText(\"????\", width / 2", "ctx.fillText(\"\\u6218\\u573a\\u5f85\\u547d\", width / 2"],
  ["mute label", "muted ? \"????\" : \"??\"", "muted ? \"\\u6253\\u5f00\\u58f0\\u97f3\" : \"\\u9759\\u97f3\""],
  ["mute title", "muted ? \"????\" : \"??\"", "muted ? \"\\u6253\\u5f00\\u58f0\\u97f3\" : \"\\u9759\\u97f3\""]
];
for (const [label, from, to] of gameEntries) {
  if (game.includes(to)) continue;
  if (!game.includes(from)) throw new Error(`game.js missing ${label}: ${from}`);
  game = game.split(from).join(to);
}
fs.writeFileSync("docs/play/game.js", game, "utf8");

console.log("Text restored.");
