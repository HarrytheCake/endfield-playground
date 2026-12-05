/**
 * 從 data.akedata.wiki 抓取物品圖示與物流元件圖示，輸出前端用 WebP。
 *
 * 用法：
 *   node docs/harry/scripts/fetch-item-icons.mjs
 *   node docs/harry/scripts/fetch-item-icons.mjs --dry-run   （只印對照結果，不下載圖、不寫檔）
 *
 * 流程：
 *   1. GET manifest.json，取最新版本的 tableCfgPath
 *   2. 下載 ItemTable.json 與 I18nTextTable_TC.json（繁中），建立「繁中名稱 → 物品」對照
 *   3. 物品：讀 src/data/products.ts 的 itemId 與 src/data/materials.ts 的 name（專案以繁中名稱當物品 id），
 *      逐一換成遊戲 iconId，下載 sprites/itemicon/<iconId>.png，轉成 src/assets/items/<iconId>.webp，
 *      並寫出 src/assets/items/icon-map.json（繁中名稱 → iconId）
 *   4. 物流元件：依 LOGISTICS_ICON_ITEM_ID 下載 sprites/itemiconbig/<itemId>.png，
 *      轉成 src/assets/machines/<機器 id>.webp（與 fetch-factory-machine-craft-table.mjs 的機器圖同一目錄）
 *
 * 配方的瓶裝素材（如 `藍鐵瓶-清水`）在卡片上只顯示瓶名，因此對照表同時收錄 `-` 前的瓶名。
 * 遊戲表內同名物品可能有多筆（例：多種裝了不同液體的藍鐵瓶），取第一筆，它們共用同一張 iconId 圖。
 * 需要系統有 ffmpeg；I18nTextTable_TC 全表約 14MB，只在記憶體使用，不落地。
 */

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(__dirname, '..', '..', '..');
const ITEM_ASSET_DIR = join(REPO_ROOT, 'src', 'assets', 'items');
const MACHINE_ASSET_DIR = join(REPO_ROOT, 'src', 'assets', 'machines');
const ICON_MAP_FILE = join(ITEM_ASSET_DIR, 'icon-map.json');

const MANIFEST_URL = 'https://data.akedata.wiki/manifest.json';
const DATA_HOST = 'https://data.akedata.wiki';
const SPRITE_URL = `${DATA_HOST}/public/images/assets/beyond/dynamicassets/gameplay/ui/sprites`;

/** 物品圖邊長（px）：配方列物品圓框約 60px，留 2 倍給高 DPI 螢幕 */
const ITEM_WEBP_SIZE = 128;
/** 物流元件圖邊長（px）：與機器圖一致 */
const MACHINE_WEBP_SIZE = 200;

/**
 * 專案物流元件 id（src/data/machines.ts）→ 遊戲 itemId。
 * 遊戲把這些元件放在 FactoryGridRouterTable／FactoryGridConnecterTable／FactoryLiquidRouterTable，
 * 不在 FactoryBuildingTable，所以機器圖腳本抓不到；名稱已用 I18nTextTable_TC 逐一確認。
 */
const LOGISTICS_ICON_ITEM_ID = {
    item_access_port: 'item_log_conditioner',
    splitter: 'item_log_splitter',
    logistics_bridge: 'item_log_connector',
    merger: 'item_log_converger',
    pipe_access_port: 'item_log_pipe_conditioner',
    pipe_splitter: 'item_log_pipe_splitter',
    pipe_bridge: 'item_log_pipe_connector',
    pipe_merger: 'item_log_pipe_converger',
};

const dryRun = process.argv.includes('--dry-run');

/**
 * 將絕對路徑印成 repo 相對路徑。
 * @param {string} abs 絕對路徑
 */
function rel(abs) {
    return relative(REPO_ROOT, abs).replace(/\\/g, '/');
}

/**
 * 下載並解析 JSON；失敗直接結束程式。
 * @param {string} url 來源網址
 */
async function fetchJson(url) {
    const res = await fetch(url);
    if (!res.ok) {
        console.error(`[fetch-item-icons] ${url} 回應 ${res.status}`);
        process.exit(1);
    }
    return res.json();
}

/**
 * 下載圖片；404 回傳 null（視為無此圖示）。
 * @param {string} url 來源網址
 * @returns {Promise<Buffer | null>}
 */
async function fetchBinary(url) {
    const res = await fetch(url);
    return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
}

/**
 * 以 ffmpeg 將 PNG 縮放並轉成 WebP（保留透明通道）。
 * @param {string} pngPath 來源 PNG
 * @param {string} webpPath 輸出 WebP
 * @param {number} size 輸出邊長
 * @returns {boolean} 是否成功
 */
function convertToWebp(pngPath, webpPath, size) {
    const result = spawnSync(
        'ffmpeg',
        ['-y', '-loglevel', 'error', '-i', pngPath, '-vf', `scale=${size}:${size}:flags=lanczos`]
            .concat(['-c:v', 'libwebp', '-quality', '90', webpPath]),
        { encoding: 'utf8' },
    );
    if (result.status !== 0) {
        console.warn(`[fetch-item-icons] 轉檔失敗：${webpPath}（${result.stderr?.trim()}）`);
        return false;
    }
    return true;
}

/**
 * 收集專案用到的物品名稱：配方的 itemId、基礎材料的 name，以及瓶裝素材的瓶名。
 * @returns {string[]}
 */
function collectProjectItemNames() {
    const products = readFileSync(join(REPO_ROOT, 'src', 'data', 'products.ts'), 'utf8');
    const materials = readFileSync(join(REPO_ROOT, 'src', 'data', 'materials.ts'), 'utf8');
    const names = new Set([
        ...[...products.matchAll(/itemId: '([^']+)'/g)].map((m) => m[1]),
        ...[...materials.matchAll(/name: '([^']+)'/g)].map((m) => m[1]),
    ]);
    for (const name of [...names]) names.add(name.split('-')[0]);
    return [...names].sort();
}

async function main() {
    const manifest = await fetchJson(MANIFEST_URL);
    const version = manifest.versions.find((v) => v.id === manifest.latest);
    if (!version?.tableCfgPath) {
        console.error('[fetch-item-icons] manifest 找不到最新版本的 tableCfgPath');
        process.exit(1);
    }
    console.log(`[fetch-item-icons] 版本 ${version.id}`);
    const base = `${DATA_HOST}/${version.tableCfgPath}`;

    /** 名稱的 id 是 int64，比對時一律用字串；JSON.parse 會失真，因此從原始文字取 */
    const itemRaw = await (await fetch(`${base}/ItemTable.json`)).text();
    const i18n = await fetchJson(`${base}/I18nTextTable_TC.json`);

    /** @type {Map<string, string>} 繁中名稱 → iconId */
    const iconIdByName = new Map();
    const itemPattern = /"iconId":\s*"([^"]*)",[\s\S]*?"name":\s*\{\s*"id":\s*(-?\d+)/g;
    for (const [, iconId, nameId] of itemRaw.matchAll(itemPattern)) {
        const name = i18n[nameId];
        if (name && iconId && !iconIdByName.has(name)) iconIdByName.set(name, iconId);
    }

    /** @type {Record<string, string>} */
    const iconMap = {};
    const missing = [];
    for (const name of collectProjectItemNames()) {
        const iconId = iconIdByName.get(name);
        if (iconId) iconMap[name] = iconId;
        else missing.push(name);
    }
    console.log(
        `[fetch-item-icons] 物品對照：${Object.keys(iconMap).length} 個名稱找到圖示；找不到 ${missing.length} 個：${missing.join('、')}`,
    );
    if (dryRun) return;

    const workDir = mkdtempSync(join(tmpdir(), 'fetch-item-icons-'));
    try {
        mkdirSync(ITEM_ASSET_DIR, { recursive: true });
        let items = 0;
        for (const iconId of new Set(Object.values(iconMap))) {
            const png = await fetchBinary(`${SPRITE_URL}/itemicon/${iconId}.png`);
            if (!png) {
                console.warn(`[fetch-item-icons] 查無物品圖：${iconId}`);
                continue;
            }
            const pngPath = join(workDir, `${iconId}.png`);
            writeFileSync(pngPath, png);
            const webp = join(ITEM_ASSET_DIR, `${iconId}.webp`);
            if (convertToWebp(pngPath, webp, ITEM_WEBP_SIZE)) items++;
        }
        const sorted = Object.fromEntries(Object.entries(iconMap).sort(([a], [b]) => (a < b ? -1 : 1)));
        writeFileSync(ICON_MAP_FILE, JSON.stringify(sorted, null, 4) + '\n', 'utf8');
        console.log(`[fetch-item-icons] 物品圖：${items} 張，對照表 ${rel(ICON_MAP_FILE)}`);

        let machines = 0;
        for (const [machineId, itemId] of Object.entries(LOGISTICS_ICON_ITEM_ID)) {
            const png = await fetchBinary(`${SPRITE_URL}/itemiconbig/${itemId}.png`);
            if (!png) {
                console.warn(`[fetch-item-icons] 查無物流元件圖：${itemId}`);
                continue;
            }
            const pngPath = join(workDir, `${itemId}.png`);
            writeFileSync(pngPath, png);
            const webp = join(MACHINE_ASSET_DIR, `${machineId}.webp`);
            if (convertToWebp(pngPath, webp, MACHINE_WEBP_SIZE)) machines++;
        }
        console.log(
            `[fetch-item-icons] 物流元件圖：${machines}/${Object.keys(LOGISTICS_ICON_ITEM_ID).length} 張到 ${rel(MACHINE_ASSET_DIR)}`,
        );
    } finally {
        if (existsSync(workDir)) rmSync(workDir, { recursive: true, force: true });
    }
}

main();
