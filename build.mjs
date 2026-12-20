import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const registryUrl = process.argv[2];

async function download(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status} ${response.statusText}`, { cause: response.status });
    return Buffer.from(await response.arrayBuffer());
}

async function currentPlugins() {
    try {
        // Avoid caching
        return JSON.parse(await download(`${registryUrl}index.json?${Date.now()}`)).plugins;
    } catch (error) {
        if (error.cause === 404) return [];
        throw error;
    }
}

async function addPackage({ name, source, integrity }, current) {
    const bytes = await download(source);
    const actual = `sha256-${createHash('sha256').update(bytes).digest('base64url')}`;
    if (actual !== integrity) throw new Error(`${name}: registry.json has integrity ${integrity}, but ${source} is ${actual}`);

    const file = `dist/packages/${name}/${integrity}.vxpkg`;
    await mkdir(`dist/packages/${name}`, { recursive: true });
    await writeFile(file, bytes);
    const manifest = JSON.parse(execFileSync('unzip', ['-p', file, 'manifest.json']));
    if (manifest.name !== name) throw new Error(`${name}: the package is for ${manifest.name}`);
    if (!manifest.voltexApiVersion) throw new Error(`${name}: manifest.json has no voltexApiVersion`);
    if (manifest.version === current?.version) throw new Error(`${name}: ${manifest.version} is already published, so a changed package needs a new version`);

    const { version, displayName, description, voltexApiVersion } = manifest;
    return { name, version, integrity, displayName, description, voltexApiVersion };
}

const registry = JSON.parse(await readFile('registry.json', 'utf8'));
if (new Set(registry.map(e => e.name)).size !== registry.length) throw new Error('registry.json has a plugin more than once');

const published = await currentPlugins();
const plugins = [];
for (const entry of registry) {
    const current = published.find(p => p.name === entry.name);
    plugins.push(current && current.integrity === entry.integrity ? current : await addPackage(entry, current));
}
await mkdir('dist', { recursive: true });
await writeFile('dist/index.json', JSON.stringify({ plugins }, null, 2));
