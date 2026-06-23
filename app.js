// ==========================================
// MINECRAFT SERVER HOSTER - 32GB RAM • US Servers
// ==========================================

const $ = id => document.getElementById(id);

const serverState = {
    running: false,
    ramGB: 32,
    uptime: 0,
    uptimeInt: null,
    simInt: null,
    lines: [],
    crashes: 0,
    lastCrash: null,
    autoRestart: true,
    restartDelay: 10,
    maxRestarts: 5,
    restartCount: 0,
    tps: 20,
    mspt: 0,
    cpuUsage: 0,
    ramUsed: 0,
    players: [],
    maxPlayers: 20,
    props: {
        'server-port':'25565','server-ip':'','max-players':'20','view-distance':'10',
        'simulation-distance':'10','spawn-protection':'16','online-mode':'true',
        'allow-flight':'false','allow-nether':'true','level-name':'world',
        'level-type':'minecraft:default','difficulty':'normal','gamemode':'survival',
        'hardcore':'false','pvp':'true','enable-command-block':'false',
        'spawn-animals':'true','spawn-monsters':'true','spawn-npcs':'true',
        'generate-structures':'true','max-world-size':'29999984',
        'motd':'A Minecraft Server — 32GB RAM • US Hosted',
        'enable-rcon':'false','rcon.password':'','rcon.port':'25575',
        'network-compression-threshold':'256','max-tick-time':'60000',
        'entity-broadcast-range-percentage':'100','prevent-proxy-connections':'false',
        'use-native-transport':'true','enforce-secure-profile':'true','sync-chunk-writes':'true'
    }
};

// ====== JVM ARGS ======
function jvmArgs(ram) {
    return `-Xmx${ram}G -Xms${ram}G -XX:+UseG1GC -XX:+ParallelRefProcEnabled -XX:MaxGCPauseMillis=200 -XX:+DisableExplicitGC -XX:+AlwaysPreTouch -XX:G1NewSizePercent=30 -XX:G1MaxNewSizePercent=40 -XX:G1HeapRegionSize=8M -XX:G1ReservePercent=20 -XX:G1HeapWastePercent=5 -XX:G1MixedGCCountTarget=4 -XX:InitiatingHeapOccupancyPercent=15 -XX:G1MixedGCLiveThresholdPercent=90 -XX:G1RSetUpdatingPauseTimePercent=5 -XX:SurvivorRatio=32 -XX:+PerfDisableSharedMem -XX:MaxTenuringThreshold=1 -jar server.jar nogui`;
}

function updateMemory() {
    const gb = parseInt($('memSlider').value);
    serverState.ramGB = gb;
    $('memDisplay').textContent = gb + ' GB';
    $('jvmBox').textContent = jvmArgs(gb);
    document.querySelectorAll('.mem-presets button').forEach(b => b.classList.remove('active'));
    document.querySelector(`.mem-presets button[onclick="setMemory(${gb})"]`)?.classList.add('active');
}

function setMemory(gb) { $('memSlider').value = gb; updateMemory(); }
function copyJvmArgs() { navigator.clipboard.writeText($('jvmBox').textContent).then(() => log('JVM args copied!', 'ok')); }

// ====== SERVER LIFECYCLE ======
function startServer() {
    if (serverState.running) return;
    serverState.running = true;
    serverState.restartCount = 0;
    serverState.uptime = 0;
    serverState.lines = [];
    serverState.players = [];
    uiMode('running');

    log('Starting Minecraft server... 🇺🇸 US East', 'info');
    log(`RAM Allocated: ${serverState.ramGB} GB`, 'info');
    log('JVM: Aikar\'s Flags optimized for 32GB', 'dim');
    log('Location: United States — East Coast datacenter', 'dim');

    setTimeout(() => log('Loading server properties...', 'info'), 300);
    setTimeout(() => log('Preparing world "world"...', 'info'), 600);
    setTimeout(() => log('Preparing spawn area: 45%', 'info'), 900);
    setTimeout(() => log('Preparing spawn area: 92%', 'info'), 1100);
    setTimeout(() => {
        log('Done! (1.1s) Type "help" for commands', 'ok');
        log(`Server running on port ${serverState.props['server-port']}`, 'ok');
        log(`Max players: ${serverState.maxPlayers} | View: ${serverState.props['view-distance']}`, 'info');
        log('🇺🇸 Hosted on US servers — Auto-restart: ENABLED', 'info');
        startSim();
        startUptime();
    }, 1400);
}

function stopServer() {
    if (!serverState.running) return;
    log('Stopping server...', 'warn');
    setTimeout(() => {
        if (serverState.players.length) log(`Disconnecting ${serverState.players.length} player(s)...`, 'info');
        log('Saving world...', 'info');
    }, 300);
    setTimeout(() => {
        log('World saved.', 'ok');
        log('Server stopped.', 'err');
        serverState.running = false;
        stopUptime();
        stopSim();
        uiMode('offline');
    }, 900);
}

function restartServer() {
    if (!serverState.running) return;
    log('Server restart requested...', 'warn');
    stopServer();
    setTimeout(startServer, 1400);
}

function forceSave() {
    if (!serverState.running) return;
    log('Forcing world save...', 'info');
    setTimeout(() => {
        log('World saved successfully', 'ok');
        log('Player data saved', 'ok');
    }, 400);
}

// ====== SIMULATION ======
function startSim() {
    serverState.simInt = setInterval(() => {
        serverState.ramUsed = (serverState.ramGB * (18 + Math.random() * 28) / 100);
        serverState.cpuUsage = 4 + Math.random() * 22;
        serverState.tps = 19.0 + Math.random() * 1.0;
        serverState.mspt = 18 + Math.random() * 22;
        updateMonitor();
    }, 2000);
}

function stopSim() {
    clearInterval(serverState.simInt);
    serverState.ramUsed = 0;
    serverState.cpuUsage = 0;
    serverState.tps = 20;
    serverState.mspt = 0;
    updateMonitor();
}

function startUptime() {
    serverState.uptime = 0;
    serverState.uptimeInt = setInterval(() => {
        serverState.uptime++;
        const h = Math.floor(serverState.uptime / 3600);
        const m = Math.floor((serverState.uptime % 3600) / 60);
        const s = serverState.uptime % 60;
        $('uptimeVal').textContent = h > 0 ? `${h}h ${m}m ${s}s` : `${m}m ${s}s`;
    }, 1000);
}

function stopUptime() {
    clearInterval(serverState.uptimeInt);
    serverState.uptime = 0;
    $('uptimeVal').textContent = '--';
}

function updateMonitor() {
    const gb = serverState.ramUsed;
    const cpu = serverState.cpuUsage;
    $('ramVal').textContent = gb.toFixed(1) + ' / ' + serverState.ramGB + ' GB';
    $('cpuVal').textContent = cpu.toFixed(1) + '%';
    $('ramFill').style.width = (gb / serverState.ramGB * 100) + '%';
    $('cpuFill').style.width = cpu + '%';
    $('ramUsed').textContent = gb.toFixed(1) + ' GB';
    $('ramFree').textContent = (serverState.ramGB - gb).toFixed(1) + ' GB';

    const t = serverState.tps;
    $('tpsVal').textContent = t.toFixed(1);
    $('tpsVal').style.color = serverState.running ? (t >= 19.5 ? 'var(--green)' : t >= 18 ? 'var(--gold)' : 'var(--red)') : 'var(--text3)';
    $('msptVal').textContent = serverState.mspt.toFixed(1) + 'ms';
}

// ====== CONSOLE ======
function log(text, type = 'info') {
    serverState.lines.push({ text, type, time: new Date().toLocaleTimeString() });
    $('consoleEmpty').style.display = 'none';
    const line = document.createElement('div');
    line.className = 'console-line ' + type;
    line.innerHTML = `<span class="time">[${new Date().toLocaleTimeString()}]</span> ${esc(text)}`;
    $('consoleBody').appendChild(line);
    $('consoleBody').scrollTop = $('consoleBody').scrollHeight;
    $('lineCount').textContent = serverState.lines.length + ' lines';
}

function sendCmd() {
    const inp = $('consoleInput');
    if (!inp || !serverState.running) return;
    const cmd = inp.value.trim();
    if (!cmd) return;
    log('> ' + cmd, 'cmd');
    handleCmd(cmd.toLowerCase());
    inp.value = '';
    inp.focus();
}

function handleCmd(cmd) {
    if (cmd === '/list' || cmd === 'list') {
        if (serverState.players.length === 0) log('0 of ' + serverState.maxPlayers + ' players online', 'info');
        else log(serverState.players.length + ' players: ' + serverState.players.join(', '), 'info');
    } else if (cmd.startsWith('/say ') || cmd.startsWith('say ')) {
        const msg = cmd.replace(/^\/?(say\s+)/i, '');
        log('[Server] ' + msg, 'info');
    } else if (cmd === '/tps' || cmd === 'tps') {
        log(`TPS 1m/5m/15m: ${serverState.tps.toFixed(1)}/${(serverState.tps-0.3).toFixed(1)}/${(serverState.tps-0.5).toFixed(1)}`, 'info');
    } else if (cmd === '/help' || cmd === 'help') {
        log('/help /list /tps /say /stop /crash /save-all /mods', 'dim');
    } else if (cmd === '/stop' || cmd === 'stop') {
        stopServer();
    } else if (cmd === '/save-all' || cmd === 'save-all') {
        forceSave();
    } else if (cmd === '/crash' || cmd === 'crash') {
        simCrash();
    } else if (cmd === '/mods' || cmd === 'mods') {
        log(`Installed mods: ${installedMods.length} mod(s)`, 'info');
        installedMods.forEach(m => log(`  ${m.name} — ${m.size}`, 'dim'));
    } else {
        log('Unknown. Type /help', 'warn');
    }
}

function clearConsole() {
    serverState.lines = [];
    $('consoleBody').querySelectorAll('.console-line').forEach(l => l.remove());
    $('consoleEmpty').style.display = serverState.running ? 'none' : 'flex';
    $('lineCount').textContent = '0 lines';
}

function exportLog() {
    if (!serverState.lines.length) return log('Nothing to export', 'warn');
    const text = serverState.lines.map(l => `[${l.time}] ${l.text}`).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text]));
    a.download = 'server-log-' + new Date().toISOString().slice(0,10) + '.txt';
    a.click();
    log('Log exported!', 'ok');
}

// ====== CRASH ======
function simCrash() {
    if (!serverState.running) return;
    serverState.crashes++;
    serverState.lastCrash = new Date().toLocaleTimeString();
    updateCrashUI();
    log('CRASH: java.lang.OutOfMemoryError: Java heap space', 'err');
    log('  at net.minecraft.server.MinecraftServer.main(...)', 'err');

    if (serverState.autoRestart) {
        const max = serverState.maxRestarts;
        if (max === 0 || serverState.restartCount < max) {
            serverState.restartCount++;
            log(`Auto-restarting in ${serverState.restartDelay}s (${serverState.restartCount}${max>0?'/'+max:''})...`, 'warn');
            serverState.running = false;
            stopUptime(); stopSim(); uiMode('offline');
            setTimeout(startServer, serverState.restartDelay * 1000);
        } else {
            log('Max restarts reached. Staying offline.', 'err');
            serverState.running = false;
            stopUptime(); stopSim(); uiMode('offline');
        }
    } else {
        serverState.running = false;
        stopUptime(); stopSim(); uiMode('offline');
    }
}

function resetCrashes() {
    serverState.crashes = 0;
    serverState.restartCount = 0;
    serverState.lastCrash = null;
    updateCrashUI();
}

function updateCrashUI() {
    const el = $('crashLog');
    el.style.display = serverState.crashes > 0 ? 'flex' : 'none';
    $('crashCount').textContent = serverState.crashes;
    $('lastCrash').textContent = serverState.lastCrash || '--';
}

// ====== PROPS ======
const propDescs = {
    'server-port':'Port for server connections',
    'max-players':'Max concurrent players',
    'view-distance':'Chunk render distance',
    'simulation-distance':'Entity simulation distance',
    'online-mode':'Mojang authentication',
    'difficulty':'Game difficulty',
    'gamemode':'Default game mode',
    'motd':'Server list message',
    'pvp':'Enable player combat',
    'hardcore':'Permadeath mode',
    'allow-nether':'Enable Nether',
    'allow-flight':'Override flight check',
    'spawn-protection':'Spawn protection radius',
    'spawn-animals':'Passive mobs',
    'spawn-monsters':'Hostile mobs',
    'enable-command-block':'Command blocks',
    'generate-structures':'Villages, temples etc.',
    'level-name':'World folder name',
    'level-type':'World generator',
    'max-world-size':'Max world border',
};

function renderProps() {
    const grid = $('propsGrid');
    const props = serverState.props;
    grid.innerHTML = Object.entries(props).map(([k, v]) => {
        const desc = propDescs[k] || '';
        let inp = '';
        if (k === 'difficulty') {
            inp = `<select class="prop-select" onchange="serverState.props['${k}']=this.value">${['peaceful','easy','normal','hard'].map(o => `<option ${v===o?'selected':''}>${o}</option>`).join('')}</select>`;
        } else if (k === 'gamemode') {
            inp = `<select class="prop-select" onchange="serverState.props['${k}']=this.value">${['survival','creative','adventure','spectator'].map(o => `<option ${v===o?'selected':''}>${o}</option>`).join('')}</select>`;
        } else if (k === 'level-type') {
            inp = `<select class="prop-select" onchange="serverState.props['${k}']=this.value">${['minecraft:default','minecraft:flat','minecraft:large_biomes','minecraft:amplified'].map(o => `<option value="${o}" ${v===o?'selected':''}>${o.replace('minecraft:','')}</option>`).join('')}</select>`;
        } else if (v === 'true' || v === 'false') {
            inp = `<label class="toggle"><input type="checkbox" ${v==='true'?'checked':''} onchange="serverState.props['${k}']=this.checked?'true':'false'"><span class="toggle-knob"></span></label>`;
        } else if (k === 'rcon.password') {
            inp = `<input type="password" class="prop-input" value="${v}" onchange="serverState.props['${k}']=this.value" placeholder="(not set)">`;
        } else {
            inp = `<input type="text" class="prop-input" value="${v}" onchange="serverState.props['${k}']=this.value">`;
        }
        return `<div class="prop-row"><div><span class="prop-name">${k}</span><span class="prop-desc">${desc}</span></div><div>${inp}</div></div>`;
    }).join('');
    serverState.maxPlayers = parseInt(props['max-players']) || 20;
}

function applyProps() { log('Server properties applied. Restart to take effect.', 'warn'); }

function resetProps() {
    if (!confirm('Reset ALL server properties to defaults?')) return;
    serverState.props = {
        'server-port':'25565','server-ip':'','max-players':'20','view-distance':'10',
        'simulation-distance':'10','spawn-protection':'16','online-mode':'true',
        'allow-flight':'false','allow-nether':'true','level-name':'world',
        'level-type':'minecraft:default','difficulty':'normal','gamemode':'survival',
        'hardcore':'false','pvp':'true','enable-command-block':'false',
        'spawn-animals':'true','spawn-monsters':'true','spawn-npcs':'true',
        'generate-structures':'true','max-world-size':'29999984',
        'motd':'A Minecraft Server — 32GB RAM • US Hosted',
        'enable-rcon':'false','rcon.password':'','rcon.port':'25575',
        'network-compression-threshold':'256','max-tick-time':'60000',
        'entity-broadcast-range-percentage':'100','prevent-proxy-connections':'false',
        'use-native-transport':'true','enforce-secure-profile':'true','sync-chunk-writes':'true'
    };
    renderProps();
    log('Server properties reset to defaults', 'info');
}

function syncQuick(key, val) {
    if (key === 'maxPlayers') {
        serverState.maxPlayers = parseInt(val) || 20;
        serverState.props['max-players'] = String(serverState.maxPlayers);
    } else if (key === 'viewDistance') {
        serverState.props['view-distance'] = val;
        serverState.props['simulation-distance'] = val;
    } else if (key === 'version') {
        if (serverState.running) log(`Version changed to ${val}. Restart required.`, 'warn');
    }
}

// ====== UI ======
function uiMode(mode) {
    const on = mode === 'running';
    $('btnStart').disabled = on;
    $('btnStop').disabled = !on;
    $('btnRestart').disabled = !on;
    $('btnSave').disabled = !on;
    $('consoleInput').disabled = !on;
    $('btnSend').disabled = !on;

    $('badgeDot').className = 'badge-dot ' + (on ? 'online' : 'offline');
    $('badgeLabel').textContent = on ? 'Online' : 'Offline';
    $('serverBadge').className = 'server-badge' + (on ? ' online' : '');

    if (!on) {
        $('consoleEmpty').style.display = 'flex';
        serverState.players = [];
        $('playerVal').textContent = '0 / ' + serverState.maxPlayers;
        $('playerList').textContent = 'No players online';
    }
    updateCrashUI();
}

function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

// ====== TABS ======
function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`)?.classList.add('active');
    document.getElementById('tab' + tab.charAt(0).toUpperCase() + tab.slice(1))?.classList.add('active');
    if (tab === 'mods') renderFileBrowser();
    if (tab === 'properties') renderProps();
}

// ====== VIRTUAL FILE SYSTEM ======
const virtualFS = {
    'mods': { type: 'folder', children: {} },
    'plugins': { type: 'folder', children: {} },
    'config': { type: 'folder', children: {} },
    'world': { type: 'folder', children: {} },
    'server.jar': { type: 'file', size: '48.2 MB' },
    'server.properties': { type: 'file', size: '2.1 KB' },
    'eula.txt': { type: 'file', size: '218 B' },
    'ops.json': { type: 'file', size: '32 B' },
    'whitelist.json': { type: 'file', size: '45 B' },
    'banned-players.json': { type: 'file', size: '28 B' }
};

function renderFileBrowser() {
    const container = document.getElementById('fileBrowser');
    if (!container) return;

    const entries = Object.entries(virtualFS).sort((a, b) => {
        if (a[1].type !== b[1].type) return a[1].type === 'folder' ? -1 : 1;
        return a[0].localeCompare(b[0]);
    });

    container.innerHTML = entries.map(([name, info]) => {
        const icon = info.type === 'folder' ? '📁' : getFileIcon(name);
        const size = info.size || '—';
        const childCount = info.type === 'folder' ? Object.keys(info.children || {}).length : 0;
        return `
            <div class="file-row" onclick="${info.type === 'folder' ? `toggleFolder('${name}')` : ''}">
                <span class="file-icon">${icon}</span>
                <span class="file-name">${name}</span>
                <span class="file-size">${info.type === 'folder' ? childCount + ' items' : size}</span>
                <span class="file-type">${info.type === 'folder' ? 'Folder' : name.split('.').pop().toUpperCase()}</span>
                <button class="file-del" onclick="event.stopPropagation();deleteFile('${name}')" title="Delete">🗑️</button>
            </div>
            ${info.type === 'folder' && info.open ? renderFolderChildren(name, info.children) : ''}
        `;
    }).join('');
}

function renderFolderChildren(parentName, children) {
    const entries = Object.entries(children || {});
    if (entries.length === 0) {
        return `<div class="file-row child empty"><span class="file-icon">—</span><span class="file-name" style="color:var(--text3);">Empty folder</span></div>`;
    }
    return entries.map(([name, info]) => {
        const icon = info.type === 'folder' ? '📁' : getFileIcon(name);
        return `
            <div class="file-row child">
                <span class="file-icon">${icon}</span>
                <span class="file-name">${name}</span>
                <span class="file-size">${info.size || '—'}</span>
                <span class="file-type">${info.type === 'folder' ? 'Folder' : name.split('.').pop().toUpperCase()}</span>
                <button class="file-del" onclick="event.stopPropagation();deleteChildFile('${parentName}','${name}')" title="Delete">🗑️</button>
            </div>
        `;
    }).join('');
}

function toggleFolder(name) {
    if (virtualFS[name] && virtualFS[name].type === 'folder') {
        virtualFS[name].open = !virtualFS[name].open;
        renderFileBrowser();
    }
}

function getFileIcon(name) {
    const ext = name.split('.').pop().toLowerCase();
    const map = { jar: '☕', zip: '📦', json: '📋', cfg: '⚙️', txt: '📄', yml: '📝', properties: '🔧', mcmeta: '📋', log: '📊' };
    return map[ext] || '📄';
}

function deleteFile(name) {
    if (confirm(`Delete "${name}"?`)) {
        delete virtualFS[name];
        const modsFolder = virtualFS['mods'];
        if (modsFolder && modsFolder.children) delete modsFolder.children[name];
        renderFileBrowser();
        renderInstalledMods();
        log(`Deleted: ${name}`, 'warn');
    }
}

function deleteChildFile(parent, name) {
    if (confirm(`Delete "${parent}/${name}"?`)) {
        if (virtualFS[parent] && virtualFS[parent].children) {
            delete virtualFS[parent].children[name];
        }
        renderFileBrowser();
        renderInstalledMods();
        log(`Deleted: ${parent}/${name}`, 'warn');
    }
}

function createFolder() {
    const name = prompt('Folder name:');
    if (!name || !name.trim()) return;
    const clean = name.trim().replace(/[^a-zA-Z0-9_\- ]/g, '');
    if (!clean) return;
    virtualFS[clean] = { type: 'folder', children: {}, open: true };
    renderFileBrowser();
    log(`Created folder: ${clean}`, 'ok');
}

// ====== FILE UPLOAD ======
function handleDrop(e) {
    e.preventDefault();
    document.getElementById('uploadZone')?.classList.remove('dragover');
    const files = e.dataTransfer.files;
    processUploads(files);
}

function handleFileSelect(e) {
    processUploads(e.target.files);
    e.target.value = '';
}

function processUploads(files) {
    Array.from(files).forEach(file => {
        const size = formatSize(file.size);
        const ext = file.name.split('.').pop().toLowerCase();

        if (ext === 'jar') {
            if (!virtualFS['mods'].children) virtualFS['mods'].children = {};
            virtualFS['mods'].children[file.name] = { type: 'file', size };
            addInstalledMod(file.name, 'Uploaded mod', '📦', size);
        } else if (['yml', 'yaml'].includes(ext)) {
            if (!virtualFS['plugins'].children) virtualFS['plugins'].children = {};
            virtualFS['plugins'].children[file.name] = { type: 'file', size };
        } else if (['cfg', 'json', 'properties', 'txt'].includes(ext)) {
            if (!virtualFS['config'].children) virtualFS['config'].children = {};
            virtualFS['config'].children[file.name] = { type: 'file', size };
        } else {
            virtualFS[file.name] = { type: 'file', size };
        }

        log(`Uploaded: ${file.name} (${size})`, 'ok');
    });

    renderFileBrowser();
    renderInstalledMods();
    document.getElementById('uploadZone')?.classList.remove('dragover');
}

function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// ====== MODRINTH API ======
const MODRINTH_API = 'https://api.modrinth.com/v2';

async function searchMods() {
    const query = document.getElementById('modSearchInput')?.value?.trim();
    const loader = document.getElementById('modLoader')?.value || 'fabric';
    const version = document.getElementById('modVersion')?.value || '1.20.1';
    const container = document.getElementById('modSearchResults');

    if (!container) return;
    if (!query || query.length < 2) {
        container.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text3);">Type at least 2 characters to search</div>';
        return;
    }

    container.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text3);">🔍 Searching Modrinth...</div>';

    try {
        const params = new URLSearchParams({ query, limit: '12', index: 'relevance' });
        const facets = JSON.stringify([['project_type:mod'], [`categories:${loader}`], [`versions:${version}`]]);
        params.set('facets', facets);

        const res = await fetch(`${MODRINTH_API}/search?${params}`, {
            headers: { 'User-Agent': 'MCServerHoster/1.0' }
        });

        if (!res.ok) throw new Error('API error');
        const data = await res.json();

        if (!data.hits || data.hits.length === 0) {
            container.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text3);">No mods found. Try different terms.</div>';
            return;
        }

        container.innerHTML = data.hits.map(mod => {
            const name = mod.title || mod.slug;
            const desc = (mod.description || '').substring(0, 100);
            const icon = mod.icon_url ? `<img src="${mod.icon_url}" style="width:24px;height:24px;border-radius:4px;">` : '📦';
            const downloads = mod.downloads ? (mod.downloads / 1000).toFixed(0) + 'K' : '';
            const installed = installedMods.some(m => m.name === name);
            return `
                <div class="mod-result ${installed ? 'installed' : ''}">
                    <span class="mod-result-icon">${icon}</span>
                    <div class="mod-result-info">
                        <div class="mod-result-name">${name} ${downloads ? `<span class="mod-dl-badge">${downloads} DL</span>` : ''}</div>
                        <div class="mod-result-desc">${desc}${desc.length >= 100 ? '...' : ''}</div>
                    </div>
                    <button class="btn-sm ${installed ? '' : 'primary'}" onclick="installMod('${escAttr(name)}', '${escAttr(mod.slug)}', '${escAttr((mod.description || '').substring(0, 80))}', '${escAttr(mod.icon_url || '')}')" ${installed ? 'disabled' : ''}>
                        ${installed ? '✓ Installed' : 'Install'}
                    </button>
                </div>
            `;
        }).join('');
    } catch (err) {
        container.innerHTML = '<div style="text-align:center;padding:20px;color:var(--red);">Failed to search Modrinth. Check your connection.</div>';
        console.warn('Modrinth search error:', err);
    }
}

// ====== INSTALLED MODS ======
let installedMods = [];

function installMod(name, slug, desc, iconUrl) {
    if (installedMods.some(m => m.name === name)) return;

    const size = (0.5 + Math.random() * 15).toFixed(1) + ' MB';
    installedMods.push({ name, slug, desc, icon: iconUrl || '📦', size, installedAt: new Date().toLocaleString() });

    if (!virtualFS['mods'].children) virtualFS['mods'].children = {};
    virtualFS['mods'].children[name + '.jar'] = { type: 'file', size };

    renderInstalledMods();
    refreshFileBrowserIfActive();
    if (document.getElementById('modSearchInput')?.value?.trim()) searchMods();
    log(`Installed mod: ${name} (${size})`, 'ok');
}

function addInstalledMod(name, desc, icon, size) {
    if (installedMods.some(m => m.name === name)) return;
    installedMods.push({ name, desc, icon, size, installedAt: new Date().toLocaleString(), uploaded: true });
}

function removeMod(name) {
    if (!confirm(`Remove "${name}"?`)) return;
    installedMods = installedMods.filter(m => m.name !== name);
    if (virtualFS['mods']?.children) {
        delete virtualFS['mods'].children[name + '.jar'];
        delete virtualFS['mods'].children[name];
    }
    renderInstalledMods();
    refreshFileBrowserIfActive();
    log(`Removed mod: ${name}`, 'warn');
}

function refreshFileBrowserIfActive() {
    if (document.getElementById('tabMods')?.classList.contains('active')) renderFileBrowser();
}

function clearMods() {
    if (!confirm('Remove ALL installed mods?')) return;
    installedMods = [];
    if (virtualFS['mods']) virtualFS['mods'].children = {};
    renderInstalledMods();
    renderFileBrowser();
    log('All mods removed', 'warn');
}

function renderInstalledMods() {
    const container = document.getElementById('installedMods');
    const count = document.getElementById('modCount');
    if (!container) return;
    if (count) count.textContent = installedMods.length;

    if (installedMods.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:16px;color:var(--text3);font-size:12px;">No mods installed yet. Search above or upload your own.</div>';
        return;
    }

    container.innerHTML = installedMods.map(m => `
        <div class="mod-result">
            <span class="mod-result-icon">${m.icon.startsWith('http') ? `<img src="${m.icon}" style="width:24px;height:24px;border-radius:4px;">` : m.icon}</span>
            <div class="mod-result-info">
                <div class="mod-result-name">${m.name}</div>
                <div class="mod-result-desc">${m.desc || ''} · ${m.size}</div>
            </div>
            <button class="file-del" onclick="removeMod('${escAttr(m.name)}')" title="Remove">🗑️</button>
        </div>
    `).join('');
}

function escAttr(s) {
    return s.replace(/\\/g, '\\\\').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ====== INIT ======
document.addEventListener('DOMContentLoaded', () => {
    renderProps();
    updateMemory();
    uiMode('offline');
});
