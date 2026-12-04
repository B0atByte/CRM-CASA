<template>
  <div>
    <div class="pa-5">
      <div class="w-100 d-inline-flex justify-center">
        <div class="d-flex align-end" style="position: absolute; left: 10px">
          <v-btn icon white @click="$router.push('/home')"><v-icon large>mdi-chevron-left</v-icon></v-btn>
        </div>
        <div class="d-flex mt-2" style="position:relative">
          <span style="font-weight:bold; font-size: 16px; ">คูปองของฉัน</span>
        </div>
        <div class="d-flex mt-1">
        </div>
      </div>
    </div>
  <div class="warpper">
    
    <div class="warpper-content">
      
      <div class="warpper-content-detail">
        <v-tabs
          v-model="tab"
          background-color="transparent"
          color="basil"
          grow
        >
          <v-tabs-slider color="#AEDC91" style="border:5px;"></v-tabs-slider>
          <v-tab
            v-for="item in tab_items"
            :key="item"
            style="width: 50%"
          >
            {{ item }}
          </v-tab>
        </v-tabs>

        <v-tabs-items v-model="tab">
          <v-tab-item
            v-for="item in tab_items"
            :key="item"
          >
            <v-row v-if="tab===0" class="py-4">
              <v-col
                v-for="item in coupon_can_use"
                :key="item.id"
                cols="12"
                style="filter: drop-shadow(0px 0px 3px rgba(0, 0, 0, 0.2));
                display: flex;
                justify-content: center;"
                
              >
                <div class="coupon d-flex" style="width: 98%" @click="$router.push({ path: `/redeem/${item?.COUPON_CODE}`, query: { type : 'use' }})">
                  <div style="width:100px; height:100px; flex: none">
                    <img
                      :src="`${url_pool}/images/${item?.COUPON?.COUPON_IMAGE}`"
                      crossorigin="anonymous"
                      class="w-100"
                    />
                  </div>
                  <div class="d-flex flex-column px-4 w-100">
                    <span>{{ item?.COUPON?.COUPON_NAME_TH }}</span>
                    <v-spacer></v-spacer>
                    <!-- <span class="text-condition mb-2">{{ $helpers.thai_date(new Date(item?.EXPIRE_DATE)) }}</span> -->
                    <span class="text-condition mb-2">ใช้แล้ว / หมดอายุ {{ item?.EXPIRE_REDEEM_DATE_DISPLAY }}</span>
                  </div>
                </div>
              </v-col>
            </v-row>
            <v-row v-if="tab===1" class="py-4">
              <v-col
                v-for="item in coupon_is_expire"
                :key="item.id"
                cols="12"
                style="filter: drop-shadow(0px 0px 3px rgba(0, 0, 0, 0.2));
                display: flex;
                justify-content: center;"
                
              >
                <div 
                  class="coupon d-flex" 
                  style="width: 98%" 
                  @click="item?.DISABLE ? null : $router.push({ path: `/redeem/${item?.COUPON_CODE}`, query: { type : 'used' }})"
                >
                  <div style="width:100px; height:100px; flex: none">
                    <img
                      v-if="!item?.DISABLE"
                      :src="`${url_pool}/images/${item?.COUPON?.COUPON_IMAGE}`"
                      crossorigin="anonymous"
                      class="w-100"
                    />
                    <img
                      v-else
                      :src="`${url_pool}/images/${item?.COUPON?.COUPON_IMAGE}`"
                      crossorigin="anonymous"
                      class="w-100"
                      style="filter: grayscale(1)"
                    />
                  </div>
                  <div class="d-flex flex-column px-4  w-100">
                    <span>{{ item?.COUPON?.COUPON_NAME_TH }}</span>
                    <v-spacer></v-spacer>
                    <!-- <span class="text-condition mb-2">{{ $helpers.thai_date(new Date(item?.EXPIRE_DATE)) }}</span> -->
                    <span class="text-condition mb-2">ใช้แล้ว / หมดอายุ {{ item?.EXPIRE_REDEEM_DATE_DISPLAY }}</span>
                  </div>
                </div>
              </v-col>
            </v-row>
            <!-- <v-row class="py-4">
              
            </v-row> -->
          </v-tab-item>
        </v-tabs-items>
      </div>
    </div>
  </div>
  </div>
</template>

<script>
export default {
  layout: "user",
  data() {
    return {
      tab: null,
      tab_items: ['ใช้ได้', 'ใช้แล้ว / หมดอายุ'],
      coupon_can_use: [],
      coupon_is_expire: [],
      url_pool: '',
      expire_date: ''
    };
  },
  methods: {
    async initial() {
      await this.get_my_coupon()
    },
    async get_my_coupon() {
      let res = await this.$axios.get(`/coupon/get_my_coupon`);
      console.log('initial get_my_coupon');
      console.log(res.data.data);
      console.log('initial get_my_coupon');
      // this.coupon_can_use = res.data.data
      let data = res.data.data
      // data.map( o => {
      //   o.DISABLE = new Date().getTime() > new Date(new Date(o?.USED_DATE).getTime() + 15*60000).getTime() || o?.STATUS_USED ==='EXPIRE_REDEEM'  ? true : false
      //   if (o.COUPON.COUPON_EXPIRE_DAY_TYPE === 'limit') {
      //     const futureDate = new Date(o?.UPDATE_DATE);
      //     futureDate.setDate(futureDate.getDate() + 7);
      //     o.EXPIRE_DATE = futureDate
      //   } else {
      //     o.EXPIRE_DATE = o?.COUPON?.COUPON_EXPIRE_DATE
      //   }
      // })
      console.log('data',data);
      this.coupon_can_use = res.data.data.filter(o => o.STATUS_USED === null)
      this.coupon_is_expire = res.data.data.filter(o => o.STATUS_USED !== null)
    },
  },
  mounted() {
    this.initial()
    this.url_pool=process.env.API_URL_POOL
    console.log(process.env.API_URL_POOL);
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
}
.warpper-text-header {
  padding: 0 18px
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
  justify-content: space-between;
}
.text-content-header-profile {
  display: block;
  font-weight: 700;
  font-size: 16px;
}
.text-content-header-description {
  display: block;
  font-weight: 400;
  font-size: 12px;
}
.warpper-content-detail {
  padding: 0px 18px;
  overflow: scroll;
  height: calc(100vh - 200px);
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
.px-18 {
  padding: 0 18px;
}
.coupon {
  -webkit-mask-image: radial-gradient(circle at 6px, transparent 6px, red 6.5px);
  -webkit-mask-position: -6px;
  -webkit-mask-size: 100% 17px;
  background-color: #FFFFFF;
  height: 129px;
  padding: 15px;
}
.text-condition {
  font-size: 14px;
  font-weight: 400;
  display: block;
}
</style>

box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;
box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
box-shadow: rgba(50, 50, 93, 0.25) 0px 13px 27px -5px, rgba(0, 0, 0, 0.3) 0px 8px 16px -8px;

rgba(50, 50, 93, 1) 0px 18px 40px 21px, rgba(50, 49, 93, 1) 56px 2px 67px 44px, rgba(50, 49, 93, 1) 56px 2px 67px 44px, rgba(50, 49, 93, 1) 56px 2px 67px 44px