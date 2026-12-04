<template>
  <v-app class="h-100">
    <liff-authen />
    <v-container class="h-100 px-0 py-0" style="background-color: #acda8f;">
      <Nuxt />
    </v-container>
  </v-app>
</template>
<script>
import { mapState, mapActions } from 'vuex'
export default {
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