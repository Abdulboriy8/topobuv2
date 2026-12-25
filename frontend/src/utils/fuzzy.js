// Xatoga chidamli qidiruv: "krasovka" → "krossovka", "ботинки" → "botinka" kabi.
const CYR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ц:'ts',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'i',ь:'',э:'e',ю:'yu',я:'ya',ў:'o',қ:'q',ғ:'g',ҳ:'h' };

export function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[\u0400-\u04ff]/g, (c) => CYR[c] ?? c)
    .replace(/[‘’ʻʼ`']/g, '')
    .replace(/(.)\1+/g, '$1') // "krossovka" va "krosovka" bir xil
    .replace(/[^a-z0-9 ]+/g, ' ')
    .trim();
}

function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

// 0 — mos emas; qanchalik katta bo'lsa, shunchalik mos.
export function score(query, haystack) {
  const q = norm(query);
  if (!q) return 1;
  const h = norm(haystack);
  if (h.includes(q)) return 10;
  const words = h.split(' ');
  let total = 0;
  for (const qw of q.split(' ')) {
    let best = 0;
    for (const w of words) {
      if (w.startsWith(qw) || (qw.startsWith(w) && w.length > 3)) best = Math.max(best, 3);
      else if (qw.length >= 4 && lev(qw, w.slice(0, qw.length + 1)) <= (qw.length > 6 ? 2 : 1)) best = Math.max(best, 2);
    }
    if (!best) return 0;
    total += best;
  }
  return total;
}
