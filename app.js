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
        log('/help /list /tps /say /stop /crash /save-all', 'dim');
    } else if (cmd === '/stop' || cmd === 'stop') {
        stopServer();
    } else if (cmd === '/save-all' || cmd === 'save-all') {
        forceSave();
    } else if (cmd === '/crash' || cmd === 'crash') {
        simCrash();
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
        // Version tracking only — no server property to update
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

// ====== INIT ======
document.addEventListener('DOMContentLoaded', () => {
    renderProps();
    updateMemory();
    uiMode('offline');
});
