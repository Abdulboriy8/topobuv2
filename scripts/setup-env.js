import { existsSync, copyFileSync, readFileSync, appendFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const targets = [
  { example: join(root, 'backend', '.env.example'), real: join(root, 'backend', '.env') },
  { example: join(root, 'frontend', '.env.example'), real: join(root, 'frontend', '.env') },
];

function parseKeys(content) {
  const keys = new Set();
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) keys.add(trimmed.slice(0, eq));
  }
  return keys;
}

for (const { example, real } of targets) {
  if (!existsSync(example)) continue;
  const label = real.replace(root + '/', '');

  if (!existsSync(real)) {
    copyFileSync(example, real);
    console.log(`\u2713 ${label} yaratildi (.env.example asosida).`);
    continue;
  }

  // .env already exists (e.g. from an earlier `npm run setup`) — don't touch
  // values the person may have already customized, but DO add any new keys
  // that were added to .env.example since then (like ADMIN_EMAIL), so
  // features added later don't silently stay unconfigured.
  const existingContent = readFileSync(real, 'utf-8');
  const existingKeys = parseKeys(existingContent);
  const exampleLines = readFileSync(example, 'utf-8').split('\n');

  const missingBlock = [];
  for (const line of exampleLines) {
    const trimmed = line.trim();
    const eq = trimmed.indexOf('=');
    if (eq > 0 && !trimmed.startsWith('#')) {
      const key = trimmed.slice(0, eq);
      if (!existingKeys.has(key)) missingBlock.push(line);
    } else if (missingBlock.length && trimmed.startsWith('#')) {
      // keep the comment line directly above a missing key for context
      missingBlock.push(line);
    }
  }

  if (missingBlock.length) {
    appendFileSync(real, `\n# --- avtomatik qo'shildi: npm run setup (${new Date().toISOString().slice(0, 10)}) ---\n` + missingBlock.join('\n') + '\n');
    console.log(`\u2713 ${label} yangilandi — yetishmayotgan sozlamalar qo'shildi.`);
  } else {
    console.log(`\u2713 ${label} allaqachon to'liq, o'tkazib yuborildi.`);
  }
}

console.log(
  "\nEslatma: backend/.env faylini oching va JWT_SECRET qiymatini o'zgartiring:\n" +
    "  node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\"\n"
);
