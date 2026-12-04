<template>
  <v-app class="h-100">
    <v-container class="h-100 px-0 py-0 mw-700" style="position: fixed">
      <div class="img--bg" style="background-color: #AEDC91"></div>
      <Nuxt />
    </v-container>
  </v-app>
</template>
<script>
import { mapState, mapActions } from 'vuex'
export default {
  computed: {
    ...mapState(["alert"]),
    ...mapActions("alert", ["set_show_dialog"]),
  }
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
.warpper-footer {
  background-color: #AEDC91;
  display: flex;
  justify-content: space-evenly;
  height: 90px;
  align-items: center;
  position: fixed;
  width: 100%;
  border-radius: 50px 50px 0px 0px;
  bottom: 0;
  
}
.warpper-image-logo {
  width: 28px;
  height: 43px;
}
.warpper-footer-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}
.warpper-image {
  width: 28px;
  height: 28px;
}
.text-button {
  color: #757575;
  font-size: 12px !important;
  font-weight: 400;
  line-height: 2;
}
</style>