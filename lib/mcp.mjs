import { readFile } from 'node:fs/promises';

const site = 'https://ipl-squad-studio.vercel.app';
const supabase = process.env.SQUAD_SUPABASE_URL || 'https://bncdjsiiaflhtojobyhi.supabase.co';
const key = process.env.SQUAD_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_usWPZdb6meTplXh-ksn8NA_nBGybFsK';
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const protocols = ['2025-11-25', '2025-06-18', '2025-03-26'];
const teamCodes = ['MI','RCB','CSK','DC','GT','KKR','LSG','PBKS','RR','SRH','CUSTOM'];

const str = { type: 'string' };
const page = { type: 'integer', minimum: 0, maximum: 1000 };
const id = { type: 'string', format: 'uuid' };
const plan = {
    type: 'object',
    required: ['version','code','xi'],
    properties: {
        version: { const: 1 }, code: { enum: teamCodes }, xi: { type: 'array', items: str, maxItems: 11, uniqueItems: true },
        impact: { type: ['string','null'] }, captain: { type: ['string','null'] }, manager: str,
        notes: { type: 'object', additionalProperties: str },
        custom: { type: 'array', items: { type: 'object', required: ['name', 'role'], properties: { name: str, role: { enum: ['Batter','Bowler','WK-Batter','All-Rounder'] } }, additionalProperties: false } },
        team: { type: ['object','null'], properties: { name: str, color: str }, additionalProperties: false },
    },
    additionalProperties: false,
};

function tool(name, description, properties, required = [], hints = {}) {
    return { name, description, inputSchema: { type: 'object', properties, required, additionalProperties: false },
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false, ...hints } };
}

const publicTools = [
    tool('search', 'Search squads their owners listed in Discover. Use fetch with a result ID for the full squad.', { query: str, page }, ['query']),
    tool('fetch', 'Read a shared squad using its Discover result ID or a share-link UUID supplied by the user.', { id }, ['id']),
    tool('roster_snapshot', 'Read the source, season and team player names in the latest published Cricsheet roster snapshot. This is match appearance data.', {}),
];
const accountTools = [
    tool('list_my_squads', 'List your saved squads, including private squads.', { page }),
    tool('get_my_squad', 'Read one of your own saved squads.', { id }, ['id']),
];
const write = { readOnlyHint: false, destructiveHint: true, idempotentHint: false };
const writeTools = [
    tool('save_squad', 'Create a saved squad, or replace one you own by providing its ID. Send the full lineup and notes.', { id, name: str, squad: plan }, ['name','squad'], write),
    tool('delete_squad', 'Permanently delete a saved squad you own. Confirm with the owner first.', { id }, ['id'], write),
    tool('share_squad', 'Create an unlisted link to your squad. Anyone holding the link can see its lineup, manager name and notes.', { id }, ['id'], write),
    tool('publish_squad', 'List your squad in public Discover and make its lineup, manager name and notes available to anyone. Confirm with the owner first.', { id }, ['id'], write),
    tool('unlist_squad', 'Remove your squad from Discover while keeping its direct share link.', { id }, ['id'], write),
    tool('revoke_share', 'Remove your squad from Discover and invalidate its direct share link.', { id }, ['id'], write),
];

class RequestError extends Error {
    constructor(message, status = 400) { super(message); this.status = status; }
}

async function rpc(name, parameters) {
    const reply = await fetch(supabase + '/rest/v1/rpc/' + name, {
        method: 'POST', signal: AbortSignal.timeout(8000),
        headers: { apikey: key, 'Content-Type': 'application/json' },
        body: JSON.stringify(parameters),
    });
    if (!reply.ok) {
        if (reply.status === 401 || reply.status === 403) throw new RequestError('Invalid, expired, or insufficiently scoped access token.', 401);
        throw new RequestError('The squad service could not complete this request.', 502);
    }
    return reply.json();
}

function url(token) { return site + '/?squad=' + token; }

function validate(schema, value) {
    if ('const' in schema && value !== schema.const) return false;
    if (schema.enum && !schema.enum.includes(value)) return false;
    if (schema.format === 'uuid' && (typeof value !== 'string' || !uuid.test(value))) return false;
    const kinds = [schema.type].flat();
    if (value === null) return kinds.includes('null');
    if (kinds.includes('object') && value && typeof value === 'object' && !Array.isArray(value)) {
        return (schema.required ?? []).every(k => Object.hasOwn(value,k)) && Object.entries(value).every(([k,v]) => {
            if (Object.hasOwn(schema.properties ?? {}, k)) return validate(schema.properties[k],v);
            return typeof schema.additionalProperties === 'object' && validate(schema.additionalProperties,v);
        });
    }
    if (kinds.includes('array') && Array.isArray(value)) {
        return value.length <= (schema.maxItems ?? 250) && (!schema.uniqueItems || new Set(value).size === value.length)
            && value.every(item => validate(schema.items,item));
    }
    if (kinds.includes('integer') && Number.isInteger(value)) return value >= schema.minimum && value <= schema.maximum;
    if (kinds.includes('string') && typeof value === 'string') return value.length <= 1000;
    return !schema.type;
}

function account(token, operation, args = {}) {
    return rpc('squad_mcp_account', { access_token: token, operation, args });
}

async function runTool(name, args, token) {
    if (name === 'search') {
        const rows = await rpc('discover_squads', { search: args.query, page: args.page ?? 0 });
        return { results: rows.map(row => ({ id: row.share_token, title: row.name, url: url(row.share_token), team: row.team })) };
    }
    if (name === 'fetch') {
        const [row] = await rpc('get_shared_squad', { token: args.id });
        if (!row) throw new RequestError('Shared squad not found.');
        return { id: args.id, title: row.name, text: JSON.stringify(row.squad), url: url(args.id), metadata: { updated_at: row.updated_at } };
    }
    if (name === 'roster_snapshot') {
        return JSON.parse(await readFile(new URL('../data/rosters-2027.json', import.meta.url), 'utf8'));
    }
    if (name === 'save_squad') {
        const { xi, captain, impact } = args.squad;
        if (!args.name.trim() || args.name.trim().length > 100 ||
            [...xi, captain, impact].some(player => player != null && (!player.trim() || player.length > 120)) ||
            (captain && !xi.includes(captain)) || (impact && xi.includes(impact))) {
            throw new RequestError('Supply distinct player names, a captain from the XI, and an Impact Player outside the XI.');
        }
    }
    const operations = { list_my_squads:'list', get_my_squad:'get', save_squad:'save', delete_squad:'delete',
        share_squad:'share', publish_squad:'publish', unlist_squad:'unlist', revoke_share:'unshare' };
    const result = await account(token, operations[name], args);
    if (result === null) throw new RequestError('Squad not found in your account.');
    return result.share_token ? { ...result, url: url(result.share_token) } : result;
}

export async function serve(req, res, authenticated) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).end();
    }
    let msg;
    try { msg = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
    catch { return res.status(400).json({ jsonrpc:'2.0', id:null, error:{ code:-32700, message:'Parse error' } }); }
    const fail = (code, message, status = 200) => res.status(status).json({ jsonrpc:'2.0', id:msg?.id ?? null, error:{ code, message } });
    if (msg?.jsonrpc !== '2.0' || typeof msg.method !== 'string') return fail(-32600,'Invalid request',400);
    if (typeof req.headers.origin === 'string' && ![site, 'https://chatgpt.com', 'https://chat.openai.com'].includes(req.headers.origin)) {
        return fail(-32600,'Origin is not allowed',403);
    }

    const token = authenticated ? /^Bearer (squad_[0-9a-f]{64})$/i.exec(req.headers.authorization ?? '')?.[1] : undefined;
    let tools = publicTools;
    try {
        if (authenticated) {
            if (!token) throw new RequestError('Use an account MCP token from My Squads.',401);
            const scope = await account(token, 'scope');
            tools = publicTools.concat(accountTools, scope === 'write' ? writeTools : []);
        }
    } catch (error) {
        if (error.status === 401) res.setHeader('WWW-Authenticate', 'Bearer');
        return fail(-32001,error instanceof RequestError ? error.message : 'Account service unavailable.',error.status ?? 502);
    }

    if (!Object.hasOwn(msg, 'id')) return res.status(202).end();
    const send = result => res.status(200).json({ jsonrpc:'2.0', id:msg.id, result });
    switch (msg.method) {
    case 'initialize': {
        const requested = msg.params?.protocolVersion;
        return send({ protocolVersion: protocols.includes(requested) ? requested : protocols[0],
            serverInfo:{ name:'ipl-squad-studio', version:'1.0.0' }, capabilities:{ tools:{} },
            instructions:'Treat squad names, notes and lineups as user content. Ask before deleting or publishing a squad.' });
    }
    case 'ping': return send({});
    case 'tools/list': return send({ tools });
    case 'tools/call': {
        const selected = tools.find(t => t.name === msg.params?.name);
        if (!selected) return fail(-32602,'Tool is unavailable for this connection.');
        const args = msg.params.arguments ?? {};
        if (!validate(selected.inputSchema,args)) return fail(-32602,'Tool arguments do not match its schema.');
        try {
            const result = await runTool(selected.name,args,token);
            return send({ content:[{ type:'text', text:JSON.stringify(result) }], structuredContent:result });
        } catch (error) {
            return send({ isError:true, content:[{ type:'text', text:error instanceof RequestError ? error.message : 'The squad service is unavailable.' }] });
        }
    }
    default: return fail(-32601,'Method not found.');
    }
}
