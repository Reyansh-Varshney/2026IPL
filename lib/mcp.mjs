import { readFile } from 'node:fs/promises';

const site = 'https://ipl-squad-studio.vercel.app';
const supabase = process.env.SQUAD_SUPABASE_URL || 'https://bncdjsiiaflhtojobyhi.supabase.co';
const key = process.env.SQUAD_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_usWPZdb6meTplXh-ksn8NA_nBGybFsK';
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const protocols = ['2025-11-25', '2025-06-18', '2025-03-26'];

const str = { type: 'string' };
const page = { type: 'integer', minimum: 0, maximum: 1000 };
const id = { type: 'string', format: 'uuid' };
function tool(name, description, properties, required = []) {
    return { name, description, inputSchema: { type: 'object', properties, required, additionalProperties: false },
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } };
}

const tools = [
    tool('search', 'Search squads their owners published in Discover. Use fetch with a result ID to read a full published squad.', { query: str, page }, ['query']),
    tool('fetch', 'Read one squad published in Discover using its result ID.', { id }, ['id']),
    tool('roster_snapshot', 'Read the published 2027 roster source and player names by team.', {}),
];

class RequestError extends Error {
    constructor(message) { super(message); }
}

async function rpc(name, parameters) {
    const reply = await fetch(supabase + '/rest/v1/rpc/' + name, {
        method: 'POST', signal: AbortSignal.timeout(8000),
        headers: { apikey: key, 'Content-Type': 'application/json' },
        body: JSON.stringify(parameters),
    });
    if (!reply.ok) {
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

async function runTool(name, args) {
    if (name === 'search') {
        const rows = await rpc('discover_squads', { search: args.query, page: args.page ?? 0 });
        return { results: rows.map(row => ({ id: row.share_token, title: row.name, url: url(row.share_token), team: row.team })) };
    }
    if (name === 'fetch') {
        const [row] = await rpc('get_discoverable_squad', { token: args.id });
        if (!row) throw new RequestError('Shared squad not found.');
        return { id: args.id, title: row.name, text: JSON.stringify(row.squad), url: url(args.id), metadata: { updated_at: row.updated_at } };
    }
    if (name === 'roster_snapshot') {
        return JSON.parse(await readFile(new URL('../data/rosters-2027.json', import.meta.url), 'utf8'));
    }
}

export async function serve(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version');
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).end();
    }
    let msg;
    try { msg = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
    catch { return res.status(400).json({ jsonrpc:'2.0', id:null, error:{ code:-32700, message:'Parse error' } }); }
    const fail = (code, message, status = 200) => res.status(status).json({ jsonrpc:'2.0', id:msg?.id ?? null, error:{ code, message } });
    if (msg?.jsonrpc !== '2.0' || typeof msg.method !== 'string') return fail(-32600,'Invalid request',400);
    if (!Object.hasOwn(msg, 'id')) return res.status(202).end();
    const send = result => res.status(200).json({ jsonrpc:'2.0', id:msg.id, result });
    switch (msg.method) {
    case 'initialize': {
        const requested = msg.params?.protocolVersion;
        return send({ protocolVersion: protocols.includes(requested) ? requested : protocols[0],
            serverInfo:{ name:'ipl-squad-studio', version:'1.0.0' }, capabilities:{ tools:{} },
            instructions:'This server is public and read-only. It only searches published Discover squads and reads the published roster.' });
    }
    case 'ping': return send({});
    case 'tools/list': return send({ tools });
    case 'tools/call': {
        const selected = tools.find(t => t.name === msg.params?.name);
        if (!selected) return fail(-32602,'Tool is unavailable for this connection.');
        const args = msg.params.arguments ?? {};
        if (!validate(selected.inputSchema,args)) return fail(-32602,'Tool arguments do not match its schema.');
        try {
            const result = await runTool(selected.name,args);
            return send({ content:[{ type:'text', text:JSON.stringify(result) }], structuredContent:result });
        } catch (error) {
            return send({ isError:true, content:[{ type:'text', text:error instanceof RequestError ? error.message : 'The squad service is unavailable.' }] });
        }
    }
    default: return fail(-32601,'Method not found.');
    }
}
