/**
 * 從 data.akedata.wiki 抓取最新版本的 TableCfg 資料表
 * （FactoryMachineCraftTable.json、FactoryBuildingTable.json、FactoryBuildingItemTable.json、
 * FactoryItemTable.json、I18nTextTable_CN.json），並快取建築面板大圖示
 *
 * 用法：
 *   node docs/harry/scripts/fetch-factory-machine-craft-table.mjs
 *   node docs/harry/scripts/fetch-factory-machine-craft-table.mjs --dry-run
 *   node docs/harry/scripts/fetch-factory-machine-craft-table.mjs --webp-only
 *     （不連網，只把本機既有的 icons/*.png 轉成 WebP 並匯出前端用圖）
 *   node docs/harry/scripts/fetch-factory-machine-craft-table.mjs --toolbar-icons
 *     （不重抓資料表，只依本機 FactoryBuildingItemTable.json 補下載缺少的 PNG，
 *      產生工具列專用、去掉底部淡出的 src/assets/machines/toolbar/<機器 id>.webp；見 exportToolbarIcons）
 *
 * 流程：
 *   1. GET manifest.json，用 manifest.latest 對應 versions[] 找出該版本的 tableCfgPath
 *   2. 下載 SOURCE_TABLE_NAMES 各資料表；I18nTextTable_CN.json 全表約 140k 筆、10MB+，
 *      只把 SOURCE_TABLE_NAMES 內各筆資料 "id" 欄位實際引用到的 id 對應文字留下，其餘丟棄
 *   3. 落地存到 docs/harry/dev/data/<TableName>.json（資料夾不存在則建立）
 *   4. 用 FactoryBuildingTable.json 的 buildingId 透過 FactoryBuildingItemTable.json 換出對應
 *      itemId，下載 sprites/itemiconbig/<itemId>.png，落地存到 docs/harry/dev/icons/<buildingId>.png
 *      （沒有對應 itemId，或該 itemId 沒有大圖示，就跳過並記錄，不視為錯誤）
 *   5. 以 ffmpeg 把每張 PNG 轉成 WEBP_SIZE 見方的 WebP（docs/harry/dev/icons/<buildingId>.webp），
 *      再依 MACHINE_ICON_BUILDING_ID 複製成前端用圖 src/assets/machines/<機器 id>.webp。
 *      系統找不到 ffmpeg 時只略過本步並警告，不影響前面的資料表落地
 *
 * 注意：抽取 "id" 參照時必須用 fetch 回應的原始文字（regex），不能先 JSON.parse 再讀欄位——
 * 這些 id 是超過 Number.MAX_SAFE_INTEGER 的 int64，JSON.parse 轉成 JS number 會直接失真
 * （小數精度不足導致尾數被捨去成 0），之後就永遠比對不到 I18nTextTable_CN.json 裡的原始 key。
 */

import { spawnSync } from 'node:child_process';
import {
    copyFileSync,
    existsSync,
    mkdirSync,
    readdirSync,
    readFileSync,
    writeFileSync,
} from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const HARRY_ROOT = join(__dirname, '..');
const DEST_DIR = join(HARRY_ROOT, 'dev', 'data');
const ICON_DEST_DIR = join(HARRY_ROOT, 'dev', 'icons');
/** 前端打包用的機器圖目錄；檔名用專案的機器 id，前端不必再查遊戲 buildingId */
const MACHINE_ASSET_DIR = join(HARRY_ROOT, '..', '..', 'src', 'assets', 'machines');

/** 工具列專用的機器圖目錄（去掉底部淡出）；與 MACHINE_ASSET_DIR 分開，物件資訊卡與畫布頭像仍用原圖 */
const TOOLBAR_ASSET_DIR = join(MACHINE_ASSET_DIR, 'toolbar');

/** WebP 輸出邊長（px）：工具列卡片顯示 100px，留 2 倍給高 DPI 螢幕 */
const WEBP_SIZE = 200;

/**
 * 只在圖片下方這個比例以下尋找淡出：遊戲大圖示的淡出約從 83% 高度開始，
 * 上方的列即使最大 alpha 不到 255（圖案沒碰到上緣）也不是淡出，不能還原。
 */
const FADE_SEARCH_START_RATIO = 0.75;

/**
 * 專案機器 id（src/data/machines.ts 的 Machine.id）→ 遊戲 buildingId。
 *
 * 由 FactoryBuildingTable 的建築名稱（I18nTextTable_CN 簡中）對照專案機器中文名人工確認。
 * 注意兩套 id 不能直接比對：專案的 `grinder`（研磨機）是遊戲的 `thickener_1`，
 * 遊戲的 `grinder_1` 是粉碎機（專案 `crusher`）。
 * 物流元件（分流器、匯流器、物流橋、管道元件、准入口）與專案自訂的源／匯節點在遊戲表中沒有大圖示，不列入。
 */
const MACHINE_ICON_BUILDING_ID = {
    shaping_machine: 'shaper_1',
    filling_machine: 'filling_powder_mc_1',
    refinery: 'furnance_1',
    crusher: 'grinder_1',
    parts_machine: 'component_mc_1',
    equipment_parts_machine: 'winder_1',
    packaging_machine: 'tools_assebling_mc_1',
    grinder: 'thickener_1',
    reactor: 'mix_pool_1',
    tianyou_furnace: 'xiranite_oven_1',
    purifier: 'liquid_purifier_1',
    disassembler: 'dismantler_1',
    protocol_storage_box: 'storager_1',
    warehouse_input: 'loader_1',
    warehouse_output: 'unloader_1',
    liquid_tank: 'liquid_storager_1',
    warehouse_line_base: 'log_hongs_bus',
    warehouse_line_source: 'log_hongs_bus_source',
    conduit_inlet: 'udpipe_loader_1',
    conduit_outlet: 'udpipe_unloader_1',
    multi_conduit_inlet: 'udpipe_loader_2',
    multi_conduit_outlet: 'udpipe_unloader_2',
    seed_harvester: 'seedcollector_1',
    planter: 'planter_1',
    wastewater_processor: 'liquid_cleaner_1',
    large_reactor: 'mix_pool_2',
    power_pole: 'power_diffuser_1',
    xi_rang_power_pole: 'power_diffuser_2',
    relay: 'power_pole_2',
    xi_rang_relay: 'power_pole_3',
    thermal_pool: 'power_station_1',
    liquid_gas_converter: 'transmuter_1',
    solid_gas_converter: 'transmuter_2',
    gas_reactor: 'gas_reactor_1',
    gas_disperser: 'vaporizer_1',
};

const MANIFEST_URL = 'https://data.akedata.wiki/manifest.json';
const DATA_HOST = 'https://data.akedata.wiki';
const ICON_SHEET_URL = `${DATA_HOST}/public/images/assets/beyond/dynamicassets/gameplay/ui/sprites/itemiconbig`;

/** 完整下載、原樣落地的資料表檔名，皆位於 <tableCfgPath>/ 底下 */
const SOURCE_TABLE_NAMES = [
    'FactoryMachineCraftTable.json',
    'FactoryBuildingTable.json',
    'FactoryBuildingItemTable.json',
    'FactoryItemTable.json',
];
const BUILDING_TABLE_NAME = 'FactoryBuildingTable.json';
const BUILDING_ITEM_TABLE_NAME = 'FactoryBuildingItemTable.json';

/** 只保留被 SOURCE_TABLE_NAMES 引用到的 id 的翻譯表 */
const I18N_TABLE_NAME = 'I18nTextTable_CN.json';

/** 比對 JSON 原始文字中形如 "id": 1234 的數值型 id（字串型 "id": "xxx" 不會命中） */
const NUMERIC_ID_PATTERN = /"id":\s*(-?\d+)/g;

/**
 * 從原始（未 JSON.parse）回應文字抽取所有數值型 "id" 參照，維持原始位數不失真。
 * @param {string} rawText
 * @returns {Set<string>}
 */
function extractReferencedIds(rawText) {
    const ids = new Set();
    for (const match of rawText.matchAll(NUMERIC_ID_PATTERN)) {
        ids.add(match[1]);
    }
    return ids;
}

const dryRun = process.argv.includes('--dry-run');
const webpOnly = process.argv.includes('--webp-only');
const toolbarIconsOnly = process.argv.includes('--toolbar-icons');

/**
 * 將 repo 相對路徑印成可讀字串。
 * @param {string} abs
 */
function rel(abs) {
    return relative(process.cwd(), abs).replace(/\\/g, '/');
}

/**
 * @param {string} url
 * @param {string} label
 */
async function fetchJson(url, label) {
    let res;
    try {
        res = await fetch(url);
    } catch (err) {
        console.error(
            `[fetch-factory-machine-craft-table] ${label} 連線失敗：${/** @type {Error} */ (err).message}`,
        );
        process.exit(1);
    }
    if (!res.ok) {
        console.error(
            `[fetch-factory-machine-craft-table] ${label} 回應非 200：${res.status} ${res.statusText}`,
        );
        process.exit(1);
    }
    const text = await res.text();
    try {
        return { data: JSON.parse(text), raw: text };
    } catch (err) {
        console.error(
            `[fetch-factory-machine-craft-table] ${label} JSON.parse 失敗：${/** @type {Error} */ (err).message}`,
        );
        process.exit(1);
    }
}

/**
 * 下載二進位檔（圖片），404 視為「無此圖示」而非致命錯誤，回傳 null。
 * @param {string} url
 * @returns {Promise<Buffer | null>}
 */
async function fetchBinary(url) {
    let res;
    try {
        res = await fetch(url);
    } catch (err) {
        console.warn(
            `[fetch-factory-machine-craft-table] 圖示連線失敗，略過：${url}（${/** @type {Error} */ (err).message}）`,
        );
        return null;
    }
    if (!res.ok) {
        return null;
    }
    return Buffer.from(await res.arrayBuffer());
}

/**
 * 以 ffmpeg 將 PNG 縮放並轉成 WebP（保留透明通道）。
 * @param {string} pngPath 來源 PNG
 * @param {string} webpPath 輸出 WebP
 * @returns {boolean} 轉檔是否成功
 */
function convertToWebp(pngPath, webpPath) {
    const result = spawnSync(
        'ffmpeg',
        [
            '-y',
            '-loglevel',
            'error',
            '-i',
            pngPath,
            '-vf',
            `scale=${WEBP_SIZE}:${WEBP_SIZE}:flags=lanczos`,
            '-c:v',
            'libwebp',
            '-quality',
            '90',
            webpPath,
        ],
        { encoding: 'utf8' },
    );
    if (result.status !== 0) {
        console.warn(
            `[fetch-factory-machine-craft-table] WebP 轉檔失敗：${rel(pngPath)}（${result.stderr?.trim() || result.error?.message}）`,
        );
        return false;
    }
    return true;
}

/**
 * 把 ICON_DEST_DIR 內所有 PNG 轉成同名 WebP，再依 MACHINE_ICON_BUILDING_ID 匯出前端用圖。
 * 系統沒有 ffmpeg 時整步略過並警告。
 */
function exportWebpIcons() {
    const probe = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
    if (probe.error || probe.status !== 0) {
        console.warn(
            '[fetch-factory-machine-craft-table] 找不到 ffmpeg，略過 WebP 轉檔（安裝 ffmpeg 後可用 --webp-only 補做）',
        );
        return;
    }
    if (!existsSync(ICON_DEST_DIR)) {
        console.warn(
            `[fetch-factory-machine-craft-table] ${rel(ICON_DEST_DIR)} 不存在，略過 WebP 轉檔`,
        );
        return;
    }

    const pngFiles = readdirSync(ICON_DEST_DIR).filter((f) => f.endsWith('.png'));
    let converted = 0;
    for (const file of pngFiles) {
        const pngPath = join(ICON_DEST_DIR, file);
        if (convertToWebp(pngPath, pngPath.replace(/\.png$/, '.webp'))) converted++;
    }
    console.log(
        `[fetch-factory-machine-craft-table] WebP 轉檔：${converted}/${pngFiles.length} 張（${WEBP_SIZE}×${WEBP_SIZE}）`,
    );

    if (!existsSync(MACHINE_ASSET_DIR)) {
        mkdirSync(MACHINE_ASSET_DIR, { recursive: true });
        console.log(`[fetch-factory-machine-craft-table] 已建立目錄 ${rel(MACHINE_ASSET_DIR)}`);
    }
    let exported = 0;
    for (const [machineId, buildingId] of Object.entries(MACHINE_ICON_BUILDING_ID)) {
        const source = join(ICON_DEST_DIR, `${buildingId}.webp`);
        if (!existsSync(source)) {
            console.warn(
                `[fetch-factory-machine-craft-table] 缺少 ${buildingId}.webp，${machineId} 無前端用圖`,
            );
            continue;
        }
        copyFileSync(source, join(MACHINE_ASSET_DIR, `${machineId}.webp`));
        exported++;
    }
    console.log(
        `[fetch-factory-machine-craft-table] 前端用圖：已匯出 ${exported}/${Object.keys(MACHINE_ICON_BUILDING_ID).length} 張到 ${rel(MACHINE_ASSET_DIR)}`,
    );
}

/**
 * 讀 PNG 檔頭（IHDR）的寬高，不必整張解碼。
 * @param {string} pngPath
 * @returns {{ width: number, height: number }}
 */
function readPngSize(pngPath) {
    const header = readFileSync(pngPath).subarray(16, 24);
    return { width: header.readUInt32BE(0), height: header.readUInt32BE(4) };
}

/**
 * 以 ffmpeg 把 PNG 解成 RGBA 原始像素（straight alpha，淡出區的顏色仍保留）。
 * @param {string} pngPath
 * @returns {Buffer | null} 解碼失敗時為 null
 */
function decodeRgba(pngPath) {
    const result = spawnSync(
        'ffmpeg',
        ['-loglevel', 'error', '-i', pngPath, '-f', 'rawvideo', '-pix_fmt', 'rgba', 'pipe:1'],
        { maxBuffer: 64 * 1024 * 1024 },
    );
    return result.status === 0 ? result.stdout : null;
}

/**
 * 以 ffmpeg 把 RGBA 原始像素縮成 WEBP_SIZE 見方並存成 WebP。
 * @param {Buffer} rgba
 * @param {number} width
 * @param {number} height
 * @param {string} webpPath
 * @returns {boolean} 是否成功
 */
function encodeRgbaToWebp(rgba, width, height, webpPath) {
    const result = spawnSync(
        'ffmpeg',
        [
            '-y',
            '-loglevel',
            'error',
            '-f',
            'rawvideo',
            '-pix_fmt',
            'rgba',
            '-s',
            `${width}x${height}`,
            '-i',
            'pipe:0',
            '-vf',
            `scale=${WEBP_SIZE}:${WEBP_SIZE}:flags=lanczos`,
            '-c:v',
            'libwebp',
            '-quality',
            '90',
            webpPath,
        ],
        { input: rgba, encoding: 'buffer' },
    );
    return result.status === 0;
}

/**
 * 估計遊戲大圖示底部的淡出漸層：每列取所有圖示的最大 alpha ÷ 255。
 * 淡出是同一條垂直漸層乘在 alpha 上，圖案延伸到底部的圖示（多數生產機器）在每列都會碰到漸層上限，
 * 取最大值即得漸層；再強制由上往下不遞增，壓掉個別圖示的雜訊。搜尋起點以上一律視為 1（不淡出）。
 * @param {Buffer[]} images 同尺寸的 RGBA 像素
 * @param {number} width
 * @param {number} height
 * @returns {number[]} 每列的漸層係數（0–1）
 */
function estimateBottomFade(images, width, height) {
    const searchStart = Math.floor(height * FADE_SEARCH_START_RATIO);
    const fade = [];
    for (let y = 0; y < height; y++) {
        if (y < searchStart) {
            fade.push(1);
            continue;
        }
        let max = 0;
        for (const rgba of images) {
            for (let x = 0; x < width; x++) max = Math.max(max, rgba[(y * width + x) * 4 + 3]);
        }
        fade.push(Math.min(max / 255, fade[y - 1]));
    }
    return fade;
}

/**
 * 把每列 alpha 除以淡出係數，還原被淡出的底座；邊緣半透明的反鋸齒也等比例還原。
 * @param {Buffer} rgba 會被就地修改
 * @param {number} width
 * @param {number[]} fade estimateBottomFade 的結果
 */
function removeBottomFade(rgba, width, fade) {
    fade.forEach((factor, y) => {
        if (factor >= 1) return;
        const divisor = Math.max(factor, 1 / 255);
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4 + 3;
            rgba[i] = Math.min(255, Math.round(rgba[i] / divisor));
        }
    });
}

/**
 * 產生工具列專用的機器圖：去掉遊戲大圖示底部的淡出，讓底座實心疊在卡片黃色底線上（設計稿 Tools Selection）。
 * 原圖仍給物件資訊卡與畫布頭像使用，不受影響。
 * @param {{ download: boolean }} options `download` 為 true 時，依本機 FactoryBuildingItemTable.json 補下載缺少的 PNG
 */
async function exportToolbarIcons({ download }) {
    const probe = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
    if (probe.error || probe.status !== 0) {
        console.warn('[fetch-factory-machine-craft-table] 找不到 ffmpeg，略過工具列用圖');
        return;
    }
    if (!existsSync(ICON_DEST_DIR)) mkdirSync(ICON_DEST_DIR, { recursive: true });

    if (download) {
        const tablePath = join(DEST_DIR, BUILDING_ITEM_TABLE_NAME);
        if (!existsSync(tablePath)) {
            console.warn(
                `[fetch-factory-machine-craft-table] 缺少 ${rel(tablePath)}，請先跑一次完整模式`,
            );
            return;
        }
        const itemIdByBuildingId = new Map(
            Object.values(
                /** @type {Record<string, { buildingId: string, itemId: string }>} */ (
                    JSON.parse(readFileSync(tablePath, 'utf8'))
                ),
            ).map((entry) => [entry.buildingId, entry.itemId]),
        );
        for (const buildingId of Object.values(MACHINE_ICON_BUILDING_ID)) {
            const pngPath = join(ICON_DEST_DIR, `${buildingId}.png`);
            const itemId = itemIdByBuildingId.get(buildingId);
            if (existsSync(pngPath) || !itemId) continue;
            const buffer = await fetchBinary(`${ICON_SHEET_URL}/${itemId}.png`);
            if (buffer) writeFileSync(pngPath, buffer);
        }
    }

    /** @type {{ machineId: string, rgba: Buffer, width: number, height: number }[]} */
    const sources = [];
    for (const [machineId, buildingId] of Object.entries(MACHINE_ICON_BUILDING_ID)) {
        const pngPath = join(ICON_DEST_DIR, `${buildingId}.png`);
        if (!existsSync(pngPath)) continue;
        const rgba = decodeRgba(pngPath);
        if (rgba) sources.push({ machineId, rgba, ...readPngSize(pngPath) });
    }
    if (sources.length === 0) {
        console.warn('[fetch-factory-machine-craft-table] 沒有可用的 PNG，略過工具列用圖');
        return;
    }

    /** 漸層只用與第一張同尺寸的圖估計；尺寸不同的圖略過，避免列號對不上 */
    const { width, height } = sources[0];
    const sameSize = sources.filter((s) => s.width === width && s.height === height);
    const fade = estimateBottomFade(
        sameSize.map((s) => s.rgba),
        width,
        height,
    );
    const fadeStart = fade.findIndex((factor) => factor < 1);
    console.log(
        `[fetch-factory-machine-craft-table] 淡出漸層：自第 ${fadeStart}/${height} 列開始，最底列係數 ${fade[height - 1].toFixed(3)}`,
    );

    if (!existsSync(TOOLBAR_ASSET_DIR)) mkdirSync(TOOLBAR_ASSET_DIR, { recursive: true });
    let exported = 0;
    for (const { machineId, rgba } of sameSize) {
        removeBottomFade(rgba, width, fade);
        if (encodeRgbaToWebp(rgba, width, height, join(TOOLBAR_ASSET_DIR, `${machineId}.webp`)))
            exported++;
    }
    console.log(
        `[fetch-factory-machine-craft-table] 工具列用圖：已匯出 ${exported}/${Object.keys(MACHINE_ICON_BUILDING_ID).length} 張到 ${rel(TOOLBAR_ASSET_DIR)}（尺寸不符略過 ${sources.length - sameSize.length} 張）`,
    );
}

async function main() {
    if (toolbarIconsOnly) {
        console.log(
            '[fetch-factory-machine-craft-table] 模式：toolbar-icons（只補下載缺少的圖示 PNG）',
        );
        await exportToolbarIcons({ download: true });
        return;
    }

    if (webpOnly) {
        console.log('[fetch-factory-machine-craft-table] 模式：webp-only（不連網）');
        exportWebpIcons();
        await exportToolbarIcons({ download: false });
        return;
    }

    console.log(`[fetch-factory-machine-craft-table] 模式：${dryRun ? 'dry-run' : 'write'}`);
    console.log('');

    console.log(`[fetch-factory-machine-craft-table] 取得 manifest：${MANIFEST_URL}`);
    const { data: manifest } = await fetchJson(MANIFEST_URL, 'manifest.json');

    const latestId = manifest.latest;
    const version = Array.isArray(manifest.versions)
        ? manifest.versions.find((v) => v.id === latestId)
        : undefined;

    if (!latestId || !version || !version.tableCfgPath) {
        console.error(
            `[fetch-factory-machine-craft-table] 在 manifest.versions 找不到 latest="${latestId}" 對應的 tableCfgPath`,
        );
        process.exit(1);
    }

    console.log(
        `[fetch-factory-machine-craft-table] 最新版本：${version.id}（gameVersion=${version.gameVersion}, hotfixVersion=${version.hotfixVersion}）`,
    );
    console.log(`[fetch-factory-machine-craft-table] tableCfgPath：${version.tableCfgPath}`);

    /** @type {{ name: string, data: unknown }[]} */
    const tables = [];
    /** @type {Set<string>} */
    const referencedIds = new Set();
    for (const tableName of SOURCE_TABLE_NAMES) {
        const tableUrl = `${DATA_HOST}/${version.tableCfgPath}/${tableName}`;
        console.log(`[fetch-factory-machine-craft-table] 下載：${tableUrl}`);
        const { data, raw } = await fetchJson(tableUrl, tableName);
        tables.push({ name: tableName, data });
        for (const id of extractReferencedIds(raw)) referencedIds.add(id);
    }
    console.log(
        `[fetch-factory-machine-craft-table] 從來源表收集到 ${referencedIds.size} 個被引用的 i18n id`,
    );

    const i18nUrl = `${DATA_HOST}/${version.tableCfgPath}/${I18N_TABLE_NAME}`;
    console.log(`[fetch-factory-machine-craft-table] 下載：${i18nUrl}`);
    const { data: i18nData } = await fetchJson(i18nUrl, I18N_TABLE_NAME);

    const i18nEntries = /** @type {Record<string, unknown>} */ (i18nData);
    const totalI18nKeys = Object.keys(i18nEntries).length;
    /** @type {Record<string, unknown>} */
    const filteredI18n = {};
    let matchedCount = 0;
    for (const id of referencedIds) {
        if (Object.prototype.hasOwnProperty.call(i18nEntries, id)) {
            filteredI18n[id] = i18nEntries[id];
            matchedCount++;
        }
    }
    console.log(
        `[fetch-factory-machine-craft-table] I18nTextTable_CN 篩選：${matchedCount}/${referencedIds.size} 個引用 id 有對應翻譯（全表共 ${totalI18nKeys} 筆）`,
    );
    tables.push({ name: I18N_TABLE_NAME, data: filteredI18n });

    const buildingTable = /** @type {Record<string, { id: string }>} */ (
        tables.find((t) => t.name === BUILDING_TABLE_NAME)?.data
    );
    const buildingItemTable =
        /** @type {Record<string, { buildingId: string, itemId: string }>} */ (
            tables.find((t) => t.name === BUILDING_ITEM_TABLE_NAME)?.data
        );
    const itemIdByBuildingId = new Map(
        Object.values(buildingItemTable ?? {}).map((entry) => [entry.buildingId, entry.itemId]),
    );

    /** @type {{ buildingId: string, buffer: Buffer }[]} */
    const icons = [];
    let noItemMapping = 0;
    let noBigIcon = 0;
    for (const buildingId of Object.keys(buildingTable ?? {})) {
        const itemId = itemIdByBuildingId.get(buildingId);
        if (!itemId) {
            noItemMapping++;
            continue;
        }
        const buffer = await fetchBinary(`${ICON_SHEET_URL}/${itemId}.png`);
        if (!buffer) {
            noBigIcon++;
            continue;
        }
        icons.push({ buildingId, buffer });
    }
    console.log(
        `[fetch-factory-machine-craft-table] 建築圖示：${icons.length}/${Object.keys(buildingTable ?? {}).length} 個成功快取（${noItemMapping} 個無 itemId 對照，${noBigIcon} 個查無大圖示）`,
    );

    if (dryRun) {
        console.log('');
        console.log('[fetch-factory-machine-craft-table] dry-run 完成，未寫入檔案');
        return;
    }

    if (!existsSync(DEST_DIR)) {
        mkdirSync(DEST_DIR, { recursive: true });
        console.log(`[fetch-factory-machine-craft-table] 已建立目錄 ${rel(DEST_DIR)}`);
    }

    console.log('');
    for (const { name, data } of tables) {
        const destFile = join(DEST_DIR, name);
        const output = JSON.stringify(data, null, 2) + '\n';
        writeFileSync(destFile, output, 'utf8');
        console.log(
            `[fetch-factory-machine-craft-table] 完成：已寫入 ${rel(destFile)}（${output.length} bytes）`,
        );
    }

    if (icons.length > 0 && !existsSync(ICON_DEST_DIR)) {
        mkdirSync(ICON_DEST_DIR, { recursive: true });
        console.log(`[fetch-factory-machine-craft-table] 已建立目錄 ${rel(ICON_DEST_DIR)}`);
    }
    for (const { buildingId, buffer } of icons) {
        const destFile = join(ICON_DEST_DIR, `${buildingId}.png`);
        writeFileSync(destFile, buffer);
        console.log(
            `[fetch-factory-machine-craft-table] 完成：已寫入 ${rel(destFile)}（${buffer.length} bytes）`,
        );
    }

    console.log('');
    exportWebpIcons();
    await exportToolbarIcons({ download: false });
}

main();
