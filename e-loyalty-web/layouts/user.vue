<template>
  <v-app style="height: 100vh; position: fixed; 
    top: 0;
    bottom:0;
    overflow: hidden;">
    <v-container class="px-0 py-0 mw-700" style="position: fixed; height: 100vh;">

      <Alert  />
      <JpointAlert  />
      <JpointAlertError  />
      <div class="img--bg" style="background-color: #AEDC91"></div>
      <Nuxt />
      <div class="warpper-footer">
        <div class="warpper-footer-button" @click="$router.push('/privilege')">
          <div class="warpper-image">
            <img 
              :src="$route.path === '/privilege' ? require('~/assets/images/footer/gift-active.svg') : require('~/assets/images/footer/gift.svg')"
              alt=""
              class="w-100"
            >
          </div>
          <span :class="`${$route.path === '/privilege' ? 'active-text' : ''} text-button`">Rewards</span>
        </div>
        <div class="warpper-footer-button" @click="$router.push('/home')">
          <div class="warpper-image-logo">
            <img 
              :src="$route.path === '/home' ? require('~/assets/images/footer/logo-active.svg') : require('~/assets/images/footer/logo.svg')"
              alt=""
              class="w-100"
            >
          </div>
        </div>
        <div class="warpper-footer-button" @click="$router.push('/coupon')" >
          <div class="warpper-image">
            <img 
              :src="$route.path === '/coupon' ? require('~/assets/images/footer/coupon-active.svg') : require('~/assets/images/footer/coupon.svg')"
              alt=""
              class="w-100"
            >
          </div>
          <span :class="`${$route.path === '/coupon' ? 'active-text' : ''} text-button`">My Coupon</span>
        </div>
        <div class="warpper-footer-button" @click="$router.push('/profile')">
          <div class="warpper-image">
            <img 
              :src="$route.path === '/profile' ? require('~/assets/images/footer/person-active.svg') : require('~/assets/images/footer/person.svg')"
              alt=""
              class="w-100"
            >
          </div>
          <span :class="`${$route.path === '/profile' ? 'active-text' : ''} text-button`">My Profile</span>
        </div>
      </div>

    </v-container>
  </v-app>
</template>
<script>
import { mapState, mapActions } from 'vuex'
import Dialog from "~/components/Dialog";
const { Alert, JpointAlert, JpointAlertError } = Dialog;
export default {
  components: {
    Alert,
    JpointAlert,
    JpointAlertError
  },
  computed: {
    ...mapState(["alert"]),
    ...mapActions("alert", ["set_show_dialog"]),
  },
  updated() {
    console.log('asdfasdf--------------->');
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
  position: absolute;
  width: 100%;
  border-radius: 50px 50px 0px 0px;
  bottom: 0;
  z-index: 10; /* was unset -> content (z-index:1) overlapped the footer and ate taps */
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
  font-family: 'LINE Seed Sans TH App', sans-serif !important;
  color: #757575;
  font-size: 10px !important;
  font-weight: 400;
  line-height: 2;
}
.active-text {
  color : #000000 !important; 
}
</style>