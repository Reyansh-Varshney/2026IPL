const rosterSeason = 2027;
const rosterFile = './data/rosters-2027.json';
const publishedRoster = 'https://raw.githubusercontent.com/Reyansh-Varshney/2026IPL/main/data/rosters-2027.json';
let rosterSnapshot = null;
let rosterStatus = 'Checking for 2027 updates…';
let rosterRequest;

async function readRoster(url) {
    const response = await fetch(url, { cache: 'no-cache', signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error('Roster request failed');
    const snapshot = await response.json();
    if (snapshot.season !== rosterSeason || !snapshot.teams || !snapshot.source ||
        !['match-appearances', 'official-squads'].includes(snapshot.source.kind)) {
        throw new Error('Invalid season or source');
    }

    for (const [code, names] of Object.entries(snapshot.teams)) {
        if (code === 'CUSTOM' || !Object.hasOwn(rawData, code) || !Array.isArray(names) ||
            !names.length || names.some(name => typeof name !== 'string' || !name.trim() || name.length > 120)) {
            throw new Error('Invalid team roster');
        }
    }
    return snapshot;
}

function renderRosterSource() {
    const code = APP_STATE.currentTeam;
    const snapshot = rosterSnapshot;
    const teams = snapshot?.teams ?? {};
    const count = Object.keys(teams).length;
    const label = snapshot?.source.kind === 'official-squads' ? '2027 published squad' : '2027 match appearances';
    const source = document.getElementById('roster-source');
    if (code === 'CUSTOM') {
        source.textContent = count === Object.keys(rawData).length - 1 ? label : '2027 updates and 2026 references';
    } else {
        source.textContent = Object.hasOwn(teams, code) ? label : '2026 squad reference';
    }
    document.getElementById('roster-status').textContent = rosterStatus;
}

async function refreshRosters() {
    if (rosterRequest) return rosterRequest;

    const button = document.getElementById('refresh-rosters');
    if (button) button.disabled = true;
    rosterStatus = 'Checking for 2027 updates…';
    renderRosterSource();

    rosterRequest = (async () => {
        // Published static sites can lag behind a scheduled commit, so also check main.
        const urls = location.hostname.endsWith('.github.io') ? [publishedRoster, rosterFile] : [rosterFile];
        for (const url of urls) {
            try {
                const snapshot = await readRoster(url);
                if (rosterSnapshot?.through && (!snapshot.through || snapshot.through < rosterSnapshot.through)) {
                    continue;
                }
                for (const [code, names] of Object.entries(snapshot.teams)) {
                    rawData[code].players = [...new Set(names.map(name => name.trim()))];
                }
                rosterSnapshot = snapshot;
                rosterStatus = Object.keys(snapshot.teams).length
                    ? `${snapshot.source.name}${snapshot.through ? ' · ' + snapshot.through : ''}`
                    : '2027 data pending';
                return;
            } catch {
                // Try the bundled snapshot if the published copy cannot be loaded.
            }
        }
        rosterStatus = 'Update unavailable';
    })();

    try {
        await rosterRequest;
    } finally {
        rosterRequest = null;
        if (button) button.disabled = false;
        renderAll();
    }
}
