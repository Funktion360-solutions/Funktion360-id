import { readFileSync } from 'node:fs';
const path = process.argv[2];
const status = Number(process.argv[3]);
const report = JSON.parse(readFileSync(path, 'utf8'));
const counts = report.metadata?.vulnerabilities;
if (!counts || ![0, 1].includes(status) || report.error ||
    !['moderate','high','critical'].every(key => Number.isInteger(counts[key]) && counts[key] >= 0)) {
  throw new Error('Audit report unavailable or invalid');
}
if (counts.high || counts.critical) throw new Error('Blocking severity found');
const advisories = Object.values(report.advisories || {});
if (counts.moderate && !advisories.length) throw new Error('Moderate advisory details missing');
if (status !== (counts.moderate > 0 ? 1 : 0)) throw new Error('Unexpected audit exit status');
console.log(JSON.stringify({ counts, advisories: advisories.map(a => ({
  id: a.id, severity: a.severity, title: a.title, module: a.module_name,
  vulnerable: a.vulnerable_versions, patched: a.patched_versions, url: a.url,
  paths: a.findings?.flatMap(f => f.paths || [])
})) }, null, 2));
