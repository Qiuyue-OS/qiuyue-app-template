import { build } from 'esbuild';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(root, 'dist');
const manifest = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8'));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const externalDeps = Object.keys(pkg.dependencies ?? {});

const result = await build({
  entryPoints: [join(root, 'index.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node24',
  external: ['node:*', ...externalDeps],
  write: false,
});

mkdirSync(distDir, { recursive: true });
writeFileSync(join(distDir, 'index.mjs'), result.outputFiles[0].text, 'utf8');
writeFileSync(join(distDir, 'app.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
if (existsSync(join(root, 'catalog.json'))) {
  copyFileSync(join(root, 'catalog.json'), join(distDir, 'catalog.json'));
}
if (existsSync(join(root, 'LICENSE'))) {
  copyFileSync(join(root, 'LICENSE'), join(distDir, 'LICENSE'));
}
if (externalDeps.length > 0) {
  const deployedPkg = {
    name: pkg.name,
    version: manifest.version ?? pkg.version,
    private: true,
    type: 'module',
    dependencies: pkg.dependencies,
  };
  writeFileSync(join(distDir, 'package.json'), JSON.stringify(deployedPkg, null, 2) + '\n', 'utf8');
}

console.log(`Built ${manifest.id} -> ${distDir}`);
