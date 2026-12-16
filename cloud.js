(() => {
    const config = window.IPL_CLOUD_CONFIG;
    const clerk = window.Clerk;
    const squadColumns = 'id,name,squad,share_token,discoverable,updated_at';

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
            const options = clerk ? { accessToken: async () => clerk.session?.getToken() ?? null } : undefined;
            return window.supabase.createClient(url.origin, config.publishableKey, options);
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
            if (!clerk) {
                const { data: { subscription } } = connection().auth.onAuthStateChange((_event, session) => {
                    setTimeout(() => callback(session), 0);
                });
                return () => subscription.unsubscribe();
            }
            const notify = () => callback(clerk.session && clerk.user ? {
                user: { id: clerk.user.id, email: clerk.user.primaryEmailAddress?.emailAddress },
            } : null);
            notify();
            return clerk.addListener(notify);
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
            if (clerk) return clerk.openSignIn();
            return result(connection().auth.signInWithOAuth({
                provider: 'google', options: { redirectTo: authRedirect() },
            }));
        },
        async signOut() {
            if (clerk) return clerk.signOut();
            await result(connection().auth.signOut({ scope: 'local' }));
        },
        async getManagerName() {
            const identity = await accountIdentity();
            if (!identity) return null;
            const profile = await result(connection().from('squad_profiles')
                .select('manager_name').eq('account_id', identity).maybeSingle());
            return profile?.manager_name ?? null;
        },
        async saveManagerName(name) {
            const identity = await accountIdentity();
            if (!identity) throw new Error('Sign in to save your manager name to your account.');
            const manager = String(name ?? '').trim().slice(0, 60);
            return result(connection().from('squad_profiles')
                .upsert({ account_id: identity, manager_name: manager }, { onConflict: 'account_id' })
                .select('manager_name').single());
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
        async setDiscoverable(id, listed) {
            const changed = await result(connection().rpc('set_squad_discoverable', { squad_id: id, listed }));
            if (changed === null) throw new Error('Saved squad unavailable.');
        },
        async createMcpToken(scope) {
            return result(connection().rpc('create_squad_mcp_token', { access_scope: scope }).single());
        },
        async listMcpTokens() {
            return result(connection().rpc('list_squad_mcp_tokens'));
        },
        async revokeMcpToken(id) {
            await result(connection().rpc('revoke_squad_mcp_token', { token_id: id }));
        },
        async shared(token) {
            if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token ?? '')) {
                return null;
            }
            return result(connection().rpc('get_shared_squad', { token }).maybeSingle());
        },
    };

    async function accountIdentity() {
        if (clerk) return clerk.user?.id ? 'clerk:' + clerk.user.id : null;
        const { data, error } = await connection().auth.getUser();
        if (error) throw new Error(error.message);
        return data.user?.id ? 'supabase:' + data.user.id : null;
    }
})();
