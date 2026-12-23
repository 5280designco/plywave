export const comparisons={
  "/compare/magic-ui":{
    name:"Magic UI",topic:"Animated headlines",demo:"wave-text",look:"outrun",
    description:"Compare Magic UI and Plywave for animated React pages. Try a live headline in 30 styles and compare how each library fits an MCP workflow.",
    choice:"Choose Magic UI for an animated accent on an existing Tailwind page. Try Plywave when the headline, signup form and product screens need to share a visual style.",
    rows:[
      ["Starting point","Free animated React effects built with Tailwind CSS and Motion.","Start with Wave text, then apply the same preset to buttons, forms and screens."],
      ["AI workflow","Magic UI’s MCP server helps an agent find effects, inspect source and get install commands.","Ask for a component and the rules for a specific style, then generate a page preview with compose_page."]
    ],
    test:"Build a pricing headline in both libraries. Double the copy length and enable reduced motion. Check wrapping, readability and how much code you change to match the signup form.",
    sources:{"Magic UI":"https://magicui.design/","MCP guide":"https://magicui.design/docs/mcp"}
  },
  "/compare/aceternity-ui":{
    name:"Aceternity UI",topic:"Landing pages",demo:"button",look:"liquid",
    description:"Compare Aceternity UI and Plywave for a React launch page. Test a call to action, explore landing page workflows and compare licensing options.",
    choice:"Aceternity UI is a good fit for a launch page built around a signature effect. Try Plywave if you want to carry the launch page’s design into the app.",
    rows:[
      ["Page design","Choose from React landing pages, blocks and animated details using Tailwind CSS and Motion.","Arrange a hero, pricing and FAQ in Builder. Try the same style on an app screen."],
      ["Agent handoff","An MCP client can install components from the Aceternity registry.","Use the hosted or local server to prepare a section edit for review in Builder."]
    ],
    test:"Put a primary action over a decorative hero in each library. Test it at phone width, use Tab to reach the action and make sure the background never catches a click.",
    sources:{"Aceternity UI":"https://ui.aceternity.com/"}
  },
  "/compare/21st-dev":{
    name:"21st.dev",topic:"Community components",demo:"number-field",look:"blueprint",
    description:"Compare 21st.dev and Plywave for AI-assisted React development. Test a seat selector and see how an agent can reproduce your chosen design.",
    choice:"Explore 21st.dev when you want examples from different designers. Try Plywave when you have a specific look in mind and want your agent to repeat it across a product.",
    rows:[
      ["Discovery","Browse live community examples by different authors alongside design references.","Filter components, blocks and screens, then change the visual style across the gallery."],
      ["Reusing a design","Take a component’s source and prompt into an AI coding workflow.","Pass your agent a component name and style ID. Retrieve matching rules for the next screen through MCP."]
    ],
    test:"Build a seat selector and a matching checkout form. Have a second developer reproduce the design from the prompt alone. Compare the dependencies, missing styles and manual fixes.",
    sources:{"21st.dev":"https://21st.dev/","Community catalog":"https://21st.dev/community/components"}
  },
  "/compare/material-ui":{
    name:"Material UI",topic:"Branded dashboards",demo:"switch",look:"material",
    description:"Compare Material UI (MUI) and Plywave for React dashboards. Try notification switches in 30 styles and weigh package theming against editable source.",
    choice:"Material UI is a natural fit for teams standardizing on Google’s Material Design. Try Plywave when different clients need distinct versions of the same dashboard.",
    rows:[
      ["Design system","Begin with Material Design and adapt the theme to your brand.","Preview 30 presets. Customize colors, type and corners in the style studio."],
      ["Project setup","Install the open-source @mui/material package. The default setup uses Emotion.","Install the React and CSS files you need from the kit and edit them in your repository."]
    ],
    test:"Build notification preferences in two client brands. Change the typography, radius and focus color, then compare how many overrides you need. Plywave’s Material preset is a visual option and does not implement the MUI API.",
    sources:{"Material UI":"https://mui.com/material-ui/"}
  },
  "/compare/mantine":{
    name:"Mantine",topic:"Application forms",demo:"tag-input",look:"botanica",
    description:"Compare Mantine and Plywave for React forms. Try a live tag input and compare Mantine’s hooks and AI tools with Plywave’s visual builder and source kit.",
    choice:"Consider Mantine if you want React controls and a broad set of hooks in one ecosystem. Try Plywave when you want to review complete page designs before integrating the controls.",
    rows:[
      ["Application logic","Mantine pairs customizable components with hooks for tasks such as keyboard shortcuts.","Start with editable controls and blocks. Wire them to your app’s existing state and hooks."],
      ["AI workflow","Mantine offers agent skills, documentation for language models and an MCP server for API information.","Use MCP to inspect files, look up design rules and prepare edits to an existing Builder layout."]
    ],
    test:"Build a topic picker for a publishing form. Add and remove tags using the keyboard, submit an empty list and check how easily the control connects to your validation logic.",
    sources:{"Mantine":"https://mantine.dev/"}
  },
  "/compare/radix-ui":{
    name:"Radix Primitives",topic:"Custom design systems",demo:"checkbox",look:"eink",
    description:"Compare Radix UI Primitives and Plywave for a custom React design system. Try a checkbox and weigh unstyled primitives against ready-made visual presets.",
    choice:"Use Radix Primitives when your team already owns a design system and wants fine control over each part. Try Plywave when you want a styled starting point for a working interface.",
    rows:[
      ["Styling","Start with unstyled parts and supply your own CSS and visual states.","Start with a preset and adjust the component source and shared styles."],
      ["Interaction","Radix handles details such as focus management and keyboard navigation for its primitives.","Try a working control in the gallery, then inspect its React implementation and adapt it to your form."]
    ],
    test:"Build a Remember this device checkbox in each library. Test its label with a screen reader, toggle it using Space and inspect focus in both color themes. Repeat after applying your brand styles.",
    sources:{"Radix Primitives":"https://www.radix-ui.com/primitives/docs/overview/introduction"}
  }
};
export const comparisonMeta={
  "/compare":{title:"Compare React UI libraries",description:"Compare Plywave with six React UI libraries for landing pages, dashboards and forms. Try live components, explore MCP workflows and estimate license costs."},
  ...Object.fromEntries(Object.entries(comparisons).map(([path,c])=>[path,{title:"Plywave vs "+c.name+" for React",description:c.description}]))
};
