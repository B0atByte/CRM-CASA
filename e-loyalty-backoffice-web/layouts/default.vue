<template>
  <v-app dark>
    <v-navigation-drawer
      class="bg-primary"
      v-model="drawer"
      :mini-variant="miniVariant"
      :clipped="clipped"
      fixed
      app
    >
      <div style="height: 120px" class="d-flex justify-center align-center">
        <div style="width: auto; height: 47px">
          <img :src="require('~/assets/logo/logo.svg')" alt="" />
        </div>
      </div>
      <v-list>
        <v-list-item-group>
          <div
            v-for="(item, index) in menuSidebar"
            :key="item.text + '-' + index"
          >
            <v-list-group
            
              v-if="item.items"
              no-icon
              active-class="custom-expanded-class"
            >
              <template v-slot:activator>
                <v-list-item-action class="layout-warpper-icon">
                  <img :src="require(`~/assets/icons/${item.icon}`)" alt="" />
                </v-list-item-action>
                <v-list-item-title>{{ item.text }}</v-list-item-title>
              </template>
              <v-list-item
                v-for="(subItem, index) in item.items"
                :key="subItem.text + '-' + index"
                :to="subItem.href"
                active-class="custom-active-class"
                router
                exact
              >
                <v-list-item-action
                  class="layout-warpper-icon"
                ></v-list-item-action>
                <v-list-item-title>
                  {{ subItem.text }}
                </v-list-item-title>
              </v-list-item>
            </v-list-group>

            <v-list-item
              v-else
              :to="item.href"
              active-class="custom-active-class"
            >
              <v-list-item-action class="layout-warpper-icon">
                <img
                  v-if="item.icon"
                  :src="getSvgContent(item.icon)"
                  :alt="item.text"
                  class="layout-icon"
                />
              </v-list-item-action>
              <v-list-item-title>{{ item.text }}</v-list-item-title>
            </v-list-item>
          </div>
        </v-list-item-group>
      </v-list>
    </v-navigation-drawer>
    <v-app-bar
      elevation="0"
      :clipped-left="clipped"
      fixed
      app
      height="60"
      style="background-color: #ffffff"
    >
      <v-app-bar-nav-icon @click.stop="drawer = !drawer" />
      <v-toolbar-title class="text-capitalize font-weight-bold ml-1">{{
        pageName
      }}</v-toolbar-title>

      <v-spacer />

      <div class="lang-switch mr-3">
        <button type="button" :class="{ active: uiLang === 'th' }" @click="setLang('th')">ไทย</button>
        <button type="button" :class="{ active: uiLang === 'en' }" @click="setLang('en')">EN</button>
      </div>
      <div class="font-size14 mr-1 text--secondary">{{ userName }}</div>
      <v-menu offset-y>
        <template v-slot:activator="{ on, attrs }">
          <v-btn v-bind="attrs" v-on="on" icon>
            <v-icon size="small">mdi-arrow-down-drop-circle-outline</v-icon>
          </v-btn>
        </template>
        <v-list>
          <v-list-item v-for="(item, index) in profileMenus" :key="index">
            <v-list-item-title>{{ item.title }}</v-list-item-title>
          </v-list-item>
          <v-list-item @click="logout">
            <v-list-item-title>Logout</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-app-bar>
    <v-main class="grey lighten-2">
      <div style="margin-top: 8px">
        <Nuxt />
      </div>
    </v-main>
    <v-navigation-drawer v-model="rightDrawer" :right="right" temporary fixed>
    </v-navigation-drawer>
  </v-app>
</template>

<script>
import ConfigMenuApp from "~/configs/menu-app";
import ConfigPageName from "~/configs/page-name";

export default {
  name: "DefaultLayout",
  middleware: ["admin"],
  data() {
    return {
      uiLang:
        (process.client &&
          (localStorage.getItem("ui-lang") || "th")) ||
        "th",
      menuSidebar: ConfigMenuApp,
      clipped: false,
      drawer: true,
      fixed: false,
      miniVariant: false,
      right: true,
      rightDrawer: false,
      profileMenus: [],
      //snack bar
      snackbar: false,
      snackbar_text: "",
      snackbar_color: "",
    };
  },
  computed: {
    pageName() {
      return (
        ConfigPageName.find((v) => v.routeName === this.$route.name)?.text ||
        this.$route.name
      );
    },
    userName() {
      const first_name = this.$store.state.user.FIRST_NAME || ""
      const last_name = this.$store.state.user.LAST_NAME || ""
      return `${first_name} ${last_name}`;
    },
    role() {
      return this.$store.state.user.ROLE;
    },
    getBreadcrumbs() {
      const breadcrumbs = [];
      this.findBreadcrumbs(ConfigMenuApp, this.$route.path, breadcrumbs);
      return breadcrumbs;
    },
  },
  methods: {
    setLang(l) {
      this.uiLang = l;
      if (process.client && window.__setUiLang) {
        window.__setUiLang(l);
      }
    },
    getSvgContent(icon) {
      return require(`~/assets/icons/${icon}`);
    },
    async logout() {
      try {
        await this.$store.dispatch("logout");
        this.$router.push("/");
      } catch ({ $message }) {
        console.error($message);
        this.snackbar = true;
        this.snackbar_text = $message;
        this.snackbar_color = "error";
      }
    },
  },
};
</script>
