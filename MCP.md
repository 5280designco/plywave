# Connect your coding agent to Plywave

Extract the downloaded kit into a folder called `plywave-kit` at the root of your React project. Keep the files together and keep the folder out of public repositories and web roots. The server runs locally over stdio with Node.js 22 or newer. It needs no server credentials, network port or npm install.

## Get the correct absolute path

Run one command from the project root. It prints configuration without editing any files.

| Client | Command | Merge output into |
| --- | --- | --- |
| Cursor | `node ./plywave-kit/plywave-mcp.mjs --config json` | `.cursor/mcp.json` |
| Claude Code | `node ./plywave-kit/plywave-mcp.mjs --config json` | `.mcp.json` |
| VS Code | `node ./plywave-kit/plywave-mcp.mjs --config vscode` | `.vscode/mcp.json` |
| Codex | `node ./plywave-kit/plywave-mcp.mjs --config codex` | `~/.codex/config.toml` |

Preserve existing server entries. Restart your client, enable Plywave and check the four tools. If startup fails, check that Node is on the client’s PATH and that agent-index.json is next to plywave-mcp.mjs. Run the command again if you move the folder.

## Try this prompt

> Use Plywave to build a preferences form. Call list_styles and get_design_rules for terminal. Use search_components and get_component to inspect button and switch before writing any code. Keep keyboard controls intact and show me the changes.

Search returns up to 15 items per page. Pass the returned next value as offset to continue. Request individual source files by numeric file index for large components.

The server reads files in this kit. Your agent may transmit tool results to its provider and may have separate permissions to change your project. Review generated edits. To disconnect, remove the Plywave entry from your client.
