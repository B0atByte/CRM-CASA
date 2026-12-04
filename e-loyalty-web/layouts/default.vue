<template>
  <v-app class="h-100">
    <liff-authen />
    <v-container class="h-100 px-0 py-0 mw-700" style="background-color: #AEDC91;">
      <div class="img--bg" ></div>
      <Nuxt />
    </v-container>
    <Alert  />
    <AlertError />
  </v-app>
</template>
<script>
import { mapState, mapActions } from 'vuex'
import Dialog from "~/components/Dialog";
const { Alert,AlertError  } = Dialog;
export default {
  components: {
    Alert,
    AlertError
  },
  computed: {
    ...mapState(["alert", "alert_error"]),
  },
  methods: {
    ...mapActions("alert", ["set_show_dialog"]),
    ...mapActions("alert_error", ["set_show_dialog"]),
  },
}
</script>

<style scoped>
.img--bg {
  background-image: url('assets/images/bg.png');
  background-position: center;
  background-repeat: no-repeat;
  background-size: contain;
  width: 100%;
  height: 200px;
  position: absolute;
  top: -32px;
}
.content--section {
  margin-top: 76px;
  width: 100%;
  height: calc(100vh - 76px);
  z-index: 1;
}
</style>