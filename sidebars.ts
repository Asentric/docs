import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */
const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    {
      type: "category",
      label: "Getting Started",
      link: {
        type: "doc",
        id: "getting-started/installation",
      },
      items: [
        "getting-started/installation",
        "getting-started/quick-start",
        "getting-started/project-structure",
      ],
    },
    {
      type: "category",
      label: " Concepts",
      link: {
        type: "doc",
        id: "concepts/overview",
      },
      items: ["concepts/overview", "concepts/architecture", "concepts/rules"],
    },
    {
      type: "category",
      label: "Guides",
      link: {
        type: "doc",
        id: "guides/writing-rules",
      },
      items: [
        "guides/writing-rules",
        "guides/configuration",
        "guides/alert-sinks",
      ],
    },
    {
      type: "category",
      label: "Api Reference",
      link: {
        type: "doc",
        id: "api-reference/engine",
      },
      items: [
        "api-reference/engine",
        "api-reference/rule",
        "api-reference/context",
        "api-reference/alert",
        "api-reference/runtime",
      ],
    },
    {
      type: "category",
      label: "Cli",
      link: {
        type: "doc",
        id: "cli/init",
      },
      items: ["cli/init", "cli/version"],
    },
    {
      type: "category",
      label: "Examples",
      link: {
        type: "doc",
        id: "examples/simple-watcher",
      },
      items: ["examples/simple-watcher"],
    },
  ],
};

export default sidebars;
