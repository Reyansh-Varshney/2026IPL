(() => {
    const dialog = document.getElementById('discover-dialog');
    const status = document.getElementById('discover-status');
    const results = document.getElementById('discover-results');
    const more = document.getElementById('discover-more');
    const search = document.getElementById('discover-search');
    let query = '';
    let page = 0;
    let controller;

    async function loadPage(reset) {
        controller?.abort();
        const request = new AbortController();
        controller = request;
        if (reset) {
            results.replaceChildren();
            query = document.getElementById('discover-query').value.trim();
            page = 0;
        }
        more.hidden = true;
        status.textContent = 'Loading public squads…';
        try {
            const config = window.IPL_CLOUD_CONFIG;
            const response = await fetch(new URL('/rest/v1/rpc/discover_squads', config.url), {
                method: 'POST',
                headers: { apikey: config.publishableKey, 'Content-Type': 'application/json' },
                body: JSON.stringify({ search: query, page }),
                signal: request.signal,
            });
            if (!response.ok) throw new Error('Discover unavailable');
            const squads = await response.json();
            if (request.signal.aborted) return;
            for (const squad of squads) {
                const item = document.createElement('li');
                const link = document.createElement('a');
                const url = new URL(location.pathname, location.origin);
                url.searchParams.set('squad', squad.share_token);
                link.href = url.href;
                link.className = 'font-bold underline';
                link.textContent = squad.name + (squad.team ? ' · ' + squad.team : '');
                item.append(link);
                results.append(item);
            }
            status.textContent = results.children.length ? '' : 'No published squads found.';
            more.hidden = squads.length < 25;
            page++;
        } catch {
            if (!request.signal.aborted) status.textContent = 'Could not load public squads. Try searching again.';
        }
    }

    document.getElementById('discover-button').onclick = () => {
        dialog.showModal();
        loadPage(true);
    };
    search.onsubmit = event => {
        event.preventDefault();
        loadPage(true);
    };
    more.onclick = () => loadPage(false);
    dialog.addEventListener('close', () => controller?.abort());
})();
