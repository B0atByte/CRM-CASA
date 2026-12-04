import colors from 'vuetify/es5/util/colors'

export default {
  loading: false,
  ssr: false,
  // Global page headers: https://go.nuxtjs.dev/config-head
  env: {
    LINE_LIFF_ID: process.env.LINE_LIFF_ID,
    API_URL: process.env.API_URL,
    API_URL_POOL: process.env.API_URL_POOL,
    ENV:process.env.ENV,
  },
  publicRuntimeConfig: {
    LINE_LIFF_ID: process.env.LINE_LIFF_ID,
    API_URL: process.env.API_URL,
    API_URL_POOL: process.env.API_URL_POOL,
    ENV:process.env.ENV,
    axios: {
      baseURL: process.env.API_URL,
    }
  },
  // target:'static',
  head: {
    titleTemplate: 'CASA LAPIN',
    title: 'CASA LAPIN',
    htmlAttrs: {
      lang: 'en'
    },
    meta: [
      { charset: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1,maximum-scale=1.0, user-scalable=0, viewport-fit=cover' },
      { hid: 'description', name: 'description', content: '' },
      { name: 'format-detection', content: 'telephone=no' },
      { httpEquiv: 'Content-Security-Policy', content: "default-src 'self' * blob: data: gap:; style-src 'self' * 'unsafe-inline'; script-src 'self' * 'unsafe-eval' 'unsafe-inline' blob: data:; img-src 'self' * data: blob:; connect-src 'self' *;" }
    ],
    link: [
      { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@100;200;300;400;500;600;700&display=swap'},
    ],
    script: [

    ],
  },

  // Global CSS: https://go.nuxtjs.dev/config-css
  css: [
    '~/assets/css/global.css'
  ],

  // Plugins to run before rendering page: https://go.nuxtjs.dev/config-plugins
  plugins: [
    // { src: "~/plugins/liff-init.client.js"},
    '~/plugins/liff-init.client.js',
    { src: "~plugins/qrcode", mode: "client" },
    { src: "~plugins/barcode", mode: "client" },
    { src: "~plugins/qrcode-reader", mode: "client" },
    "~plugins/helpers",
    "~plugins/video",
  ],
  // watchers: {
  //   webpack: {
  //     aggregateTimeout: 300,
  //     poll: 1000
  //   }
  //   },
  // Auto import components: https://go.nuxtjs.dev/config-components
  components: true,

  // Modules for dev and build (recommended): https://go.nuxtjs.dev/config-modules
  buildModules: [
    // https://go.nuxtjs.dev/vuetify
    '@nuxtjs/vuetify',
  ],

  // Modules: https://go.nuxtjs.dev/config-modules
  modules: [
    // https://go.nuxtjs.dev/axios
    '@nuxtjs/axios',
    // '@nuxtjs/auth-next',
    '@nuxtjs/auth',
    '@nuxtjs/moment',

  ],
  moment: {
    locales: ['th']
  },

  // Axios module configuration: https://go.nuxtjs.dev/config-axios
  axios: {
    // Workaround to avoid enforcing hard-coded localhost:3000: https://github.com/nuxt-community/axios-module/issues/308
    baseURL: process.env.API_URL,
  },

  auth: {
    strategies: {
      local: {
        endpoints: {
          login: { url: '/auth/login', method: 'post', propertyName: 'data.access_token' },
          logout: { url: '/api/logout', method: 'get' },
          user: { url: '/profile', method: 'get', propertyName: 'data' }
        },
      }
    },
    redirect: false,
  },

  // Vuetify module configuration: https://go.nuxtjs.dev/config-vuetify
  vuetify: {
    customVariables: ['~/assets/variables.scss'],
    theme: {
      dark: false,
      themes: {
        dark: {
          primary: colors.blue.darken2,
          accent: colors.grey.darken3,
          secondary: colors.amber.darken3,
          info: colors.teal.lighten1,
          warning: colors.amber.base,
          error: colors.deepOrange.accent4,
          success: colors.green.accent3
        },
        light :{
          base:"#D83852"
        }
      }
    }
  },

  // Build Configuration: https://go.nuxtjs.dev/config-build
  build: {
    transpile: [/^helpers/, /^vuetify/],
    babel: {
      plugins: [
        '@babel/plugin-proposal-optional-chaining',
        '@babel/plugin-proposal-nullish-coalescing-operator'
      ],
      presets({ isServer }) {
        return [
          [
            require.resolve('@nuxt/babel-preset-app'),
            {
              buildTarget: isServer ? 'server' : 'client',
              corejs: { version: 3 }
            }
          ]
        ]
      }
    }
  },
  loadingIndicator: false,
  server: {
    port: 4502,
  },
  serverMiddleware: [
    '~/server-middleware/health',
    '~/server-middleware/remote-log'
  ],
}
