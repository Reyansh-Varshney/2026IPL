# IPL 2027 Squad Builder

Build a playing XI, select a captain and Impact Player, and export a plan as PNG
or PDF. The builder works as a guest. Connected accounts can save plans and
create revocable public links. Recipients can open a shared plan as a copy.

## Run locally

Run `python3 -m http.server 3000` from the repository root and open
`http://localhost:3000/`. On a supported browser, use **Install app** or the
browser's install menu. Installation requires HTTPS or localhost. The installed
builder and exports work offline after the first load. Cloud accounts, sharing,
and fresh player updates require a connection.

## Automatic player pool updates

The `Update IPL 2027 player pools` GitHub Actions workflow runs daily on the
default branch and also supports manual runs. It publishes a new
`data/rosters-2027.json` when the [Cricsheet open IPL archive](https://cricsheet.org/downloads/)
changes the 2027 player pools. The app checks the manifest at startup and has a
manual refresh button.

Cricsheet records match appearances. It cannot confirm full squads, players who
have yet to appear, or preseason transfers. A team uses the labeled 2026
reference pool until it has 2027 appearances. Unknown player roles are displayed
as unknown. The overseas count uses the bundled metadata for known players.

## Connect Supabase

1. Apply `supabase/migrations/20270201000000_squad_cloud.sql` to your Supabase project.
2. Set the project URL and browser-safe publishable key in `cloud-config.js`.
   Keep service-role keys and OAuth client secrets out of the repository.
3. In Supabase Auth URL Configuration, set the deployed Site URL and allow the
   exact app URL and local development URL as redirect URLs. Include the
   repository subpath if the site is hosted under one.
4. Enable Email and Google in Supabase Authentication. In Google Cloud, create a
   web OAuth client and add the callback URL displayed by Supabase as an
   authorized redirect URI. Enter the Google client ID and secret in the
   Supabase Google provider settings.
5. Deploy the repository to a public HTTPS origin for recipient access. The
   share link uses the current origin and app path. A private preview produces
   links limited to people who already have access to that preview.

Each user can read and modify only their own saved squads. Sharing exposes the
saved plan, including its manager name and notes, to anyone with its link. A
share owner can revoke or reissue the link from **My squads**.

See [Discover and MCP setup](MCP.md) for public squad research and account tools.
