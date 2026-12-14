// Tideglass Cove — make.fun entry packager (Node 22, standard library only).
import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function collectRefusals(dir: string, limitCaps: DossierCaps): string[] {
  const issues: string[] = [];
  const fmt = (v: number): string => v.toLocaleString('en-US');
  const isDir = (p: string): boolean => {
    try {
      return lstatSync(p).isDirectory();
    } catch {
      return false;
    }
  };
  const readEntries = (p: string, label: string) => {
    try {
      return readdirSync(p, { withFileTypes: true });
    } catch {
      issues.push(`dossier: ${label} cannot be read`);
      return [];
    }
  };

  const gameDir = join(dir, 'game');
  const maxFiles = limitCaps.game_max_files ?? Infinity;
  const maxBytes = limitCaps.game_max_bytes ?? Infinity;
  const maxPathBytes = limitCaps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;

  if (!isDir(gameDir)) {
    issues.push('dossier: game/ is missing or not a directory');
  } else {
    const files: { path: string; bytes: number }[] = [];
    const dirs: string[] = [];
    let count = 0;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const curDir = rel === '' ? gameDir : join(gameDir, rel);
      for (const entry of readEntries(curDir, rel === '' ? 'game/' : `game/${rel}/`)) {
        const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
        const pathLen = Buffer.byteLength(relPath, 'utf8');
        if (pathLen > maxPathBytes) {
          issues.push(`dossier cap: game/${relPath} path is ${fmt(pathLen)} bytes (max ${fmt(maxPathBytes)})`);
        }
        count++;
        const st = lstatSync(join(gameDir, relPath));
        if (st.isDirectory()) {
          dirs.push(relPath);
          stack.push(relPath);
        } else if (st.isFile()) {
          files.push({ path: relPath, bytes: st.size });
        } else {
          issues.push(`dossier: game/${relPath} must be a regular file or directory`);
        }
      }
    }
    if (count > maxFiles) {
      issues.push(`dossier cap: game/ has ${fmt(count)} entries (max ${fmt(maxFiles)})`);
    }
    const totalBytes = files.reduce((acc, f) => acc + f.bytes, 0);
    if (totalBytes > maxBytes) {
      issues.push(`dossier cap: game/ totals ${fmt(totalBytes)} bytes (max ${fmt(maxBytes)})`);
    }
    const indexFile = files.find((f) => f.path === 'index.html');
    if (dirs.includes('index.html')) {
      issues.push('dossier: game/index.html is a directory');
    } else if (!indexFile) {
      issues.push('dossier: game/index.html is missing');
    } else if (indexFile.bytes > INDEX_HTML_MAX_BYTES) {
      issues.push(`dossier cap: game/index.html is ${fmt(indexFile.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(limitCaps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(limitCaps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    issues.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const shots = readEntries(shotsDir, 'screenshots/')
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) issues.push('dossier: screenshots/ has no images');
    if (shots.length > maxShots) issues.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${fmt(maxShots)})`);
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const fullPath = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        issues.push(`dossier: screenshots/${name} has an invalid filename`);
      }
      const size = lstatSync(fullPath).size;
      if (size > maxShotBytes) {
        issues.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      }
      const header = Buffer.alloc(8);
      const fd = openSync(fullPath, 'r');
      try {
        readSync(fd, header, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const isPng = header.equals(pngHeader);
      const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
      if (!isPng && !isJpeg) {
        issues.push(`dossier: screenshots/${name} must be a valid PNG or JPEG`);
      }
    }
  }
  return issues;
}

function formatRefusal(dir: string, limitCaps: DossierCaps, err: DossierError): string {
  let reasons: string[] = [];
  try {
    reasons = collectRefusals(dir, limitCaps);
  } catch {
    // Fallback to DossierError message alone if filesystem inspection fails.
  }
  if (reasons.length === 0) {
    return `main.ts: refused dossier (${err.message})`;
  }
  return [
    `main.ts: dossier refused (${reasons.length} issue${reasons.length === 1 ? '' : 's'}):`,
    ...reasons.map((r) => `  - ${r}`),
    `DossierError${err.limit ? ` [${err.limit}]` : ''}: ${err.message}`,
  ].join('\n');
}

mkdirSync(outDir, { recursive: true });
cpSync(join(rootDir, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(rootDir, 'screenshots'))) {
  cpSync(join(rootDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  const dossierBytes = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossierBytes);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(formatRefusal(outDir, caps, err));
  process.exitCode = 1;
}
