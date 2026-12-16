# Squad Studio MCP

The MCP server is public and read-only. It has no login, OAuth, or API token
setup. AI clients can search squads published in Discover, read those public
squads, and read the 2027 roster snapshot. It cannot read private squads or
change, publish, share, or delete anything.

## Connect ChatGPT

1. In ChatGPT on the web, open **Settings → Apps → Advanced settings** and enable
   **Developer mode** if it is available for your account.
2. Choose **Create app**, name it **IPL Squad Studio**, and enter this server URL:
   `https://ipl-squad-studio.vercel.app/api/mcp`
3. Choose **No Authentication** and **Streamable HTTP** if ChatGPT asks for a
   transport.
4. Add the app to a chat and ask it to find or compare published squads.

## Available tools

- `search`: find squads their owners published in Discover.
- `fetch`: read a squad returned by `search`.
- `roster_snapshot`: read the published team player list.

To let an AI read a squad, publish it using **My squads → Publish** in the app.
Unlisted share links and private squads are not available through MCP.

The ChatGPT connection is a custom app for your workspace, not a listing in the
ChatGPT app directory.

## Verify the public connection

```sh
curl https://ipl-squad-studio.vercel.app/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","clientInfo":{"name":"smoke-test","version":"1.0.0"},"capabilities":{}}}'
```

Then send `tools/list` to see the three read-only tools. The endpoint is
stateless and does not create MCP session IDs.

## Deploy your own instance

Apply the Supabase migrations in order and deploy the repository to a public
HTTPS origin. Set `SQUAD_SUPABASE_URL` and
`SQUAD_SUPABASE_PUBLISHABLE_KEY` for the instance. The server only calls
read-only Discover and roster queries and does not require user credentials or
a Supabase service-role key.

See [ChatGPT Developer mode](https://developers.openai.com/api/docs/guides/developer-mode)
and [building MCP servers for ChatGPT](https://developers.openai.com/api/docs/mcp).
