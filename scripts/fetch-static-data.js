import { writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

// Node does not provide Vite's import.meta.env; load the project .env explicitly.
try {
    process.loadEnvFile(resolve(ROOT, '.env'));
} catch (error) {
    if (error.code !== 'ENOENT') throw error;
}

// API base URL - can be overridden via .env or the process environment.
const API_BASE = (process.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '');

async function fetchJson(url) {
    const res = await fetch(url);
    if (!res.ok) {
        throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
    }
    const payload = await res.json();
    return payload?.data ?? payload;
}

async function fetchStaticData() {
    console.log(`📡 Fetching static data from ${API_BASE}...`);

    try {
        const [years, universities, faculties, majors] = await Promise.all([
            fetchJson(`${API_BASE}/api/years`),
            fetchJson(`${API_BASE}/api/universities`),
            fetchJson(`${API_BASE}/api/faculties`),
            fetchJson(`${API_BASE}/api/majors`),
        ]);

        const outDir = resolve(ROOT, 'src/data');
        mkdirSync(outDir, { recursive: true });

        writeFileSync(resolve(outDir, 'years.json'), JSON.stringify(years, null, 2));
        writeFileSync(resolve(outDir, 'universities.json'), JSON.stringify(universities, null, 2));
        writeFileSync(resolve(outDir, 'faculties.json'), JSON.stringify(faculties, null, 2));
        writeFileSync(resolve(outDir, 'majors.json'), JSON.stringify(majors, null, 2));

        console.log('✅ Static data written to src/data/');
        console.log(`   years: ${years.length} items`);
        console.log(`   universities: ${universities.length} items`);
        console.log(`   faculties: ${faculties.length} items`);
        console.log(`   majors: ${majors.length} items`);
    } catch (error) {
        console.error('❌ Failed to fetch static data:', error.message);
        console.log('⚠️  Keeping existing src/data/*.json files unchanged');
        if (process.env.APP_ENV === 'production') {
            process.exit(1);
        }
    }
}

fetchStaticData();
