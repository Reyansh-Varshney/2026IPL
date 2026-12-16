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

## One MCP URL with optional account access

Use `https://ipl-squad-studio.vercel.app/api/mcp` for both public and account
access. With no authorization header, clients can search Discover, read shared
squads, and read the roster. Add `Authorization: Bearer <token>` to enable the
account tools. A read token enables private reads. A read/write token also
enables saving, deletion, publishing, unlisting and sharing.

Create a token in the app under **My squads → AI access**. Tokens are shown once,
expire after 30 days, and can be revoked there. Store them in the MCP client's
secure settings.

### Verify a connection manually

```sh
curl https://ipl-squad-studio.vercel.app/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","clientInfo":{"name":"smoke-test","version":"1.0.0"},"capabilities":{}}}'
```

Send `tools/list` to enumerate the tools for that connection. Send a
`tools/call` request with `{"name":"search","arguments":{"query":"CSK"}}` in
`params`. Pass the bearer header on each request to enable account tools, including initialization and listing. The server is stateless and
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
