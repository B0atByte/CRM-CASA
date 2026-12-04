import colors from "vuetify/es5/util/colors";

export default {
  // Global page headers: https://go.nuxtjs.dev/config-head
  env: {
    apiUrl: process.env.API_URL,
    appEnv: process.env.APP_ENV,
    API_URL_POOL: process.env.API_URL_POOL,
  },
  publicRuntimeConfig: {
    apiUrl: process.env.API_URL,
  },
  head: {
    titleTemplate: "%s",
    title: "backoffice-casa",
    htmlAttrs: {
      lang: "en",
    },
    meta: [
      { charset: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { hid: "description", name: "description", content: "" },
      { name: "format-detection", content: "telephone=no" },
    ],
    link: [{
      rel: 'icon',
      type: 'image/png',
      href: '/favicon-bunny.png',
    }],
  },

  // Global CSS: https://go.nuxtjs.dev/config-css
  css: ["~/assets/css/global.css"],

  // Route progress bar + smooth page transitions
  loading: { color: "#2f7d57", height: "3px", continuous: true, throttle: 200 },
  pageTransition: { name: "page", mode: "out-in" },
  layoutTransition: { name: "page", mode: "out-in" },

  // Plugins to run before rendering page: https://go.nuxtjs.dev/config-plugins
  plugins: ["~plugins/helpers", { src: "~/plugins/restore-session.client.js", mode: "client" }, { src: "~/plugins/sweetalert.client.js", mode: "client" }, { src: "~/plugins/i18n-dom.client.js", mode: "client" }, { src: "~/plugins/excel-table.client.js", mode: "client" }],

  // Auto import components: https://go.nuxtjs.dev/config-components
  components: true,

  // Modules for dev and build (recommended): https://go.nuxtjs.dev/config-modules
  buildModules: [
    // https://go.nuxtjs.dev/vuetify
    "@nuxtjs/vuetify",
  ],

  // Modules: https://go.nuxtjs.dev/config-modules
  modules: ["@nuxtjs/axios"],

  axios: {
    baseURL: process.env.apiUrl,
  },

  // Vuetify module configuration: https://go.nuxtjs.dev/config-vuetify
  vuetify: {
    customVariables: ["~/assets/variables.scss"],
    theme: {
      dark: false,
      themes: {
        dark: {
          primary: "colors.blue.darken2",
          accent: colors.grey.darken3,
          secondary: colors.amber.darken3,
          info: colors.teal.lighten1,
          warning: colors.amber.base,
          error: colors.deepOrange.accent4,
          success: colors.green.accent3,
        },
      },
    },
  },

  // Build Configuration: https://go.nuxtjs.dev/config-build
  build: {},
};
