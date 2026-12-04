<template>
  <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 100vh">
    <Loading />
  </div>
  <div v-else class="warpper">
    <div class="warpper-profile">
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
        <span class="text-left text-header-profile">สวัสดี</span>
        <span class="text-left text-header-description">{{ user?.profile?.FIRST_NAME }} {{ user?.profile?.LAST_NAME }}</span>
      </div>
    </div>
    <div class="warpper-logo">
      <img 
        :src="require('~/assets/images/logo-rabbit.png')"
        alt=""
      >
    </div>
    <div class="warpper-content">
      <div class="warpper-content-header mb-3">
        <div v-if="user?.connect_jpoint && user?.result_connect_jpoint" class="d-flex">
          <div class="warpper-image-logo">
            <img 
              :src="require('~/assets/images/logo-jpoint.png')"
              alt=""
            >
          </div>

          <div class="warpper-text-header">
            <span class="text-left text-content-header-profile">{{ Object.keys(user?.profile).length != 0 ? $helpers.currency_Format(this.user?.point_amount, false) : 0 }} คะแนน</span>
            <!-- <span class="text-left text-content-header-description">25 คะแนนจะหมดอายุภายใน 31 ธ.ค. 2564</span> -->
          </div>
        </div>
        <div v-else class="d-flex">
          <div class="warpper-image-logo">
            <img 
              :src="require('~/assets/images/logo-jpoint.png')"
              alt=""
            >
          </div>

          <div class="warpper-text-header" style="
  display: flex;
  align-items: center;">
            <div style="background-color: #90C897; padding: 2px 15px; border-radius: 30px; color: #fff; cursor: pointer;" @click="$router.push(`/jpoint`)">
              <span class="text-left text-content-header-profile-jpoint">เชื่อมต่อ J POINT</span>
            </div>
          </div>
        </div>
        <div @click="$router.push('/coupon')" class="d-flex justify-center align-center" style="background-color:#CCE9B9; border-radius:10px; width: 125px; cursor: pointer;">
            <span style="display:block" class="me-2">คูปองของฉัน</span>
            <div style="width:18px; height:18px">
              <img 
                :src="require('~/assets/images/icon/icon_coupon_black.svg')"
                alt=""
                style="width:100%"
              >
            </div>
          </div>
      </div>
      <div class="px-18">
        <v-divider style="padding: 0 18px"></v-divider>
      </div>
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
          >
            {{ item }}
          </v-tab>
        </v-tabs>

        <v-tabs-items v-model="tab">
          <v-tab-item>
            <v-row class="py-4">
              <v-col
                v-for="item in items_coupon"
                :key="item.id"
                cols="6"
              >
                <v-card
                  outlined
                  style="border-radius: 12px;"
                >
                  <div class="warpper-image-coupon">
                    <img
                      :src="`${url_pool}/images/${item?.COUPON_IMAGE}`"
                      crossorigin="anonymous"
                      class="w-100"
                    />
                  </div>

                  <v-card-text class="d-flex flex-column pa-3">
                    <div>
                      <span class="mb-2 text-coupon-name" style="">{{ item?.COUPON_NAME_TH }}</span>
                      <!-- <span class="mb-3" style="display:block; font-size: 10px; font-weight: 700 " v-html="item.COUPON_DESC_TH"></span> -->
                      <!-- <div v-html="item.COUPON_DESC_TH"></div> -->
                    </div>
                    <!-- <v-spacer></v-spacer> -->
                    <div>
                      <!-- <span class="text-center mb-2" style="display:block; font-size: 12px; font-weight: 700 ">{{ item?.COUPON_REMARK }}</span> -->
                      <span v-if="item?.FLG_FULL" class="text-center mb-2" style="display:block; font-size: 12px; font-weight: 700 ">สิทธิ์เต็มแล้ว</span>
                      <span v-else class="text-center mb-2" style="display:block; font-size: 12px; font-weight: 700 ">{{ item?.COUPON_USE_POINT === 0 ? 'ฟรี' : `${$helpers.currency_Format(item?.COUPON_USE_POINT, false)} คะแนน` }}</span>
                      <div class="text-center">
                        <v-btn  
                          style="background-color: #AEDC91; border-radius:20px !important; box-shadow: none" 
                          @click="$router.push(`/privilege/${item?.COUPON_ID}`)"
                        >แลกคูปอง</v-btn>
                      </div>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-tab-item>
          <v-tab-item>
            <v-row class="py-4">
              <v-col
                v-for="item in items_coupon_use_point"
                :key="item.id"
                cols="6"
              >
              <v-card
                  outlined
                  style="border-radius: 10px;"
                >
                <!-- :disabled="point_amount?.creditAmount < item?.COUPON_USE_POINT || current_date > new Date(item?.COUPON_EXPIRE_DATE)" -->

                  <div class="warpper-image-coupon">
                    <img
                      :src="`${url_pool}/images/${item?.COUPON_IMAGE}`"
                      crossorigin="anonymous"
                      class="w-100"
                    />
                  </div>

                  <v-card-text class="d-flex flex-column pa-3">
                    <div>
                      <span class="mb-2 text-coupon-name" style="">{{ item?.COUPON_NAME_TH }}</span>
                      <!-- <span class="mb-3" style="display:block; font-size: 10px; font-weight: 700 " v-html="item.COUPON_DESC_TH"></span> -->
                      <!-- <div v-html="item.COUPON_DESC_TH"></div> -->
                    </div>
                    <!-- <v-spacer></v-spacer> -->
                    <div>
                      <!-- <span class="text-center mb-2" style="display:block; font-size: 12px; font-weight: 700 ">{{ item?.COUPON_REMARK }}</span> -->
                      <span v-if="item?.FLG_FULL" class="text-center mb-2" style="display:block; font-size: 12px; font-weight: 700 ">สิทธิ์เต็มแล้ว</span>
                      <span v-else class="text-center mb-2" style="display:block; font-size: 12px; font-weight: 700 ">{{ item?.COUPON_USE_POINT === 0 ? 'ฟรี' : `${$helpers.currency_Format(item?.COUPON_USE_POINT, false)} คะแนน` }}</span>
                      <div class="text-center">
                        <v-btn 
                          style="background-color: #AEDC91; border-radius:20px !important; box-shadow: none" 
                          @click="$router.push(`/privilege/${item?.COUPON_ID}`)"
                        >แลกคูปอง</v-btn>
                      </div>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-tab-item>
        </v-tabs-items>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";
import Loading from '~/components/Loading.vue';
export default {
  components: {
    Loading
  },
  layout: "user",
  data() {
    return {
      tab: null,
      tab_items: ['แลกรับสิทธิ์', 'แลกคะแนน'],
      tab_data: [
        {
          id: 1,
          title: 'ฟรี 1 แก้ว Coca-Cola X Senorita',
          image: '11.png',
          condition: 'ฟรี'
        },
        {
          id: 2,
          title: 'ส่วนลด 5.- Coca-Cola X Senorita',
          image: '12.png',
          condition: '50 คะแนน'
        },
        {
          id: 3,
          title: 'ส่วนลด 5.- Coca-Cola X Senorita',
          image: '13.png',
          condition: '50 คะแนน'
        },
        {
          id: 4,
          title: 'ฟรี 1 แก้ว Coca-Cola X Senorita',
          image: '14.png',
          condition: 'ฟรี'
        },
      ],
      items_coupon: [],
      items_coupon_use_point: [],
      url_pool : '',
      point_amount : 0,
      current_date : new Date().getTime(),
      loading : false
    };
  },
  computed: {
    ...mapState(["user"])
  },
  methods: {
    ...mapActions("user", ["set_profile", "set_profile_jpoint", "set_point_amount","set_connect_jpoint", "set_type", "set_landing", "set_result_connect_jpoint"]),
    async initial() {
      this.loading = true
      await this.get_coupon()
      await this.get_profile()
      this.loading = false
    },
    async get_coupon() {
      let res = await this.$axios.get(`/coupon/list`);
      console.log('initial get_coupon');
      console.log(res.data.data);
      console.log('initial get_coupon');
      this.items_coupon = res.data.data.filter(o => o.COUPON_USE_POINT <= 0)
      this.items_coupon_use_point = res.data.data.filter(o => o.COUPON_USE_POINT > 0)
    },
    async get_profile() {
      let res = await this.$axios.get(`/profile/`)
      this.set_profile(res.data.data)

      if (this.user?.profile?.CONNECT_JPOINT) {
        let profile_jpoint = await this.get_profile_jpoint()
        console.log('profile_jpoint',profile_jpoint);
        if (!profile_jpoint){
          console.log('asdfasdf');
          this.set_connect_jpoint(false)
        } else {
          this.set_connect_jpoint(true)
        }
      }
    },
    async get_profile_jpoint() {
      let res = await this.$axios.get(`/profile/profile_jpoint`)
      console.log('get_profile_jpoint ',res);
      
      if (res.data.status) {
        this.set_profile_jpoint(res.data.data)
        let point_amount = this.user?.profile_jpoint?.credits.find(
          (item) => item.creditType == "POINT"
        )

        this.set_result_connect_jpoint(true)
        this.set_point_amount(point_amount.creditAmount)
        return true
      } else {

        this.set_result_connect_jpoint(false)
        this.set_point_amount(0)
        return false
      }
      
    },
  },
  mounted() {
    this.initial()
    this.url_pool=process.env.API_URL_POOL
    // this.point_amount = this.user?.profile?.credits.find(
    //   (item) => item.creditType == "POINT"
    // )
  }
}
</script>

<style scoped>
.warpper {
  position: relative;
  margin-top: 136px;
  min-height: calc(100vh - 136px);
  background-color: #ffffff;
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
  border-radius: 50px;
  overflow: hidden;
}
.warpper-image-logo {
  width: 40px;
  height: 40px;
  align-self: center;
  border-radius: 50px;
  overflow: hidden;
}
.warpper-text-header {
  padding: 0 18px;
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
.text-content-header-profile-jpoint {
  display: block;
  font-weight: 700;
  font-size: 14px;
}
.text-content-header-description {
  display: block;
  font-weight: 400;
  font-size: 12px;
}
.warpper-content-detail {
  padding: 18px;
  overflow: scroll;
  height: calc(100vh - 294px);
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
.basil {
  background-color: #FFFBE6 !important;
}
.basil--text {
  color: #356859 !important;
}
.text-coupon-name {
  display:block; 
  font-size: 14px; 
  font-weight: 700; 
  text-overflow: ellipsis; 
  overflow: hidden; 
  width: 100%;
  text-wrap: nowrap; 
}
.warpper-image-coupon {
  border-radius: 10px 10px 0px 0px;
  overflow: hidden;
  height: 95px;
}
</style>