import { defineConfig } from "vitepress";

export default defineConfig({
  title: "Netis NC21 Docs",
  description:
    "Comprehensive documentation for CGI endpoints on Netis NC21 router",

  themeConfig: {
    logo: {
      src: "https://vitepress.dev/vitepress-logo-mini.svg",
      alt: "VitePress logo",
    },

    nav: [
      { text: "Home", link: "/" },
      { text: "API Reference", link: "/docs/skk_get_cgi" },
    ],

    sidebar: [
      {
        text: "Introduction",
        items: [
          { text: "Overview", link: "/docs/" },
          { text: "Authentication", link: "/docs/authentication" },
        ],
      },
      {
        text: "Core Endpoints",
        items: [
          { text: "skk_get.cgi", link: "/docs/skk_get_cgi" },
          { text: "skk_set.cgi", link: "/docs/skk_set_cgi" },
          { text: "System Operations", link: "/docs/system_endpoints" },
        ],
      },
      {
        text: "File Upload",
        items: [
          { text: "Upload Endpoints", link: "/docs/file_upload_endpoints" },
        ],
      },
      {
        text: "Wireless",
        items: [{ text: "WiFi Survey", link: "/docs/wireless_endpoints" }],
      },
      {
        text: "LTE/4G",
        items: [
          { text: "Network Operations", link: "/docs/lte_endpoints" },
          { text: "SMS API", link: "/docs/sms_endpoints" },
        ],
      },
    ],

    socialLinks: [
      { icon: "github", link: "https://github.com/vuejs/vitepress" },
    ],

    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © 2025 Netis NC21 Documentation",
    },
  },

  markdown: {
    lineNumbers: true,
    image: {
      lazyLoading: true,
    },
  },

  // Public files are served from the root directory
  publicDir: "public",
});
