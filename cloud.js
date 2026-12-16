(() => {
    const config = window.IPL_CLOUD_CONFIG;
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
            return window.supabase.createClient(url.origin, config.publishableKey);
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
        async session() {
            return (await result(connection().auth.getSession())).session;
        },
        onAuth(callback) {
            const { data: { subscription } } = connection().auth.onAuthStateChange((_event, session) => {
                // The callback may make requests with the same client after its auth lock clears.
                setTimeout(() => callback(session), 0);
            });
            return () => subscription.unsubscribe();
        },
        async signIn(email, password) {
            return result(connection().auth.signInWithPassword({ email, password }));
        },
        async signUp(email, password) {
            return result(connection().auth.signUp({
                email, password, options: { emailRedirectTo: authRedirect() },
            }));
        },
        async signInWithGoogle() {
            return result(connection().auth.signInWithOAuth({
                provider: 'google',
                options: { redirectTo: authRedirect() },
            }));
        },
        async signOut() {
            await result(connection().auth.signOut({ scope: 'local' }));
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
