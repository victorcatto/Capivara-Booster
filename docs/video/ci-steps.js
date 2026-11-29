const { execSync } = require('child_process');
const runId = execSync("gh run list --repo victorcatto/Capivara-Booster --workflow \"Build & Validate Rust (Tauri v2)\" --limit 1 --json databaseId | node -e \"let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{console.log(JSON.parse(d)[0].databaseId);})\")".trim();
const raw = execSync("gh api repos/victorcatto/Capivara-Booster/actions/runs/" + runId + "/jobs", { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, shell: true });
const jobs = JSON.parse(raw).jobs;
for (const job of jobs) {
  console.log(job.name + ' => ' + job.conclusion);
  if (job.conclusion !== 'success' && job.conclusion !== 'skipped') console.log('  ', job.name, '=>', job.conclusion);
}
