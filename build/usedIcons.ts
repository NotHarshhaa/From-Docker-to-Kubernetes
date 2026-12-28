import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { getIcons } from '@iconify/utils';

const SOURCES = ['app.config.ts', 'components', 'composables', 'content', 'utils'];

function filesIn(root: string, source: string): string[] {
  if (/\.\w+$/.test(source)) return [join(root, source)];
  return readdirSync(join(root, source), { recursive: true, encoding: 'utf8' })
    .filter(name => /\.(vue|ts|md|ya?ml|json)$/.test(name))
    .map(name => join(root, source, name));
}

/** Reduces an installed Iconify set to the icons referenced as `prefix:name` in the site. */
export function usedIcons(prefix: string, root = process.cwd()) {
  const names = new Set<string>();
  const pattern = new RegExp(`\\b${prefix}:([a-z0-9]+(?:-[a-z0-9]+)*)`, 'g');
  for (const file of SOURCES.flatMap(source => filesIn(root, source))) {
    for (const [, name] of readFileSync(file, 'utf8').matchAll(pattern)) names.add(name!);
  }

  const require = createRequire(join(root, 'package.json'));
  const subset = getIcons(require(`@iconify-json/${prefix}/icons.json`), [...names], true);
  if (!subset) throw new Error(`No ${prefix} icons found in the site`);
  if (subset.not_found?.length) {
    console.warn(`Unknown ${prefix} icons: ${subset.not_found.join(', ')}`);
  }
  return subset;
}
