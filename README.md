# Plywave

The component kit can run directly with Node.js 22 or later. From the extracted directory run npm run registry. In a second terminal, inside a shadcn-enabled React application, run the commands printed by the server. The default address is http://127.0.0.1:4512 and installed files go under components/plywave. Import the foundation CSS once per application. No tokens are required.

The full website project also includes web, build.mjs and dist. Run npm ci, npm run check:registry, npm run typecheck and npm run build to rebuild the website. For static deployment copy the contents of dist to your domain root, preserving nested directory indexes. For local review run python3 -m http.server 8080 --directory dist and open http://localhost:8080. A host should resolve directory URLs to index.html.

The catalog includes free source, independently designed sample workspaces and clearly labeled design briefs. Briefs have no underlying implementation. The login entry uses the sign-in block. All 16 screens and the sidebar share a configurable Workspace starter, with independent defaults in public/r. Use the starter path from the relevant page. The template uses the CRM contacts view. All sample state is local. The site uses demo photographs and third-party marks from the public upstream examples. Those assets are for preview and are excluded from the downloadable library kit. Replace them with your own media before launching a commercial site.

Upstream provenance: https://github.com/kuratlielia/uiarc at 8302b52ed9dc79ae7ca699b158a98dfdf09656f7, MIT, copyright 2026 Elia Kuratli. The original notice is in LICENSE. Free form-field, kbd, status-dot and wave-text were merged from the upstream public registry. The standalone kbd component exports KeyCaps to avoid duplicate names. Modifications include a new precision dial, provider namespace, CSS and portable image handling. Catalog descriptions are adapted from the upstream index. No premium source is distributed.

Before a public commercial launch, confirm name availability and replace the preview terms, operator details and pricing with approved business information.

## Verification

The website build checks coverage against the saved sitemap, then renders all main pages and validates internal links. The same render checks can be repeated with npm test in the full repository. The full project includes source and deployable output. The smaller library download only supports registry and library checks. No public GitHub remote is configured for the new company.

## Style studio

Open /styles for the player, controls and analytics demos. Scope a preset with data-ply on a wrapper. The IDs are liquid, glass, swiss, brutal, soft, terminal, paper, aurora, graphite, material, bento, cyber, luxe, clay, retro and original. Use pw-stage for the canvas, pw-panel for translucent or raised surfaces, pw-title for display type, pw-field for secondary controls and pw-primary for actions. The foundation registry installs looks.css beside foundation.css. Import both in that order. The shared presets affect inherited tokens. Component-specific artwork and separately mounted overlays may need their own rules. Glass falls back to an opaque panel when backdrop blur is unavailable or the browser reports a request for reduced transparency or increased contrast.
