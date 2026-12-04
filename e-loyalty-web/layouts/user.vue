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
          <div class="nav-icon">
            <img :src="$route.path === '/privilege' ? require('~/assets/images/footer/gift-active.svg') : require('~/assets/images/footer/gift.svg')" alt="">
          </div>
          <span :class="`${$route.path === '/privilege' ? 'active-text' : ''} text-button`">Rewards</span>
        </div>
        <div class="warpper-footer-button" @click="$router.push('/home')">
          <div class="nav-icon">
            <img :src="$route.path === '/home' ? require('~/assets/images/footer/logo-active.svg') : require('~/assets/images/footer/logo.svg')" alt="">
          </div>
          <span :class="`${$route.path === '/home' ? 'active-text' : ''} text-button`">Home</span>
        </div>
        <div class="warpper-footer-button" @click="$router.push('/coupon')">
          <div class="nav-icon">
            <img :src="$route.path === '/coupon' ? require('~/assets/images/footer/coupon-active.svg') : require('~/assets/images/footer/coupon.svg')" alt="">
          </div>
          <span :class="`${$route.path === '/coupon' ? 'active-text' : ''} text-button`">My Coupon</span>
        </div>
        <div class="warpper-footer-button" @click="$router.push('/profile')">
          <div class="nav-icon">
            <img :src="$route.path === '/profile' ? require('~/assets/images/footer/person-active.svg') : require('~/assets/images/footer/person.svg')" alt="">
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
  justify-content: space-around;
  height: 90px;
  align-items: center;
  position: absolute;
  width: 100%;
  border-radius: 32px 32px 0px 0px;
  bottom: 0;
  z-index: 10; /* was unset -> content (z-index:1) overlapped the footer and ate taps */
}
.warpper-footer-button {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  transition: transform 0.12s ease;
}
.warpper-footer-button:active {
  transform: scale(0.92);
}
.nav-icon {
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nav-icon img {
  height: 26px;
  width: auto;
  object-fit: contain;
}
.text-button {
  font-family: 'LINE Seed Sans TH App', sans-serif !important;
  color: #5a6b55;
  font-size: 10px !important;
  font-weight: 500;
  line-height: 1.2;
}
.active-text {
  color: #1f3d2b !important;
  font-weight: 700;
}
</style>