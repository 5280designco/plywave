import {comparisonMeta} from "./comparisons.js";
export const guides={
  "/react-components-for-cursor":{
    title:"React components for Cursor",label:"Cursor",client:"Cursor",demo:"switch",style:"swiss",
    description:"Connect Cursor to Plywave with MCP. Preview a React notification switch, copy a project configuration and ask Cursor to integrate it into your settings page.",
    intro:"Add a notification switch to an existing settings page. Give Cursor the component source and your chosen design rules before it edits the form.",
    steps:[
      ["Connect this project","Merge the Plywave entry below into .cursor/mcp.json at the project root. Keep any existing servers. Reload Cursor and enable Plywave."],
      ["Point Cursor at your form","Open the file that owns notification preferences. Ask Cursor to identify the state, save handler and existing CSS imports before proposing a change."],
      ["Check the interaction","Use Tab to reach the switch and Space to change it. Confirm the visible label stays put and your existing save action receives the new value."]
    ],
    task:"Find the notification form in the open file. Use its existing state and save handler. Add an email alerts switch with a visible label and keyboard focus. Preserve the other fields. Show the proposed diff first."
  },
  "/claude-code-ui-library":{
    title:"React UI library for Claude Code",label:"Claude Code",client:"Claude Code",demo:"slider",style:"terminal",
    description:"Set up Plywave in Claude Code with a project .mcp.json file. Try a React opacity slider and copy a prompt for an accessible, keyboard-tested implementation.",
    intro:"Turn a design requirement into a small, reviewable change. Try an opacity slider, then ask Claude Code to wire it to a preview and verify the keyboard controls.",
    steps:[
      ["Add a project server","Merge the configuration below into .mcp.json in your repository root. Start Claude Code there and review the server approval request. Keep personal tokens out of shared files."],
      ["Review the API first","Ask Claude Code for the slider’s props, dependencies and target files. Check the expected value range against the opacity value your app stores."],
      ["Verify the boundaries","Try Home, End and the arrow keys. At 40 percent, the preview should use 0.4 opacity. Keep the control itself fully visible at zero."]
    ],
    task:"Plan a React opacity control starting at 40 percent. Show the current percentage, convert it to a 0–1 CSS value for a separate preview, and include tests for keyboard changes and both endpoints. Wait for my approval before editing."
  },
  "/mcp-server-for-frontend-development":{
    title:"MCP server for frontend development",label:"MCP server",demo:"checkbox",style:"original",
    description:"Test Plywave’s hosted MCP server for frontend development. Search React source, inspect dependencies and retrieve design rules, or run the local kit with Node.",
    intro:"Model Context Protocol (MCP) lets an editor ask Plywave for component files, dependencies and styling instructions. Test the connection here and check what your agent sees.",
    steps:[
      ["Choose where it runs","The hosted endpoint receives search terms and component names. For local catalog lookups, download the kit from the AI setup guide and run the included server with Node. Your editor may still send results to its model provider."],
      ["Check what is available","Run the hosted test below to list tools and read a sample file. The free catalog includes six controls and three styles. A paid seat can generate a temporary read-only token in the dashboard."],
      ["Inspect before installing","Use search_components to find an exact name. Call get_component for source and dependencies. Use list_styles and get_design_rules to check the style ID. Review the files your editor proposes to change."]
    ],
    task:"Return the checkbox target files, dependencies and setup instructions. Show how to label a Remember this device option. Do not modify my project."
  },
  "/ai-ready-react-ui-library":{
    title:"AI-ready React UI library",label:"AI-ready React",demo:"button",style:"original",
    description:"Explore React components, blocks and screens in 30 styles. Preview a free button, copy a style-aware prompt and take a page layout from AI Playground to Builder.",
    intro:"Choose the look before your agent writes code. Start with one live button, then use the same style across a page of React components, blocks and screens.",
    steps:[
      ["Choose a visual direction","Try the three free presets on the same control. The prompt updates with the exact style ID, so your agent can retrieve the matching design rules."],
      ["Plan a whole page","Open AI Playground to try a layout. With MCP connected, ask your agent to use compose_page with header, hero, pricing and footer. Use sample text because shared previews include the layout in the URL."],
      ["Refine one section","In Builder, review the page and request an edit_page plan for a single section. Check that unchanged sections retain their order before applying the edit."]
    ],
    task:"Use compose_page to preview header, hero, pricing and footer in that style. Return the preview link and explain how to use the button as the primary action. Show the plan before writing code."
  }
};
export const defaultDescription="Switch between 30 styles on a live dashboard. Explore 271 React components, 142 blocks and 16 screens and connect your AI coding agent via hosted or local MCP.";
export function metadata(path,title){
  return {title:title+" · Plywave",description:guides[path]?.description||comparisonMeta[path]?.description||defaultDescription,url:"https://plywave.dev"+path};
}
