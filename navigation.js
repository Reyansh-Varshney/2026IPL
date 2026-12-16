(() => {
    const mobile = matchMedia('(max-width: 767px)');
    const workspace = document.getElementById('workspace');
    const links = [...document.querySelectorAll('[data-workspace-link]')];

    function activate(focus = false) {
        const active = links.find(link => link.hash === location.hash) || links[0];
        workspace.dataset.activePanel = active.dataset.workspaceLink;
        links.forEach(link => {
            if (link === active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
        if (active.hash === '#summary') renderStats();
        if (focus) {
            const section = document.getElementById(active.dataset.workspaceLink);
            section.focus({ preventScroll: true });
            section.scrollIntoView({ block: 'start' });
        }
    }

    links.forEach(link => link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        activate(true);
    }));
    window.addEventListener('hashchange', () => activate(true));
    mobile.addEventListener('change', () => activate());
    window.addEventListener('squadplanopened', () => {
        if (!mobile.matches) return;
        history.replaceState(null, '', '#lineup');
        activate(true);
    });
    activate();
})();
