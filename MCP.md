# Squad Studio MCP

The Discover directory and public MCP tools show squads the owner explicitly
publishes. A squad shared only by link stays out of search. Anyone with a valid
direct link can open it until the owner revokes it, including through the MCP
`fetch` tool. Publishing exposes the lineup, manager name and notes. Unlisting
keeps the direct link active. Revoking a link also removes the squad from Discover.

## Connect ChatGPT for public squad research

1. In ChatGPT on the web, open **Settings → Apps → Advanced settings** and enable
   **Developer mode**. Availability depends on your plan and workspace policy.
2. Go back to **Apps**, choose **Create app** or **Create**, and name it
   **IPL Squad Studio**.
3. Enter the deployed server URL `https://ipl-squad-studio.vercel.app/api/mcp`
   and choose **No Authentication**. Use Streamable HTTP if the form asks for a
   transport. ChatGPT can import the tools directly from the server.
4. Start a chat, add **IPL Squad Studio** from the apps/tools picker, and ask,
   for example, “Find published CSK squads and compare their playing XIs.”
   If no squads match, publish one through **My squads → Publish** first.

The public server implements ChatGPT's `search` and `fetch` tool response
formats. It also exposes `roster_snapshot` for the current published player
data. The ChatGPT connection is a custom app for your workspace. It is not a
listing in the ChatGPT app directory.

See [ChatGPT Developer mode](https://developers.openai.com/api/docs/guides/developer-mode)
and [building MCP servers for ChatGPT](https://developers.openai.com/api/docs/mcp).

## Account access for MCP clients supporting headers

| Mode | URL path | Can do |
| --- | --- | --- |
| Public | `/api/mcp` | Search Discover, open shared links, read the roster snapshot |
| Account, read only | `/api/mcp-account` | Public tools and read your saved squads |
| Account, read/write | `/api/mcp-account` | Read, create, replace, delete, publish, unlist, share and revoke your saved squads |

1. Sign in to Squad Studio. Open **My squads → AI access** and create a token
   with the scope you want. The app displays the token once. It expires after 30
   days and you can revoke it from the same panel.
2. Configure a remote Streamable HTTP connection to
   `https://ipl-squad-studio.vercel.app/api/mcp-account`.
3. Set the request header `Authorization: Bearer <token>` through the MCP
   client's secure settings. Keep the token out of URLs, chats, and source
   control.

For example, a client that accepts JSON configuration with custom headers can
use the following shape. Check your client's exact settings format.

```json
{
  "mcpServers": {
    "squad-studio-account": {
      "url": "https://ipl-squad-studio.vercel.app/api/mcp-account",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

ChatGPT's custom-app form does not accept an arbitrary account bearer header.
Use the unauthenticated custom app in ChatGPT. The account endpoint supports
bearer tokens for general MCP clients. Private read/write inside ChatGPT would
require a separate OAuth integration.

### Verify a connection manually

```sh
curl https://ipl-squad-studio.vercel.app/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","clientInfo":{"name":"smoke-test","version":"1.0.0"},"capabilities":{}}}'
```

Send `tools/list` to enumerate the tools for that connection. Send a
`tools/call` request with `{"name":"search","arguments":{"query":"CSK"}}` in
`params`. For the authenticated endpoint pass the bearer header on every
request, including initialization and listing. The server is stateless and
does not create MCP session IDs.

### Deploy your own instance

Apply the SQL migrations in order to the Supabase project. Enable the Clerk
third-party issuer before using the Clerk preview for account operations. The
previous Clerk migration is tied to this project's development issuer. Set
`SQUAD_SUPABASE_URL` and `SQUAD_SUPABASE_PUBLISHABLE_KEY` on Vercel for a different
Supabase project and update the frontend's `cloud-config.js`. Adjust the
issuer values in your migrations and the canonical share origin in
`lib/mcp.mjs` for a new deployment. The server uses a publishable key and
owner-scoped SQL. It does not need a Supabase service-role key.
