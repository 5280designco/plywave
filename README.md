# Plywave

Extract the kit to plywave-kit in your React project. From your project root run `node ./plywave-kit/plywave.mjs add button` with Node.js 22 or later. Run the printed npm command for any dependencies. Import foundation.css once from src/components/plywave or components/plywave. To browse the optional local registry, run `npm run registry` from the kit directory.

The full website project also includes web, build.mjs and dist. Run npm ci, npm run check:registry, npm run typecheck and npm run build to rebuild the website. For static deployment copy the contents of dist to your domain root, preserving nested directory indexes. For local review run python3 -m http.server 8080 --directory dist and open http://localhost:8080. A host should resolve directory URLs to index.html.

Connect to the hosted MCP endpoint or use the read-only local server included in each kit. See [MCP setup](MCP.md). The public build shows placeholders for private previews. The login entry uses the sign-in block. All 16 screens and the sidebar share a configurable Workspace starter, with independent defaults in public/r. Use the starter path from the relevant page. The template uses the CRM contacts view. All sample state is local. The site uses demo photographs and third-party marks from the public upstream examples. Those assets are for preview and are excluded from the downloadable library kit. Replace them with your own media before launching a commercial site.

The kit includes MIT-licensed source. Keep the copyright and permission notice in LICENSE with distributed copies. The installer copies it into the component directory.

Before a public commercial launch, confirm name availability and replace the preview terms, operator details and pricing with approved business information.

## Verification

After building, run `node scripts/test-hosted.mjs` and `node scripts/test-agent.mjs` to exercise the packaged installer and MCP server. The paid checks run when a full kit is available.

The website build checks coverage against the saved sitemap, then renders all main pages and validates internal links. The same render checks can be repeated with npm test in the full repository. The full project includes source and deployable output. The smaller library download only supports registry and library checks.

## Style studio

Open /styles for the player, controls and analytics demos. Scope a preset with data-ply on a wrapper. The IDs are liquid, glass, arcade, porcelain, outrun, deco, sketch, carbon, terrazzo, prism, eink, topo, blueprint, botanica, chrome, quilt, swiss, brutal, soft, terminal, paper, aurora, graphite, material, bento, cyber, luxe, clay, retro and original. Use pw-stage for the canvas, pw-panel for translucent or raised surfaces, pw-title for display type, pw-field for secondary controls and pw-primary for actions. The foundation registry installs looks.css beside foundation.css. Import both in that order. The shared presets affect inherited tokens. Component-specific artwork and separately mounted overlays may need their own rules. Glass falls back to an opaque panel when backdrop blur is unavailable or the browser reports a request for reduced transparency or increased contrast.
