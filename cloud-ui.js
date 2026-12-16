const byId = id => document.getElementById(id);

function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
}

function action(label, handler) {
    const button = element('button', label, 'neo-btn bg-white px-2 py-1 text-xs');
    button.type = 'button';
    button.onclick = handler;
    return button;
}

const accountDialog = byId('account-dialog');
const accountStatus = byId('account-status');
accountDialog.querySelector('[data-close]').onclick = () => accountDialog.close();
let cloudSession = null;
let savedPlanId = null;
let sharedDraft = null;

function exportPlanData() {
    const code = APP_STATE.currentTeam;
    const { xi, impact, captain, notes, customPlayers } = getTeam();
    return {
        version: 1, code, manager: APP_STATE.managerName, xi, impact, captain, notes,
        custom: customPlayers.map(name => ({ name, role: getRole(name) })),
        team: code === 'CUSTOM' ? { name: rawData.CUSTOM.name, color: rawData.CUSTOM.colorHex } : null
    };
}

function openPlan(plan) {
    const data = plan.squad;
    const validName = name => typeof name === 'string' && name.length > 0 && name.length <= 120;
    if (data?.version !== 1 || !Object.hasOwn(APP_STATE.teams, data.code) ||
        !Array.isArray(data.xi) || data.xi.length > 11 || !data.xi.every(validName)) {
        throw new Error('This plan could not be opened.');
    }

    const { code } = data;
    const xi = [...new Set(data.xi)];
    const impact = validName(data.impact) && !xi.includes(data.impact) ? data.impact : null;
    const notes = Object.create(null);
    for (const name of [...xi, impact].filter(Boolean)) {
        if (typeof data.notes?.[name] === 'string') notes[name] = data.notes[name].slice(0, 1000);
    }

    const customPlayers = [];
    for (const player of Array.isArray(data.custom) ? data.custom.slice(0, 250) : []) {
        if (!validName(player?.name) || !["Batter", "Bowler", "WK-Batter", "All-Rounder"].includes(player.role)) continue;
        if (!Object.hasOwn(roleMap, player.name)) {
            Object.defineProperty(roleMap, player.name, { value: player.role, configurable: true, writable: true, enumerable: true });
        }
        customPlayers.push(player.name);
    }
    if (code === 'CUSTOM' && validName(data.team?.name) && /^#[0-9a-f]{6}$/i.test(data.team.color)) {
        rawData.CUSTOM.name = data.team.name;
        rawData.CUSTOM.colorHex = data.team.color;
    }

    APP_STATE.teams[code] = { xi, impact, captain: xi.includes(data.captain) ? data.captain : null, notes, customPlayers };
    byId('manager-name').value = typeof data.manager === 'string' ? data.manager.slice(0, 60) : '';
    updateManagerName(byId('manager-name').value);
    switchTeam(code);
}

async function withAccount(task) {
    accountStatus.textContent = '';
    const controls = [...accountDialog.querySelectorAll('button:not([data-close])')];
    controls.forEach(control => control.disabled = true);
    try {
        await task();
    } catch (error) {
        accountStatus.textContent = error.message || 'The request failed. Try again.';
    } finally {
        controls.forEach(control => control.disabled = false);
    }
}

function shareUrl(token) {
    const url = new URL(location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('squad', token);
    byId('share-link').value = url.href;
    byId('share-link-area').hidden = false;
}

async function renderSavedPlans() {
    const list = byId('saved-plans');
    list.replaceChildren();
    if (!cloudSession) return;
    const plans = await SquadCloud.list();
    list.replaceChildren(...plans.map(plan => {
        const item = element('li', undefined, 'saved-row');
        item.append(element('strong', plan.name));
        item.append(action('Open', () => withAccount(async () => {
            openPlan(plan);
            savedPlanId = plan.id;
            byId('plan-name').value = plan.name;
            accountDialog.close();
        })));
        item.append(action(plan.share_token ? 'Get link' : 'Share', () => withAccount(async () => {
            shareUrl(plan.share_token || await SquadCloud.share(plan.id));
            await renderSavedPlans();
        })));
        if (plan.share_token) item.append(action('Revoke', () => withAccount(async () => {
            await SquadCloud.unshare(plan.id);
            byId('share-link-area').hidden = true;
            await renderSavedPlans();
            accountStatus.textContent = 'Link revoked.';
        })));
        return item;
    }));
    if (!plans.length) list.append(element('li', 'No saved squads yet.', 'empty'));
}

async function renderAccount(session) {
    if (cloudSession?.user.id !== session?.user.id) savedPlanId = null;
    cloudSession = session;
    byId('account-button').textContent = session ? 'My squads' : 'Account';
    byId('signed-out').hidden = Boolean(session);
    byId('signed-in').hidden = !session;
    byId('account-user').textContent = session?.user.email || '';
    if (!session) byId('share-link-area').hidden = true;
    if (accountDialog.open) await renderSavedPlans();
}

byId('account-button').onclick = () => {
    accountDialog.showModal();
    if (!window.SquadCloud?.configured) accountStatus.textContent = 'Cloud accounts are unavailable on this instance.';
    else if (cloudSession) withAccount(renderSavedPlans);
};
byId('share-squad').onclick = () => {
    byId('account-button').click();
    if (cloudSession) byId('plan-name').focus();
};
byId('email-account').hidden = true;
byId('google-sign-in').onclick = () => {
    accountDialog.close();
    SquadCloud.signInWithGoogle();
};
byId('email-account').onsubmit = event => {
    event.preventDefault();
    withAccount(async () => {
        const email = byId('account-email').value;
        const password = byId('account-password').value;
        const signup = event.submitter?.value === 'signup';
        const response = signup ? await SquadCloud.signUp(email, password) : await SquadCloud.signIn(email, password);
        if (signup && !response.session) accountStatus.textContent = 'Check your email to confirm your account.';
        if (response.session) byId('account-password').value = '';
    });
};
byId('sign-out').onclick = () => withAccount(() => SquadCloud.signOut());
byId('save-plan').onsubmit = event => {
    event.preventDefault();
    withAccount(async () => {
        const name = byId('plan-name').value.trim();
        if (!name) throw new Error('Enter a name for your squad.');
        const id = event.submitter?.value === 'new' ? null : savedPlanId;
        const saved = await SquadCloud.save({ id, name, squad: exportPlanData() });
        savedPlanId = saved.id;
        await renderSavedPlans();
        accountStatus.textContent = 'Squad saved.';
    });
};
byId('copy-link').onclick = () => withAccount(async () => {
    const input = byId('share-link');
    input.select();
    try {
        await navigator.clipboard.writeText(input.value);
        accountStatus.textContent = 'Link copied.';
    } catch {
        accountStatus.textContent = 'Select and copy the link.';
    }
});
byId('open-shared').onclick = () => {
    try {
        openPlan(sharedDraft);
        savedPlanId = null;
        byId('plan-name').value = sharedDraft.name;
        byId('shared-summary').textContent = sharedDraft.name + ' opened as a copy.';
        byId('open-shared').hidden = true;
    } catch (error) {
        byId('shared-summary').textContent = error.message;
    }
};

async function startCloud() {
    const shareToken = new URLSearchParams(location.search).get('squad');
    if (!window.SquadCloud?.configured) {
        byId('signed-out').querySelectorAll('button, input').forEach(control => control.disabled = true);
        if (shareToken) {
            byId('shared-notice').hidden = false;
            byId('shared-summary').textContent = 'Shared squads are unavailable on this instance.';
        }
        return;
    }

    SquadCloud.onAuth(session => renderAccount(session).catch(error => { accountStatus.textContent = error.message; }));
    if (!shareToken) return;
    byId('shared-notice').hidden = false;
    try {
        sharedDraft = await SquadCloud.shared(shareToken);
        byId('shared-summary').textContent = sharedDraft ? 'Shared squad · ' + sharedDraft.name : 'This squad link is unavailable.';
        byId('open-shared').hidden = !sharedDraft;
    } catch {
        byId('shared-summary').textContent = 'The shared squad could not be loaded.';
    }
}

function loadAuthScript(src, publishableKey) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        if (publishableKey) script.dataset.clerkPublishableKey = publishableKey;
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
    });
}

(async () => {
    try {
        await Promise.all([
            loadAuthScript('https://upright-elk-3337.clerk.accounts.dev/npm/@clerk/clerk-js@5/dist/clerk.browser.js', "pk_test_dXByaWdodC1lbGstMzMzNy5jbGVyay5hY2NvdW50cy5kZXYk"),
            loadAuthScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js'),
        ]);
        await window.Clerk.load();
        await loadAuthScript('cloud.js');
    } finally {
        await startCloud();
    }
})().catch(() => {
    accountStatus.textContent = 'Could not load Clerk. Reload to try again.';
});
