(() => {
    const config = window.IPL_CLOUD_CONFIG;
    const clerk = window.Clerk;
    const squadColumns = 'id,name,squad,share_token,updated_at';

    function isPublicKey(key) {
        if (typeof key !== 'string') return false;
        if (key.startsWith('sb_publishable_')) return true;
        try {
            const payload = key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
            return JSON.parse(atob(payload)).role === 'anon';
        } catch {
            return false;
        }
    }

    function createClient() {
        if (!window.supabase || !isPublicKey(config?.publishableKey)) return null;
        try {
            const url = new URL(config.url);
            if (url.protocol !== 'https:' && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
                return null;
            }
            return window.supabase.createClient(url.origin, config.publishableKey, {
                accessToken: async () => clerk.session?.getToken() ?? null,
            });
        } catch {
            return null;
        }
    }

    const client = createClient();

    function connection() {
        if (!client) throw new Error('Clubhouse accounts are unavailable.');
        return client;
    }

    async function result(request) {
        const { data, error } = await request;
        if (error) throw new Error(error.message);
        return data;
    }

    function ownedSquads() {
        return connection().from('saved_squads');
    }

    function authRedirect() {
        const url = new URL(window.location.href);
        url.search = '';
        url.hash = '';
        return url.href;
    }

    window.SquadCloud = {
        configured: Boolean(client),
        onAuth(callback) {
            const notify = () => callback(clerk.session && clerk.user ? {
                user: { id: clerk.user.id, email: clerk.user.primaryEmailAddress?.emailAddress },
            } : null);
            notify();
            return clerk.addListener(notify);
        },
        async signInWithGoogle() {
            clerk.openSignIn();
        },
        async signOut() {
            await clerk.signOut();
        },
        async list() {
            return result(ownedSquads().select(squadColumns).order('updated_at', { ascending: false }));
        },
        async save({ id, name, squad }) {
            const values = { name: name.trim(), squad };
            const query = id ? ownedSquads().update(values).eq('id', id) : ownedSquads().insert(values);
            return result(query.select(squadColumns).single());
        },
        async remove(id) {
            await result(ownedSquads().delete().eq('id', id).select('id').single());
        },
        async share(id) {
            const token = await result(connection().rpc('enable_squad_share', { squad_id: id }));
            if (!token) throw new Error('Saved squad unavailable.');
            return token;
        },
        async unshare(id) {
            return result(connection().rpc('disable_squad_share', { squad_id: id }).single());
        },
        async shared(token) {
            if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token ?? '')) {
                return null;
            }
            return result(connection().rpc('get_shared_squad', { token }).maybeSingle());
        },
    };
})();
