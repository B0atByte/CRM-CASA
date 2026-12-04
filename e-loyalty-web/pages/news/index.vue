<template>
  <div>
    <div class="pa-5">
      <div class="w-100 d-inline-flex justify-center">
        <div class="d-flex align-end" style="position: absolute; left: 10px">
          <v-btn icon white @click="$router.push('/home')"><v-icon large>mdi-chevron-left</v-icon></v-btn>
        </div>
        <div class="d-flex mt-2" style="position:relative">
          <span style="font-weight:bold; font-size: 16px; ">ข่าวสาร</span>
        </div>
        <div class="d-flex mt-1" style="position: absolute; right: 10px">
          <v-btn icon white @click="show = !show">
            <div class="warpper-image">
              <img 
                :src="require('~/assets/images/icon/filter.svg')"
                alt=""
                class="w-100"
              >
            </div>
          </v-btn>
        </div>
      </div>
    </div>
    <div class="warpper">
      <div class="warpper-content">
        <v-card v-for="(item,i) in items" :key="i" class="mb-5" style="box-shadow:none; border: 1px solid #e1e1e1; border-radius:10px">
          <div style="overflow: hidden; height:200px">
            <img 
              :src="`${url_pool}/banners/${item.BANNER_IMAGE}`"
              alt=""
              class="w-100"
              crossorigin="anonymous"
            >
          </div>
          <v-card-text class="d-flex flex-column pa-3">
            <span class="d-block">{{ item?.BANNER_NAME_TH }}</span>
            <a v-if="item?.BANNER_ACTION === 'Open web view' && item?.BANNER_URL !== ''" :href="item?.BANNER_URL" target="_blank">
              <span class="d-block text-end">อ่านเพิ่มเติม</span>
            </a>
          </v-card-text>
        </v-card>
      </div>
    </div>
    <div v-if="show" class="custom-warpper-dialog">
      <div class="custom-content-dialog d-flex flex-column justify-space-between align-center">
        <div class="d-flex flex-column align-center">
          <div style="width:65px" class="">
            <img src="~/assets/images/icon/logo_filter.svg" class="w-100" alt="">
          </div>
        </div>
        <div class="w-100 text-center">
          <span class="" @click="initial('ASC')">เก่า</span>
        </div>
        <div class="w-100 text-center">
          <span class="" @click="initial('DESC')">ใหม่</span>
        </div>
      </div>
    </div>
  </div>
  
</template>

<script>
import { mapState, mapActions } from "vuex";
export default {
  layout: "promotions",
  data() {
    return {
      items: [],
      loading: false,
      url_pool : '',
      show: false
    };
  },
  computed: {
    ...mapState(["user"])
  },
  methods: {
    async initial(filter) {
      try {
        this.show = false
        this.loading = true
        let res = await this.$axios.get(`/banner/section/2`, {
          params : {
            order : filter
          }
        });
        this.loading = false
        console.log('initial get_banner_promotion');
        console.log(res.data.data);
        console.log('initial get_banner_promotion');
        this.items = res.data.data
      } catch (error) {
        this.loading = false
        console.log('inital get_banner_promotion',error);
      }
    },

  },
  async mounted () {
    await this.initial('DESC')
    this.url_pool=process.env.API_URL_POOL
  }
}
</script>

<style scoped>
.warpper {
  position: relative;
  background-color: #ffffff;
  min-height: calc(100vh - 72px);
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
  width: 65px;
  height: 65px;
  align-self: center;
  border-radius: 65px;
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
  padding: 35px 18px 0px 18px;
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
  background-color: #D9D9D9;
  height: 48px;
  width: 100%;
  border-radius: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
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
.custom-warpper-dialog {
  height: 100%;
  width: 100%;
  position: absolute;
  background-color: rgba(0, 0, 0, 0.2);
  z-index: 100;
  top: 0;
  transition: ease-in;
}
.custom-content-dialog {
  transition: all 0.9s ease;
  height: 200px;
  background-color: rgb(255, 255, 255);
  bottom: 0px;
  position: fixed;
  overflow-y: scroll;
  width: 100%;
  border-radius: 60px 60px 0px 0px;
  padding: 15px;
}
</style>