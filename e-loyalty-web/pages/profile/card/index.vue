
<template>
  <div>
    <div class="pa-5">
      <div class="w-100 d-inline-flex justify-center">
        <div class="d-flex align-end" style="position: absolute; left: 10px">
          <v-btn icon white @click="$router.push('/profile')"><v-icon large>mdi-chevron-left</v-icon></v-btn>
        </div>
        <div class="d-flex mt-2" style="position:relative">
          <span style="font-weight:bold; font-size: 16px; ">Privilege Card</span>
        </div>
        <div class="d-flex mt-1">
        </div>
      </div>
    </div>
    <div class="warpper">
    
    <div class="warpper-content">
      <div class="warpper-content-header mb-3">
        <div v-if="user.liff_profile.pictureUrl != ''" class="warpper-image-profile">
          <img 
            :src="user?.liff_profile?.pictureUrl"
            alt=""
          >
          
        </div>
        <div v-else class="warpper-image-profile">
          <img 
            :src="require('~/assets/images/blank-profile.png')"
            alt=""
            class="w-100"
          >
        </div>

        <div class="warpper-text-header">
          <span class="text-left text-content-header-profile">{{ user?.profile?.firstName }} {{ user?.profile?.lastName }}</span>
          <!-- <div class="d-flex">
            <span class="text-left text-content-header-description">หมายเลขสมาชิก CS1007485239</span>
            <img 
              :src="require('~/assets/images/profile/copy.png')"
              alt=""
              style="width:19px; height:19px"
            >
          </div> -->
        </div>
      </div>
      <div class="px-18">
        <v-divider style="padding: 0 18px"></v-divider>
      </div>
      <div class="warpper-content-detail">
        <div v-for="(item, index) in cards" :key="index" class="warpper-content-wallet mb-5" >
          <img 
            :src="`${url_pool}/vip/${item?.CARD?.CARD_FRONT_IMAGE}`" 
            alt=""
            class="w-100 mb-5"
            crossorigin="anonymous" 
            style="cursor :pointer"
            @click="$router.push(`/profile/card/${item?.CARD_ID}`)"
          >
          <v-spacer></v-spacer>
          <div>
            <span style="font-size:14px; font-weight: 400; "> {{item?.CARD?.CARD_NAME_TH}}</span>
          </div>
        </div>
        <!-- <div style="display: flex; flex-direction: column; align-items: center">
            <span style="font-size:12px; font-weight: 400; ">Powered by</span>
            <img 
              :src="require('~/assets/images/jventures.png')"
              alt=""
              style="width:65px; height:12px"
            >
          </div> -->
      </div>
    </div>
  </div>
  </div>
  
</template>

<script>
import { mapState, mapActions } from "vuex";
export default {
  layout: "card",
  data() {
    return {
      url_pool : '',
      loading : false,
      cards : []
    };
  },
  computed: {
    ...mapState(["user"])
  },
  methods: {
    async initial() {
      let res = await this.$axios.get(`/card/list`);
      console.log('initial get_coupon');
      console.log(res.data.data);
      console.log('initial get_coupon');
      this.cards = res.data.data
    }
  },
  async mounted() {
    this.loading = true
    this.initial()
    this.url_pool=process.env.API_URL_POOL
    console.log(process.env.API_URL_POOL);
    this.loading = false
  }
}
</script>

<style scoped>
.warpper {
  position: relative;
  background-color: #ffffff;
  min-height: calc(100vh - 136px);
  border-radius: 32px 32px 0px 0px;
  /* padding: 0px 18px; */
  display: flex;
  justify-content: center;
}
.warpper-profile {
  position: absolute;
  top: -70px;
  display: flex;
  width: 100%;
  padding: 0 18px;
}
.warpper-image-profile {
  width: 60px;
  height: 60px;
  align-self: center;
  border-radius: 60px;
  overflow: hidden;
}
.warpper-text-header {
  padding: 0 18px;
  align-content: center;
}
.text-header-profile {
  display: block;
  font-weight: 400;
  font-size: 15px;
}
.text-header-description {
  display: block;
  font-weight: 700;
  font-size: 18px;
}
.warpper-logo {
  width: 50px;
  height: 62px;
  border-radius: 50%;
  position: absolute;
  top: -56px;
  right: 22px;
}
.warpper-content {
  padding-top: 35px;
  width: 100%;
}
img {
  width: 100%;
}
.warpper-content-header {
  display: flex;
  padding: 0 18px;
}
.text-content-header-profile {
  display: block;
  font-weight: 700;
  font-size: 18px;
}
.text-content-header-description {
  display: block;
  font-weight: 400;
  font-size: 12px;
}
.warpper-content-detail {
  padding: 18px;
  overflow: scroll;
  height: calc(100vh - 254px);
}
.warpper-content-wallet {
  width: 100%;
  border-radius: 10px;
  display: flex;
  /* justify-content: center; */
  /* align-items: center; */
  flex-direction: column;
}
.content-wallet {
  display: flex;
  align-items: center;
}
.content-profile {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
.text-wallet {
  font-size: 16px;
  font-weight: 400;
}
.text-header {
  display: block;
  font-weight: 700;
  font-size: 24px;
}
.text-title {
  display: block;

}
.text-description {
  display: block;
  font-weight: 400;
  font-size: 16px;
}
.text-label {
  display: block;
  font-weight: 400;
  font-size: 14px;
}
.text-input {
  height: 54px;
  width: 100%;
  border: 1px solid #DCE2EF;
  border-radius: 10px;
  padding: 0 15px;
}
.text-success {
  color: #90C897 !important;
}
.btn-next {
  background-color: #000000 !important;
  min-width: 262px !important;
  height: 50px !important;
  border-radius: 55px;
  color: #ffffff !important;
}
.btn-logout {
  background-color: #ffffff !important;
  border: 1px solid #d9d9d9;
  min-width: 262px !important;
  height: 50px !important;
  border-radius: 55px;
  color: #262626 !important;
}
.px-18 {
  padding: 0 18px;
}
</style>