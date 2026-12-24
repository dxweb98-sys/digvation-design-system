// @ts-nocheck -- runtime uses Node built-ins; keeping Node types out of the published UI tsconfig is intentional.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(process.cwd(), 'src');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8').replace(/\r\n/g, '\n');

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name) ? [full] : [];
  });
}

const durations = ['fast', 'short', 'base', 'medium', 'enter', 'slow', 'sheet', 'slower', 'long', 'shimmer'];

describe('motion tokens', () => {
  it('defines every duration, the stagger step and the easings on :root', () => {
    for (const name of durations) expect(css).toMatch(new RegExp(`--motion-duration-${name}:\\s*\\d+ms;`));
    expect(css).toContain('--motion-stagger-step: 60ms;');
    for (const name of ['out', 'in', 'in-out', 'enter', 'exit']) expect(css).toContain(`--motion-ease-${name}:`);
  });

  it('collapses every duration to 1ms and removes the stagger under prefers-reduced-motion', () => {
    const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce) {\n    :root {'));
    const reduced = block.slice(0, block.indexOf('}\n  }') + 1);
    for (const name of durations) expect(reduced).toContain(`--motion-duration-${name}: 1ms;`);
    expect(reduced).toContain('--motion-stagger-step: 0ms;');
  });

  it('keeps hard-coded durations and easings out of animation and transition declarations', () => {
    const declarations = css
      .split('\n')
      .filter((line) => /^\s*animation:|animation-delay:/.test(line) && !line.includes('1ms') && !line.includes(': none') && !line.includes('0ms'));
    for (const line of declarations) {
      expect(line, line).not.toMatch(/\b\d+(\.\d+)?m?s\b(?![^()]*\))/);
      expect(line, line).not.toContain('cubic-bezier(');
    }
  });

  it('keeps hard-coded duration utilities out of component source', () => {
    for (const file of sourceFiles(root)) {
      const text = fs.readFileSync(file, 'utf8');
      expect(text, path.relative(root, file)).not.toMatch(/\bduration-\d+\b/);
      expect(text, path.relative(root, file)).not.toMatch(/animate-\[[\w-]+_\d+ms/);
    }
  });
});
