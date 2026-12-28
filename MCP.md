# Connect your coding agent to Plywave

## Hosted connection

For online access use `https://plywave.dev/api/mcp` with a Streamable HTTP client. No login is needed for six controls and three styles. Select Hosted on [AI & MCP](https://plywave.dev/docs/ai) to test the connection or copy the configuration for your editor.

For full access, restore your purchase in the same browser, select Paid seat and generate a read-only token. Set the private environment variable `PLYWAVE_MCP_TOKEN` in your client environment. The paid configuration reads that variable for its Bearer header. Never commit a token or give your purchase code to your agent. Access ends within one hour or sooner on subscription expiry or redeployment. Issued tokens remain valid until expiry even after logout or refund. Generate a replacement when needed. The service uses manual tokens, without automatic OAuth login.

## Local connection

Extract the downloaded kit into a folder called `plywave-kit` at the root of your React project. Keep the files together and keep the folder out of public repositories and web roots. The server runs locally over stdio with Node.js 22 or newer. It needs no server credentials, network port or npm install.

## Get the correct absolute path

Run one command from the project root. It prints configuration without editing any files.

| Client | Command | Merge output into |
| --- | --- | --- |
| Cursor | `node ./plywave-kit/plywave-mcp.mjs --config json` | `.cursor/mcp.json` |
| Claude Code | `node ./plywave-kit/plywave-mcp.mjs --config json` | `.mcp.json` |
| VS Code | `node ./plywave-kit/plywave-mcp.mjs --config vscode` | `.vscode/mcp.json` |
| Codex | `node ./plywave-kit/plywave-mcp.mjs --config codex` | `~/.codex/config.toml` |

Preserve existing server entries. Restart your client, enable Plywave and check the six tools. If startup fails, check that Node is on the client’s PATH and that agent-index.json is next to plywave-mcp.mjs. Run the command again if you move the folder.

## Try this prompt

> Use Plywave to build a preferences form. Call list_styles and get_design_rules for terminal. Use search_components and get_component to inspect button and switch before writing any code. Keep keyboard controls intact and show me the changes.

Search returns up to 15 items per page. Pass the returned next value as offset to continue. Request individual source files by numeric file index for large components.

The server reads files in this kit. Your agent may transmit tool results to its provider and may have separate permissions to change your project. Review generated edits. To disconnect, remove the Plywave entry from your client.

## Preview a layout with an agent

Ask your agent to call `compose_page` with an available style ID, an optional public title and up to 12 distinct section names in order. A free example uses `{"id":"terminal","sections":["sidebar","metrics","chart","table"],"title":"Sales report"}`. Open the returned preview link to try the layout in the playground. The link contains the public title, style and section IDs. Avoid private titles. Example content is illustrative. Source access still follows your kit.

The playground also matches keywords locally without contacting an AI service. Use Copy AI prompt to continue in your editor or Edit in builder for a separate draft in this browser tab.

## Edit an existing page

In Builder, open AI builder and choose AI agent. Copy the brief into your client. Ask it to call `edit_page` and return the resulting JSON. Paste the plan into Builder, review the proposed changes and apply them together. Undo restores the previous layout. This tool prepares a proposal and cannot modify a browser draft remotely.

An example request to the tool is `{"mode":"edit","style":"terminal","changes":[{"op":"add","type":"faq","title":"Questions","text":"How do I start?|Open the setup guide."}]}`. Use existing IDs from the brief to move, remove or update sections. The brief omits existing section content and links. Keep sensitive information out of your requests.

Quick edit uses local commands without a model. On device appears when the browser reports a ready LanguageModel. It runs the brief locally.

## Localized interfaces

Pass an optional `language` to `search_components`, `get_component` and `compose_page`. The supported values are en, es, pt-br, de, ja, fr, zh-cn, ko, id, tr, it, pl, nl, vi, ar and hi. For example, search with `{"query":"botón","language":"es"}`, then request `{"name":"button","language":"es"}`. Keep component IDs, section IDs, style IDs and source code in their original form. Ask the agent to write visible interface text in the chosen language and use right-to-left layout for Arabic.
