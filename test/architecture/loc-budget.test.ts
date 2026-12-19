import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SOURCE_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];
const TARGET_LOC = 500;
const HARD_CAP_LOC = 1000;

/**
 * Legacy files above the 500-LOC budget, ratcheted at their current physical
 * line counts so they can only shrink. Remove an entry once it drops to <= 500.
 */
const GRANDFATHERED_RATCHET: Record<string, number> = {
  'src/ui/Canvas.tsx': 1146,
  'src/ui/store.ts': 929,
};

function walkSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkSourceFiles(full));
    } else if (entry.isFile() && SOURCE_EXTENSIONS.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out.sort();
}

function physicalLineCount(text: string): number {
  const lines = text.split(/\r?\n/);
  if (lines[lines.length - 1] === '') lines.pop();
  return lines.length;
}

describe('src/ LOC budget', () => {
  it('keeps every src/ file under 500 LOC (hard cap 1000) with a non-growing ratchet for legacy files', () => {
    const files = walkSourceFiles(join(REPO_ROOT, 'src'));
    expect(files.length).toBeGreaterThanOrEqual(30);

    const violations: string[] = [];
    for (const absPath of files) {
      const relPath = relative(REPO_ROOT, absPath).split(sep).join('/');
      const lines = physicalLineCount(readFileSync(absPath, 'utf8'));
      const grandfathered = GRANDFATHERED_RATCHET[relPath];
      if (grandfathered !== undefined) {
        if (lines > grandfathered) {
          violations.push(`${relPath}: ${lines} lines grew past legacy ratchet ${grandfathered}`);
        }
      } else if (lines > HARD_CAP_LOC) {
        violations.push(`${relPath}: ${lines} lines exceeds hard cap ${HARD_CAP_LOC}`);
      } else if (lines > TARGET_LOC) {
        violations.push(`${relPath}: ${lines} lines exceeds ${TARGET_LOC}-LOC budget`);
      }
    }

    for (const [relPath, cap] of Object.entries(GRANDFATHERED_RATCHET)) {
      const absPath = join(REPO_ROOT, relPath);
      if (!existsSync(absPath)) {
        violations.push(`stale ratchet entry ${relPath} (cap ${cap}): file no longer exists`);
      }
    }

    expect(violations, `LOC budget violations:\n${violations.join('\n')}`).toEqual([]);
  });
});
