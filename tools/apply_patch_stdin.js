const { spawnSync } = require('child_process');
const chunks = [];
process.stdin.on('data', (chunk) => chunks.push(chunk));
process.stdin.on('end', () => {
  const patch = Buffer.concat(chunks).toString('utf8');
  const result = spawnSync(
    'C:\\Program Files\\WindowsApps\\OpenAI.Codex_26.1123.12123.0_x64__2p2nqsd0c76g0\\app\\resources\\codex.exe',
    ['--codex-run-as-apply-patch', patch],
    { stdio: 'inherit' }
  );
  process.exit(result.status ?? 1);
});
