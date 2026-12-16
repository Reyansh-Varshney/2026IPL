module.exports = async (req, res) => (await import('../lib/mcp.mjs')).serve(req, res, false);
