<template>
  <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 100vh">
    <Loading />
  </div>
  <div v-else class="warpper">
    <div @click="open_redeem" class="icon-qr-reader">
      <!-- <v-icon style="color:#fff;">mdi-keyboard-backspace</v-icon> -->
      
      <div style="width:18px" class="d-flex">
        <img src="~/assets/images/coupon/qr_reader.svg" class="w-100" alt="">
      </div>
    </div>
    <div @click="$router.push('/location')" class="icon-location">
      <!-- <v-icon style="color:#fff;">mdi-keyboard-backspace</v-icon> -->
      
      <div style="width:20px" class="d-flex">
        <img src="~/assets/images/location.svg" class="w-100" alt="">
      </div>
    </div>
    <div class="warpper-profile">
      <div v-if="user.liff_profile.pictureUrl != ''" class="warpper-image-profile">
        <img 
          :src="user && user.liff_profile ? user.liff_profile.pictureUrl : ''"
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
        <span class="text-left text-header-description">{{ (user && user.profile) ? user.profile.FIRST_NAME : '' }} {{ (user && user.profile) ? user.profile.LAST_NAME : '' }}</span>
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
        <div v-if="user && user.connect_jpoint && user.result_connect_jpoint" class="d-flex">
          <div class="warpper-image-logo">
            <a href="https://page.line.me/jpoint" target="_blank" >
              <img 
                :src="require('~/assets/images/logo-jpoint.png')"
                alt=""
              >
            </a>
            <img 
              :src="require('~/assets/images/logo-jpoint.png')"
              alt=""
            >
          </div>

          <div class="warpper-text-header">
            <span class="text-left text-content-header-profile">{{ (user && user.profile && Object.keys(user.profile).length != 0) ? $helpers.currency_Format(user.point_amount, false) : 0 }} คะแนน</span>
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

          <div class="warpper-text-header" style="display: flex; align-items: center;">
            <div style="background-color: #90C897; padding: 2px 15px; border-radius: 30px; color: #fff; cursor: pointer;" @click="$router.push(`/jpoint`)">
              <span class="text-left text-content-header-profile-jpoint">เชื่อมต่อ J POINT</span>
            </div>
          </div>
        </div>
        <!-- <div class="warpper-image-profile">
          <img 
            :src="require('~/assets/images/logo-qr.png')"
            alt=""
          >
        </div> -->
      </div>
      <div class="px-18">
        <v-divider style="padding: 0 18px"></v-divider>
      </div>
      <div class="warpper-content-detail">
        <div class="d-flex justify-space-between">
          <span style="display:block; font-size: 20px; font-weight: 700;">ไฮไลท์</span>
          <span @click="$router.push('/promotions')" style="display:block; font-size: 14px; font-weight: 400; color: #AEDC91; align-self: flex-start; line-height: 2;">ดูทั้งหมด</span>
        </div>
        <!-- <v-row class="py-4">
          
        </v-row> -->
        <v-carousel height="224" class="mb-4" ref="myCarousel" hide-delimiters :touchless="true" style="border-radius: 10px">
          <!-- <v-carousel-item v-for="(item,i) in items_promotions" :key="i" :style="background-image: url(${url_pool}/banners/${item.BANNER_IMAGE})"  crossorigin="anonymous"  > -->
          <v-carousel-item v-for="(item,i) in items_promotions" :key="i"  >
            <img 
              :src="`${url_pool}/banners/${item.BANNER_IMAGE}`"
              alt=""
              class="w-100"
              crossorigin="anonymous" 
              @click="(item && item.BANNER_ACTION === 'Open web view') ? $router.push(`${item.BANNER_URL}`) : ''"
            >
          </v-carousel-item>
        </v-carousel>
        <!-- <v-carousel ref="myCarousel" hide-delimiters :touchless="true" style="height:160px !important;">
          <v-carousel-item v-for="(item,i) in mock" :key="i" :src="item.src"></v-carousel-item>
        </v-carousel> -->
        <div class="d-flex justify-space-between mb-3">
          <span style="display:block; font-size: 20px; font-weight: 700;">คูปองแนะนำ</span>
          <span @click="$router.push(`/privilege`)" style="display:block; font-size: 14px; font-weight: 400; color: #AEDC91; align-self: flex-start; line-height: 2; cursor: pointer;">ดูทั้งหมด</span>
        </div>
        <!-- <v-row class="mb-4" style="flex-wrap: nowrap !important; overflow-y: scroll">
          <v-col
            v-for="item in items_coupon"
            :key="item.id"
            cols="6"
            sm="6"
            md="6"
            lg="6"
          >
            <v-card
              outlined
              style="border-radius: 10px;"
            >
              <div class="warpper-image-coupon">
                <img
                  :src="`${url_pool}/images/${item.COUPON_IMAGE}`"
                  crossorigin="anonymous"
                  class="w-100"
                />
              </div>
              <v-card-text class="d-flex flex-column pa-3">
                <div>
                  <span class="text-coupon-name b-2">{{ item.COUPON_NAME_TH }}</span>
                </div>
                <div>
                  <span v-if="item && item.FLG_FULL" class="text-center mb-2" style="display:block; font-size: 12px; font-weight: 700 ">สิทธิ์เต็มแล้ว</span>
                  <span v-else class="text-center mb-2" style="display:block; font-size: 12px; font-weight: 700 ">{{ item && item.COUPON_USE_POINT === 0 ? 'ฟรี' : `${$helpers.currency_Format(item && item.COUPON_USE_POINT, false)} คะแนน` }}</span>
                  <div class="text-center">
                    <v-btn  style="background-color: #AEDC91; border-radius:20px !important; box-shadow: none" @click="$router.push(`/privilege/${item.COUPON_ID}`)">แลกคูปอง</v-btn>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row> -->
        <div id="section_coupon" class="slider mb-4" style="display: flex; overflow: hidden; position: relative;">
          <v-btn id="prev" class="btn-action btn-action-prev">
            <v-icon large>mdi-chevron-left</v-icon>
          </v-btn>
          <v-btn id="next" class="btn-action btn-action-next">
            <v-icon large>mdi-chevron-right</v-icon>
          </v-btn>
          <div class="slides" id="slides">
            <div
            v-for="item in items_coupon"
            :key="item.id"
            class="slide"
          >
            <v-card
              outlined
              style="border-radius: 10px;"
            >
              <div class="warpper-image-coupon">
                <img
                  :src="`${url_pool}/images/${item.COUPON_IMAGE}`"
                  crossorigin="anonymous"
                  class="w-100"
                />
              </div>
              <v-card-text class="d-flex flex-column pa-3">
                <div>
                  <span class="text-coupon-name b-2">{{ item.COUPON_NAME_TH }}</span>
                </div>
                <div>
                  <span v-if="item && item.FLG_FULL" class="text-center mb-2" style="display:block; font-size: 12px; font-weight: 700 ">สิทธิ์เต็มแล้ว</span>
                  <span v-else class="text-center mb-2" style="display:block; font-size: 12px; font-weight: 700 ">{{ item && item.COUPON_USE_POINT === 0 ? 'ฟรี' : `${$helpers.currency_Format(item && item.COUPON_USE_POINT, false)} คะแนน` }}</span>
                  <div class="text-center">
                    <v-btn  style="background-color: #AEDC91; border-radius:20px !important; box-shadow: none; color: #000000" @click="$router.push(`/privilege/${item.COUPON_ID}`)">แลกคูปอง</v-btn>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </div>
          </div>
        </div>
        <div class="mb-4">
          <div class="text-center mb-2" style="position: relative">
            <img :class="`${stamp_available >= 10 ? 'shake': ''}`" style="width:102px;" v-if="stamp_available !== 0" :src="require(`~/assets/images/stamp/${stamp_available >= 10 ? 10 : stamp_available}.svg`)" />
            <img style="width:102px;" v-else :src="require(`~/assets/images/stamp/0.svg`)" />
            <span style="position: absolute; top: 50%; left: 46%;">{{ `${stamp_available}/10` }}</span>
          </div>
          <div class="text-center">
            <span class="d-block mb-2">{{ `สะสมเครื่องดื่มราคาปกติครบ 10 แก้ว แลกรับฟรี 1 แก้ว` }}</span>
            <span class="d-block mb-2">{{ `เฉพาะการสั่งซื้อที่หน้าร้าน` }}</span>
            <v-btn :disabled="stamp_available < 10 ? true : false" style="background-color: #AEDC91; border-radius:20px !important; box-shadow: none" @click="redeem_coupon_stamp()">แลกคูปอง</v-btn>
          </div>
        </div>
        <!-- <div class="d-flex justify-space-between">
          <span style="display:block; font-size: 20px; font-weight: 700;">Promotion Jpoint</span>
          <span style="display:block; font-size: 14px; font-weight: 400; color: #AEDC91; align-self: flex-start; line-height: 2;">ดูทั้งหมด</span>
        </div>
        <v-row class="mb-4" style="flex-wrap: nowrap; !important; overflow-y: scroll">
          <v-col
            v-for="item in tab_data"
            :key="item.id"
            cols="5"
            md="3"
          >
            <v-card
              outlined
              style="border-radius: 10px; height: 260px"
            >
              <v-img
                height="104"
                :src="require(`~/assets/images/mock/${item.image}`)"
              />
              <v-card-text class="d-flex flex-column" style="height:154px">
                <div>
                  <span class="mb-3" style="display:block; font-size: 10px; font-weight: 700 ">{{ item.title }}</span>
                </div>
                <v-spacer></v-spacer>
                <div>
                  <span class="text-center" style="display:block; font-size: 12px; font-weight: 700 ">{{ item.condition }}</span>
                  <div class="text-center">
                    <v-btn  style="background-color: #AEDC91; border-radius:20px !important ">รายละเอียด</v-btn>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row> -->
        <div class="d-flex justify-space-between">
          <span style="display:block; font-size: 20px; font-weight: 700;">ข่าวสาร</span>
          <span @click="$router.push('/news')" style="display:block; font-size: 14px; font-weight: 400; color: #AEDC91; align-self: flex-start; line-height: 2;">ดูทั้งหมด</span>
        </div>
        <!-- <v-row class="py-4">
          
        </v-row> -->
        <v-carousel height="224" class="mb-4" ref="myCarousel" hide-delimiters :touchless="true" style="border-radius: 10px">
          <v-carousel-item style="" v-for="(item,i) in items_news" :key="i"    >
            <div v-if="item && item.BANNER_ACTION === 'Open web view'">
              <a :href="item.BANNER_URL" target="_blank">
                <img 
                  :src="`${url_pool}/banners/${item.BANNER_IMAGE}`"
                  alt=""
                  class="w-100"
                  crossorigin="anonymous"
                >
              </a>
            </div>
            <div v-else>
              <img 
                :src="`${url_pool}/banners/${item.BANNER_IMAGE}`"
                alt=""
                class="w-100"
                crossorigin="anonymous"
              >
            </div>
            
          </v-carousel-item>
        </v-carousel>
      </div>
    </div>

    <!-- popup กรอกรหัสคูปอง (bottom sheet เด้งขึ้นจากล่าง) -->
    <div v-if="redeem_dialog" class="redeem-overlay" @click.self="close_redeem">
      <div class="redeem-sheet">
        <div class="redeem-handle"></div>
        <div class="redeem-icon">
          <v-icon size="30" color="#5CA376">mdi-ticket-confirmation-outline</v-icon>
        </div>
        <span class="redeem-title">กรอกรหัสคูปอง</span>
        <span class="redeem-sub">ใส่รหัสที่ได้รับ เพื่อรับคูปองหรือสิทธิพิเศษ</span>
        <input
          class="redeem-input"
          v-model="redeem_code"
          placeholder="กรอกรหัสที่นี่"
          autocomplete="off"
          @input="redeem_error = ''"
          @keyup.enter="submit_redeem"
        >
        <span v-if="redeem_error" class="redeem-err">{{ redeem_error }}</span>
        <v-btn block depressed class="redeem-btn-primary" @click="submit_redeem">ใช้รหัส</v-btn>
        <div class="redeem-or"><span>หรือ</span></div>
        <v-btn block depressed outlined class="redeem-btn-secondary" @click="go_scan">
          <v-icon size="20" class="me-2">mdi-qrcode-scan</v-icon> สแกน QR
        </v-btn>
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
      loading: false,
      tab: null,
      tab_items: ['สิทธิพิเศษทั่วไป', 'แลกคะแนน', 'สิทธิพิเศษเฉพาะคุณ'],
      items_promotions: [],
      items_news: [],
      items_coupon: [],
      items_stamp: [],
      items_stamp: [],
      url_pool : '',
      point_amount : 0,
      stamp_available : 0,

      section_coupon: null,
      in_section_coupon: null,
      section_coupon_width: null,
      slides: null,
      slide_width : null,
      next: null,
      prev: null,
      coupon_idex: 1,
      can_slide: true,
      redeem_dialog: false,
      redeem_code: '',
      redeem_error: ''
    };
  },
  computed: {
    ...mapState(["user"])
  },
  methods: {
    ...mapActions("alert", ["set_show_dialog","set_close_dialog"]),
    ...mapActions("alert_jpoint", [
      "set_show_success_dialog_jpoint",
      "set_close_success_dialog_jpoint",
      "set_show_error_dialog_jpoint",
      "set_close_error_dialog_jpoint",
    ]),
    ...mapActions("user", ["set_profile", "set_profile_jpoint", "set_point_amount","set_connect_jpoint", "set_type", "set_landing", "set_result_connect_jpoint"]),
    open_redeem() {
      this.redeem_code = ''
      this.redeem_error = ''
      this.redeem_dialog = true
    },
    close_redeem() {
      this.redeem_dialog = false
    },
    go_scan() {
      this.redeem_dialog = false
      this.$router.push('/redeem/scan')
    },
    async submit_redeem() {
      if (this.redeem_code === '') {
        this.redeem_error = 'กรุณากรอกคูปองโค๊ด'
        return
      }
      try {
        const res = await this.$axios.post('/coupon/search_coupon', { coupon_code: this.redeem_code })
        let data = res.data.data
        if (res.data.status_code === 404) {
          this.redeem_error = 'ไม่พบข้อมูลรหัสคูปอง หรือ รหัสนี้ถูกใช้ไปแล้ว'
          return
        }
        if (res.data.status_code === 40009) {
          this.redeem_error = 'พ้อยท์ของท่านไม่เพียงพอ'
          return
        }
        if (res.data.status_code === 40010) {
          this.redeem_error = 'คูปองหมดอายุ'
          return
        }
        if (data.type === 'item') {
          return this.$router.push('/coupon')
        }
        if (data.type === 'card') {
          return this.$router.push(`/profile/card/${data.member_card.CARD_ID}`)
        }
        this.$router.push(`/privilege/${data.coupon.COUPON_ID}`)
      } catch (error) {
        console.log(error)
        this.redeem_error = 'ไม่พบข้อมูลรหัสคูปอง'
      }
    },
    async initial() {
      try {
        this.loading = true
        await this.get_banner_promotion()
        await this.get_banner_news()
        await this.get_coupon()
        await this.get_stamp_available()
        await this.get_profile()
        await this.get_consent()
        this.loading = false
      } catch (error) {
        this.loading = false
        console.log('home initial ',error);
      }
    },
    async get_banner_promotion() {
      let res = await this.$axios.get(`/banner/section/1`, {
        params : {
          order : 'DESC'
        }
      });
      this.items_promotions = res.data.data
    },
    async get_banner_news() {
      let res = await this.$axios.get(`/banner/section/2`, {
        params : {
          order : 'DESC'
        }
      });
      this.items_news = res.data.data
    },
    async get_coupon() {
      let res = await this.$axios.get(`/coupon/list`, {
        params : {
          limit : 5
        }
      });
      this.items_coupon = res.data.data
    },
    async get_profile() {
      let res = await this.$axios.get(`/profile/`)
      this.set_profile(res.data.data)

      if (this.user && this.user.profile && this.user.profile.CONNECT_JPOINT) {
        let profile_jpoint = await this.get_profile_jpoint()
        if (!profile_jpoint){
          this.set_connect_jpoint(false)
        } else {
          this.set_connect_jpoint(true)
        }
      }
    },
    async get_profile_jpoint() {
      let res = await this.$axios.get(`/profile/profile_jpoint`)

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
    async get_stamp_available() {
      let res = await this.$axios.get(`/stamp/get_stamp_by_user`);
      this.items_stamp = res.data.data
      let temp_stamp = 0
      res.data.data.map(o => {
        temp_stamp = temp_stamp + o.TOTAL_QTY
      })
      this.stamp_available = temp_stamp
    },
    async redeem_coupon_stamp () {
      try {
        this.loading = true
        this.stamp_available = this.stamp_available - 10
        let res = await this.$axios.post(`/coupon/redeem`,{
          type: 'Stamp',
        });
        this.loading = false
      } catch (error) {
        this.loading = false
        console.log('error redeem_coupon_stamp', error);
      }
    },
    async get_consent() {
      let res_jpoint
      let res
      let merged_consents = []
      try {
        res = await this.$axios.post(`${process.env.API_URL}/consent/get_consent_v2`,{
          subject: this.user.profile.MOBILE_NO,
          consent: "CASA_CRM_BUNDLE"
        })
        if (res.data.data && res.data.data.length > 0) {
          merged_consents = [...merged_consents, ...res.data.data.map(item => ({ ...item, bundle_name: "CASA_CRM_BUNDLE" }))]
        }

        if (this.user && this.user.profile && this.user.profile.CONNECT_JPOINT) {
          res_jpoint = await this.$axios.post(`${process.env.API_URL}/consent/get_consent_v2`,{
            subject: this.user.profile.MOBILE_NO,
            consent: "JPOINT_BUNDLE"
          })
          if (res_jpoint.data.data && res_jpoint.data.data.length > 0) {
            merged_consents = [...merged_consents, ...res_jpoint.data.data.map(item => ({ ...item, bundle_name: "JPOINT_BUNDLE" }))]
          }
        }

        if (merged_consents.length > 0) {
          this.$store.dispatch('consent/setConsentList', merged_consents)
          this.$router.push('/consent/bundle')
        }
        
      } catch (error) {
        console.log('error get_consent', error);
      }
    },
    on_change (val) {
      if (this.can_slide) {
        if (val ==='next') {
          this.prev.style.display = 'block'
          if (this.slides.style.left >= '-728px') {
            
            this.next.style.display = 'none'
          }
          this.slides.style.left = `${this.slides.offsetLeft - 170}px`
        } else {
          if (this.slides.style.left >= '0px') {
            
            this.prev.style.display = 'none'
          }
          if (this.slides.style.left >= '-546px') {
            
            this.next.style.display = 'block'
          }
          this.slides.style.left = `${this.slides.offsetLeft + 194}px`
        }
      }
    },
  },
  updated() {

    if (document.getElementById('section_coupon')) {
      this.section_coupon = document.getElementById('section_coupon');
      this.slides  = document.getElementById('slides');
      
      this.in_section_coupon = document.querySelectorAll(".slide")
      console.log('in_section_coupon',this.in_section_coupon);
      
      if (this.in_section_coupon.length > 0){
        this.slide_width = this.in_section_coupon[0].offsetWidth * 5
      
        this.prev = document.getElementById('prev')
        this.prev.style.display = 'none'
        this.next = document.getElementById('next')

        this.next.addEventListener("click", () => this.on_change('next'))
        this.prev.addEventListener("click", () => this.on_change('prev'))
      }
    }

  },
  async mounted() {
    console.log(this.user.type);
    
    if (this.user.type === 'register') {
      this.set_show_dialog({ message : 'สมัครสมาชิกสำเร็จ' })
      this.set_type('')
    } else {
      this.set_type('')
    }

    if (!this.user.landing) {
      this.set_landing(true)
      if (this.user.connect_jpoint) {
        if (this.user.result_connect_jpoint) {
          this.set_show_success_dialog_jpoint()
        } else {
          this.set_show_error_dialog_jpoint()
        }
      }
    }
    console.log('this.user.try_connect',this.user.try_connect);
    
    if (this.user.try_connect) {
    console.log('this.user.result_connect_jpoint',this.user.result_connect_jpoint);
      if (this.user.result_connect_jpoint) {
        this.set_show_success_dialog_jpoint()
      } else {
        this.set_show_error_dialog_jpoint()
      }
    }
    await this.initial()
    this.url_pool=process.env.API_URL_POOL    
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
  top: 12px;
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

.icon-qr-reader {
  position: absolute;
  top: -60px;
  width: 36px;
  height: 36px;
  right: 20px;
  z-index: 100;
  border-radius: 50px;
  background-color: #CCE9B9;
  display: flex;
  align-content: center;
  justify-content: center;
}

.icon-location {
  position: absolute;
  bottom: 100px;
  width: 60px;
  height: 60px;
  right: 10px;
  z-index: 100;
  border-radius: 50px;
  background-color: #AEDC91;
  display: flex;
  align-content: center;
  justify-content: center;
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
  height: 127px;
}
.shake {
  animation: shake 0.5s;
  animation-iteration-count: infinite;
}

.slider {
  height: 244px;
}
.slides {
  width: 1000px;
  display: flex;
  position: absolute;
  transition: all 0.4s ease-in-out;
  margin: -12px;
}
.slide {
  width: 182px;
  padding: 12px;
}
.btn-action {
  position: absolute;
  top: 45%;
  z-index: 10;
  border-radius: 50%;
  background-color: rgba(0,0,0, 0.3) !important;
  padding: 0px !important;
  color: #fff !important;
  width: 40px !important;
  height: 40px !important;
  min-width: 40px !important;
}
.btn-action-prev {
  left: 0px;
}

.btn-action-next {
  right: 0px;
}

@keyframes shake {
  0% { transform: translate(1px, 1px) rotate(0deg); }
  10% { transform: translate(-1px, -2px) rotate(-1deg); }
  20% { transform: translate(-3px, 0px) rotate(1deg); }
  30% { transform: translate(3px, 2px) rotate(0deg); }
  40% { transform: translate(1px, -1px) rotate(1deg); }
  50% { transform: translate(-1px, 2px) rotate(-1deg); }
  60% { transform: translate(-3px, 1px) rotate(0deg); }
  70% { transform: translate(3px, 1px) rotate(-1deg); }
  80% { transform: translate(-1px, -1px) rotate(1deg); }
  90% { transform: translate(1px, 2px) rotate(0deg); }
  100% { transform: translate(1px, -2px) rotate(-1deg); }
}

/* popup กรอกรหัสคูปอง (bottom sheet) */
.redeem-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.35);
  z-index: 300;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  animation: redeem-fade 0.2s ease;
}
.redeem-sheet {
  width: 100%;
  max-width: 700px;
  background: #ffffff;
  border-radius: 28px 28px 0 0;
  padding: 10px 22px 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: redeem-up 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.redeem-handle {
  width: 40px;
  height: 4px;
  border-radius: 4px;
  background: #e2e8e0;
  margin: 2px 0 14px;
}
.redeem-icon {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  background: #EAF4EA;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}
.redeem-title {
  font-family: 'LINE Seed Sans TH App', sans-serif !important;
  font-size: 19px;
  font-weight: 700;
  color: #222222;
}
.redeem-sub {
  font-family: 'LINE Seed Sans TH App', sans-serif !important;
  font-size: 13px;
  color: #8a958a;
  margin-top: 5px;
  margin-bottom: 18px;
  text-align: center;
}
.redeem-input {
  width: 100%;
  height: 52px;
  border: 1.5px solid #E3E8E1;
  background: #FAFBFA;
  border-radius: 12px;
  padding: 0 16px;
  font-size: 16px;
  text-align: center;
  letter-spacing: 1px;
  font-family: 'LINE Seed Sans TH App', sans-serif !important;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.redeem-input:focus {
  outline: none;
  border-color: #90C897;
  background: #ffffff;
}
.redeem-input::placeholder {
  color: #aab3a5;
  letter-spacing: normal;
}
.redeem-err {
  color: #d64545;
  font-size: 12px;
  align-self: flex-start;
  margin-top: 8px;
}
.redeem-btn-primary {
  width: 100% !important;
  height: 50px !important;
  border-radius: 14px !important;
  background-color: #000000 !important;
  color: #ffffff !important;
  font-weight: 700 !important;
  letter-spacing: 0 !important;
  margin-top: 16px;
}
.redeem-or {
  display: flex;
  align-items: center;
  width: 100%;
  color: #aab3a5;
  font-size: 12px;
  margin: 14px 0 10px;
}
.redeem-or::before,
.redeem-or::after {
  content: "";
  flex: 1;
  height: 1px;
  background: #ebefe9;
}
.redeem-or span { padding: 0 12px; }
.redeem-btn-secondary {
  width: 100% !important;
  height: 48px !important;
  border-radius: 14px !important;
  border: 1.5px solid #d9d9d9 !important;
  color: #262626 !important;
  background: #ffffff !important;
  font-weight: 700 !important;
  letter-spacing: 0 !important;
}
@keyframes redeem-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes redeem-up {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
</style>