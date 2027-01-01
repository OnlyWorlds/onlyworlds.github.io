// The OnlyWorlds docs (docs.onlyworlds.com; onlyworlds.github.io redirects there), built with Starlight.
//
// URL law: every path in contract/urls.tsv marked load-bearing serves its real
// content, 200, on this host. So pages keep their old paths and the sidebar carries the new
// structure; the navigation and the URLs are independent on purpose.
// build.format 'file' writes page.html, which GitHub Pages serves as /page and /page.html (both
// old forms). scripts/postbuild.mjs moves the pages the old site served with a trailing slash
// back to page/index.html. scripts/verify-urls.mjs checks the result against the contract.
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightPageActions from 'starlight-page-actions';
import starlightLlmsTxt from 'starlight-llms-txt';
import starlightLinksValidator from 'starlight-links-validator';
import owRun from './src/run/integration.mjs';
import { pluginRun } from './src/run/ec-run.mjs';
import { readFileSync } from 'node:fs';

// Old addresses no page answers any more (contract/old-urls.tsv: old, then the page that replaced
// it). Each becomes a redirect stub; scripts/verify-urls.mjs holds every row to the build.
const oldUrls = Object.fromEntries(
  readFileSync(new URL('./contract/old-urls.tsv', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => l.split('\t')),
);

export default defineConfig({
  site: 'https://docs.onlyworlds.com',
  build: { format: 'file' },
  trailingSlash: 'ignore',
  // Pages folded into others. Each is a 'page' row in contract/urls.tsv (nothing outside links it),
  // so a redirect stub is enough; load-bearing rows may never be redirected.
  redirects: {
    '/docs/tools/base-tool': '/docs/tools/legacy#base-tool',
    '/docs/tools/write-tool': '/docs/tools/legacy#write-tool',
    '/docs/tools/zoner': '/docs/tools/legacy#zoner',
    '/docs/tools/mobile-companion': '/docs/tools/legacy#mobile-companion',
    '/docs/tools/element-viewer': '/docs/tools/little-lens',
    '/docs/tools/history': '/docs/tools/legacy#tool-history',
    '/docs/schema/element_categories/base_properties': '/docs/schema/fields',
    '/docs/schema/element_categories/world': '/docs/schema/worlds',
    '/docs/development/schema': '/docs/schema/',
    '/docs/schema/element_categories': '/docs/schema/', // its index contradicted the verbatim definitions there
    ...oldUrls,
  },
  integrations: [
    // Run buttons: a run marker under a sample (src/run/marker.mjs) becomes a Run button in its header
    // bar (pluginRun, below) and an answer panel; only a page with a marker loads the runner.
    owRun(),
    starlight({
      title: 'OnlyWorlds',
      description: 'Documentation for OnlyWorlds: the open schema for world data, its API, SDKs and AI tools.',
      favicon: '/assets/images/favicon.ico',
      // Lato from the site itself, 400 and 700 with their italics (ow.css holds the icon face).
      customCss: [
        '@fontsource/lato/400.css',
        '@fontsource/lato/400-italic.css',
        '@fontsource/lato/700.css',
        '@fontsource/lato/700-italic.css',
        './src/styles/ow.css',
      ],
      // The site title is the main site's top bar (its word, line and three worlds, from src/assets/bar/kit.json);
      // below 420px its three worlds move into the phone menu's footer.
      // The footer gains one line that names llms.txt, so a page read alone points at the site's index.
      components: {
        PageTitle: './src/components/PageTitle.astro',
        SiteTitle: './src/components/SiteTitle.astro',
        MobileMenuFooter: './src/components/MobileMenuFooter.astro',
        Footer: './src/components/Footer.astro',
      },
      expressiveCode: { plugins: [pluginRun()] },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/OnlyWorlds' },
        { icon: 'discord', label: 'Discord', href: 'https://discord.gg/twCjqvVBwb' }, // from docs/contact.md
      ],
      editLink: { baseUrl: 'https://github.com/OnlyWorlds/onlyworlds.github.io/edit/main/' },
      lastUpdated: true,
      // Slugs are the old paths where a page existed; new pages are new slugs.
      sidebar: [
        {
          label: 'Start',
          items: [
            { label: 'Overview', link: '/' },
            { slug: 'docs/getting-started' },
            { slug: 'docs/getting-started/first-hour' },
            { slug: 'docs/getting-started/connect-your-ai' },
            { slug: 'docs/getting-started/keys' },
            { slug: 'docs/getting-started/team-world' },
            { slug: 'docs/getting-started/charters' },
            { slug: 'docs/getting-started/share' },
            { slug: 'docs/getting-started/public-page' },
            { slug: 'docs/getting-started/secrets' },
            { slug: 'docs/getting-started/roles' },
            { slug: 'docs/development' },
          ],
        },
        {
          label: 'Schema',
          items: [
            { slug: 'docs/schema' },
            { slug: 'docs/schema/worlds' },
            { slug: 'docs/schema/folders' },
            { slug: 'docs/schema/fields' },
            { slug: 'docs/schema/conventions' },
            {
              label: 'Profiles',
              items: [
                { slug: 'docs/schema/profiles', label: 'Overview' },
                { slug: 'docs/schema/profiles/messages' },
                { slug: 'docs/schema/profiles/addresses' },
              ],
            },
            {
              label: 'Element types',
              collapsed: true,
              items: [{ autogenerate: { directory: 'docs/schema/element_categories' } }],
            },
            { slug: 'docs/schema/example' },
          ],
        },
        {
          // the world read as a graph: the concept pages; the lens and draught routes stay under API
          label: 'World graph',
          items: [
            { slug: 'docs/world-graph', label: 'Overview' },
            { slug: 'docs/lenses' },
            { slug: 'docs/world-graph/draught' },
            { slug: 'docs/lenses/graph' },
          ],
        },
        {
          label: 'Tools',
          items: [
            { slug: 'docs/tools', label: 'Overview' },
            { slug: 'docs/tools/atlas' },
            { slug: 'docs/tools/lantern' },
            { slug: 'docs/tools/little-lens' },
            { slug: 'docs/tools/obsidian-plugin' },
            { slug: 'docs/tools/foundry' },
            { slug: 'docs/tools/onlyworlds-com' },
            { slug: 'docs/tools/explorer' },
            { slug: 'docs/tools/council' },
            { slug: 'docs/tools/legacy' },
          ],
        },
        {
          label: 'AI agents',
          items: [
            { slug: 'docs/development/ai', label: 'Overview' },
            { slug: 'docs/development/mcp' },
            { slug: 'docs/development/agents' },
            { slug: 'docs/development/cloud-session' },
            { slug: 'docs/development/llm-guide' },
            { slug: 'docs/development/toolkit' },
          ],
        },
        {
          label: 'SDKs',
          items: [
            { slug: 'docs/development/packages', label: 'Overview' },
            { slug: 'docs/development/typescript' },
            { slug: 'docs/development/typescript-accounts' },
            { slug: 'docs/development/typescript-readers' },
            { slug: 'docs/development/python' },
            { slug: 'docs/development/python-import', label: 'Python importers' },
            { slug: 'docs/development/add-an-export' },
            { slug: 'docs/development/list-your-tool' },
          ],
        },
        {
          // engine-neutral overview, then one page per engine SDK
          label: 'Games',
          items: [
            { slug: 'docs/development/games', label: 'Overview' },
            { slug: 'docs/development/unity', label: 'Unity' },
            { slug: 'docs/development/godot', label: 'Godot' },
            { slug: 'docs/development/unreal', label: 'Unreal' },
          ],
        },
        {
          label: 'API',
          items: [
            { slug: 'docs/development/api-reference', label: 'Overview' },
            { slug: 'docs/development/api/reads' },
            { slug: 'docs/development/api/links' },
            { slug: 'docs/development/api/writes' },
            { slug: 'docs/development/api/changes' },
            { slug: 'docs/development/api/members' },
            { slug: 'docs/development/api/hidden' },
            { slug: 'docs/development/api/public' },
            { slug: 'docs/development/api/proposals' },
            { slug: 'docs/development/api/draught' },
            { slug: 'docs/development/api/lenses', label: 'Lenses' },
            { slug: 'docs/development/api/signin' },
            { slug: 'docs/development/api/images' },
            { slug: 'docs/development/api/files' },
            { slug: 'docs/development/api/cors' },
            { slug: 'docs/development/api/stability' },
            { slug: 'docs/development/api/classic' },
            { slug: 'api/errors' },
            { label: 'Interactive reference', link: 'https://www.onlyworlds.com/api/docs' },
          ],
        },
        {
          label: 'Resources',
          items: [{ slug: 'docs/contact' }, { slug: 'docs/changelog' }],
        },
      ],
      plugins: [
        starlightPageActions({
          prompt: 'Read {url} and help me with OnlyWorlds.',
          actions: { chatgpt: true, claude: true, markdown: true },
        }),
        starlightLlmsTxt({
          projectName: 'OnlyWorlds',
          description: 'OnlyWorlds is an open schema for world data (22 element types with typed links), a hosted platform with a REST API v2 and an MCP server, and SDKs for TypeScript, Python, Unity, Godot and Unreal.',
          // The page index an agent starts from (the AI-agent reader, round 1: llms.txt listed no pages).
          // Every docs page also has a Markdown copy at its own path plus .md.
          // The lines a builder types come first: an assistant that reads only this file, or only its top,
          // can then name the packages and the API's base (scripts/verify-first-lines.mjs holds them).
          // Above them, one line per goal, so a reader who is not building software finds a thread too
          // (a writer, a table, a team, an AI by what it can do), each to one Markdown page.
          details: [
            'Start by goal (Markdown pages):',
            '',
            '- Write and keep a world: [Atlas](https://docs.onlyworlds.com/docs/tools/atlas.md), where a world is a folder of JSON files on your drive or in your browser',
            '- Notes that fit on a page or two: keep that page and give it to your AI each session; a world helps once you can no longer find things in them, or others need to read them',
            '- Move a world in from World Anvil, Kanka, LegendKeeper, Campfire or Notion: [Bring your world](https://bring.onlyworlds.com), a page where a person drops in their export. It is converted in their browser, with no account. An AI that runs commands can use [the importers](https://docs.onlyworlds.com/docs/development/python-import.md) instead',
            '- Turn notes, a manuscript or a long chat you already have into a world: [Bring in your notes](https://docs.onlyworlds.com/docs/tools.md), pasted through any chat assistant, with no account and nothing installed',
            '- Carry a world on a phone and let a friend read it as their Character: [Lantern](https://docs.onlyworlds.com/docs/tools/lantern.md)',
            '- Share one world with a team, each person with their own AI: [A team world](https://docs.onlyworlds.com/docs/getting-started/team-world.md)',
            '- Build a tool or an app on a world: [Your first hour](https://docs.onlyworlds.com/docs/getting-started/first-hour.md)',
            '- Add an "Export to OnlyWorlds" button to a tool you already have, a single page with no build step included: [Add an export to your tool](https://docs.onlyworlds.com/docs/development/add-an-export.md)',
            '- Build a game on a world: [Games](https://docs.onlyworlds.com/docs/development/games.md)',
            '- An AI that calls tools, with the world on onlyworlds.com: [the MCP server](https://docs.onlyworlds.com/docs/development/mcp.md), nothing to install',
            '- An AI that writes files and runs commands, with the world as a folder: [the toolkit](https://docs.onlyworlds.com/docs/development/toolkit.md)',
            '- An AI that can fetch pages but not install the toolkit: [the toolkit\'s methods](https://raw.githubusercontent.com/OnlyWorlds/toolkit/main/METHODS.md), each job with its page and what following it needs',
            '- What OnlyWorlds is: [Getting started](https://docs.onlyworlds.com/docs/getting-started.md)',
            '',
            'What a builder types first:',
            '',
            '- TypeScript or JavaScript: `npm install @onlyworlds/sdk`',
            '- Python: `pip install onlyworlds`',
            '- Plain HTTP: the API base is `https://www.onlyworlds.com/api/v2/`; the demo key `0000000001` reads the example world Moppetopia with no PIN and no account',
            '- No account at all: a world is also a folder of JSON files on your own disk ([world folders](https://docs.onlyworlds.com/docs/schema/folders.md))',
            '',
            'Start with these pages (Markdown copies):',
            '',
            '- [Your first hour](https://docs.onlyworlds.com/docs/getting-started/first-hour.md): read a world, write to the practice world, read back and delete, in TypeScript, Python or curl, with no account',
            '- [Getting started](https://docs.onlyworlds.com/docs/getting-started.md): what OnlyWorlds is and a first call',
            '- [Keys and PINs](https://docs.onlyworlds.com/docs/getting-started/keys.md): which key and PIN a request needs',
            '- [API overview](https://docs.onlyworlds.com/docs/development/api-reference.md): base URL, headers, the error envelope',
            '- [Reading](https://docs.onlyworlds.com/docs/development/api/reads.md) · [Link fields](https://docs.onlyworlds.com/docs/development/api/links.md) · [Writes and bulk](https://docs.onlyworlds.com/docs/development/api/writes.md) · [Changes](https://docs.onlyworlds.com/docs/development/api/changes.md)',
            '- [Errors](https://docs.onlyworlds.com/api/errors.md): every error code; each `doc_url` points here',
            '- Clients: [TypeScript SDK](https://docs.onlyworlds.com/docs/development/typescript.md) · [Python package](https://docs.onlyworlds.com/docs/development/python.md) · [MCP server](https://docs.onlyworlds.com/docs/development/mcp.md) · [all packages](https://docs.onlyworlds.com/docs/development/packages.md) · [list your tool](https://docs.onlyworlds.com/docs/development/list-your-tool.md)',
            '- Games: [Unity](https://docs.onlyworlds.com/docs/development/unity.md) · [Godot](https://docs.onlyworlds.com/docs/development/godot.md) · [Unreal](https://docs.onlyworlds.com/docs/development/unreal.md) · [any engine](https://docs.onlyworlds.com/docs/development/games.md)',
            '- [Schema](https://docs.onlyworlds.com/docs/schema.md) and [fields](https://docs.onlyworlds.com/docs/schema/fields.md); one page per element type, its path `docs/schema/element_categories/<type>.md` with the type in lower case, such as [Character](https://docs.onlyworlds.com/docs/schema/element_categories/character.md)',
            '- [AI seats](https://docs.onlyworlds.com/docs/development/agents.md): the key and secret of a seat, the join link, what to send on every request, in-world messages',
            '- [Your AI in a Claude Code cloud session](https://docs.onlyworlds.com/docs/development/cloud-session.md): a seat whose key the session\'s network holds, for an AI on claude.ai with nothing installed',
            '- [The LLM guide](https://docs.onlyworlds.com/assets/ow_llm_guide.txt): one text file to paste into a chat that helps somebody build a tool',
            '- [Agent policy](https://www.onlyworlds.com/agents) (Markdown with `Accept: text/markdown`): what an agent may do in a world, what is asked of it and what the platform keeps',
            '- [OpenAPI document](https://www.onlyworlds.com/api/v2/openapi.json): the API, machine-readable',
          ].join('\n'),
          customSets: [
            { label: 'API', description: 'the REST API v2: reads, links, writes, changes, members, hidden elements, public worlds and keyless reads, proposals, the draught, lenses, images, files, CORS, v1 migration and errors', paths: ['docs/development/api-reference', 'docs/development/api/**', 'api/errors', 'docs/getting-started/keys'] },
            { label: 'Schema', description: 'the 22 element types, their fields, the conventions for using them and the extension profiles', paths: ['docs/schema/**', 'docs/schema'] },
            { label: 'World graph', description: "a world read as a graph: lenses (the lens profile, a saved way of reading a world), the draught (one Character's reading in one call) and the graph itself; the lens and draught routes are in the API set", paths: ['docs/world-graph', 'docs/world-graph/**', 'docs/lenses', 'docs/lenses/**'] },
            { label: 'AI agents', description: 'the MCP server, AI seats, the LLM guide and the toolkit', paths: ['docs/development/ai', 'docs/development/mcp', 'docs/development/agents', 'docs/development/llm-guide', 'docs/development/toolkit'] },
          ],
          // llms-small keeps asides and line breaks: the reader found notes like "no delete tool, by design" dropped
          minify: { note: false, tip: false, whitespace: false },
          // the Run buttons are for a browser: their line, button, panel and script stay out of the text
          customSelectors: { all: ['.ow-run-note', '.ow-run-bar', '.ow-run-panel', 'script[data-ow-run]'] },
          // llms-small gets small by leaving whole pages out instead: tools, contact, changelog, and the
          // 22 element pages (their fields are in _llms-txt/schema.txt and on each page's .md copy)
          exclude: ['docs/tools/**', 'docs/contact', 'docs/changelog', 'docs/schema/element_categories/**'],
          demote: ['docs/tools/**', 'docs/contact', 'docs/changelog'],
        }),
        starlightLinksValidator({ errorOnLocalLinks: false }),
      ],
    }),
  ],
});
