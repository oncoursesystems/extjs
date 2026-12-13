import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT_DIR = join(ROOT, 'dist/npm');
const STAGE_DIR = join(OUT_DIR, 'package');

const senchaPackage = (dir, parts) => ['package.json', ...parts].map((part) => `${dir}/${part}`);
const classicTheme = (name) => senchaPackage(`classic/${name}`, ['sass', 'resources']);

const PATHS = [
  'version.properties',
  'license.txt',
  'licenses',
  'build/ext-all.js',
  'build/ext-all-debug.js',
  'build/classic/theme-triton',
  'build/packages/charts/classic/charts.js',
  'build/packages/charts/classic/charts-debug.js',
  'build/packages/charts/classic/triton',
  'build/packages/ux/classic/ux.js',
  'build/packages/ux/classic/ux-debug.js',
  'build/packages/ux/classic/triton',
  'build/packages/qr-code/classic/qr-code.js',
  'build/packages/qr-code/classic/qr-code-debug.js',
  'sass',
  ...senchaPackage('packages/core', ['sass']),
  ...senchaPackage('packages/font-awesome', ['sass', 'resources']),
  ...senchaPackage('packages/font-ext', ['sass', 'resources']),
  ...senchaPackage('packages/ux', ['sass', 'classic/sass', 'resources', 'classic/resources']),
  ...senchaPackage('packages/charts', ['sass', 'classic/sass']),
  ...senchaPackage('packages/qr-code', ['sass', 'qrcode.min.js', 'html5-qrcode.min.js']),
  ...classicTheme('theme-base'),
  ...classicTheme('theme-neutral'),
  ...classicTheme('theme-neptune'),
  ...classicTheme('theme-triton'),
];

function readVersion() {
  const properties = readFileSync(join(ROOT, 'version.properties'), 'utf8');
  const property = (key) => properties.match(new RegExp(`^${key.replaceAll('.', '\\.')}=(.*)$`, 'm'))?.[1].trim();
  const full = property('version.full');
  const release = property('version.release');
  if (!full || !release) {
    throw new Error(`version.properties: version.full (${full}) and version.release (${release}) are both required`);
  }
  if (!/^\d+\.\d+\.\d+$/.test(release) || full.split('.').slice(0, 3).join('.') !== release) {
    throw new Error(
      `version.properties: version.release=${release} must be major.minor.patch and equal the first three parts of version.full=${full}`,
    );
  }
  return { full, release };
}

const missing = PATHS.filter((path) => !existsSync(join(ROOT, path)));
if (missing.length > 0) {
  throw new Error(`Missing paths:\n  ${missing.join('\n  ')}`);
}

const version = readVersion();

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(STAGE_DIR, { recursive: true });
for (const path of PATHS) {
  cpSync(join(ROOT, path), join(STAGE_DIR, path), { recursive: true });
}

const manifest = {
  name: '@oncoursesystems/extjs',
  version: version.release,
  description: `Sencha Ext JS ${version.full} SDK, classic toolkit: prebuilt framework and package builds, theme Sass and resources`,
  license: 'SEE LICENSE IN license.txt',
  repository: { type: 'git', url: 'https://github.com/oncoursesystems/extjs.git' },
  publishConfig: { registry: 'https://npm.pkg.github.com' },
};
writeFileSync(join(STAGE_DIR, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`);

const [packed] = JSON.parse(
  execFileSync('npm', ['pack', '--json', '--pack-destination', OUT_DIR], { cwd: STAGE_DIR, encoding: 'utf8' }),
);
const tgz = join(OUT_DIR, packed.filename);
const mb = (bytes) => `${(bytes / 1e6).toFixed(1)} MB (${bytes} bytes)`;

console.log(`${packed.name}@${packed.version}`);
console.log(`files:    ${packed.entryCount}`);
console.log(`unpacked: ${mb(packed.unpackedSize)}`);
console.log(`packed:   ${mb(packed.size)}`);
console.log(`tarball:  ${tgz}`);

if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `name=${packed.name}\nversion=${packed.version}\ntgz=${tgz}\n`);
}
