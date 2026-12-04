<template>
  <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 100vh">
    <Loading />
  </div>
  <div v-else>
    <div class="pa-5">
      <div class="w-100 d-inline-flex justify-center">
        <div class="d-flex align-end" style="position: absolute; left: 10px">
          <v-btn icon white @click="$router.push('/home')"><v-icon large>mdi-chevron-left</v-icon></v-btn>
        </div>
        <div class="d-flex mt-2" style="position:relative">
          <span style="font-weight:bold; font-size: 16px; ">ข้อมูลส่วนตัว</span>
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
        <span class="text-left text-header-description">{{ user?.profile?.FIRST_NAME }} {{ user?.profile?.LAST_NAME }}</span>
          <div v-if="check_card > 0" @click="$router.push('profile/card')" style="cursor:pointer">
            <img  src="~/assets/images/profile/privilege.svg" alt="">
          </div>
          <div class="d-flex">
            <span class="text-left text-content-header-description">หมายเลขสมาชิก <span id="profile_ref_code">{{ user?.profile?.PROFILE_REF_CODE}}</span></span>
            <img 
              :src="require('~/assets/images/profile/copy.png')"
              alt=""
              style="width:19px; height:19px"
              @click="copy()"
            >
          </div>
        </div>
      </div>
      <div class="px-18">
        <v-divider style="padding: 0 18px"></v-divider>
      </div>
      <div class="warpper-content-detail">
        <!-- <div class="warpper-content-wallet mb-5">
          <div class="content-wallet">
            <span class="text-left text-wallet mr-3">0x58rgolsh7954TD789asdxv7</span>
            <img 
              :src="require('~/assets/images/profile/copy-navy-blue.png')"
              alt=""
              style="width:24px; height:24px"
            >
          </div>
        </div> -->
        <div class="content-profile">
          <div>ชื่อ-สกุล</div>
          <div>{{ user?.profile?.FIRST_NAME }} {{ user?.profile?.LAST_NAME }}</div>
        </div>
        <div class="content-profile">
          <div>เบอร์โทรศัพท์</div>
          <div>{{ user?.profile?.MOBILE_NO ? `${user?.profile?.MOBILE_NO.substring(0, 3)} *** ${user?.profile?.MOBILE_NO.substring(3 + '***'.length)}` : '' }}</div>
        </div>
        <!-- <div class="content-profile">
          <div>เลขบัตรประชาชน</div>
          <div>{{ user?.otp_data?.ID_CARD ? `${user?.otp_data?.ID_CARD.substring(0, 4)} **** ${user?.otp_data?.ID_CARD.substring(4 + '****'.length)}` : '-' }}</div>
        </div> -->
        <div class="content-profile">
          <div>Email</div>
          <div>{{ user?.profile?.EMAIL }}</div>
        </div>
        <div class="content-profile">
          <div>เพศ</div>
          <div>{{ user?.profile?.GENDER ==='Male' ? 'ชาย' : 'หญิง' }}</div>
        </div>
        <div class="content-profile">
          <div>วันเกิด</div>
          <div>{{ $helpers.thai_date(user?.profile?.BIRTHDATE) }}</div>
        </div>
        <!-- <div class="mb-3">
          <v-divider style="padding: 0 18px"></v-divider>
        </div>
        <div class="mb-3" @click="$router.push('/profile/language')">
          <span>เปลี่ยนภาษา / Change Language</span>
        </div> -->
        <div class="mb-3">
          <v-divider style="padding: 0 18px"></v-divider>
        </div>
        <div class="mb-3" @click="$router.push('/profile/contact')">
          <span>ติดต่อเรา</span>
        </div>
        <div class="mb-3">
          <v-divider style="padding: 0 18px"></v-divider>
        </div>
        <!-- <div class="mb-3" @click="$router.push('/profile/term-condition')">
          <span>ข้อตกลงและเงื่อนไข</span>
        </div>
        <div class="mb-3">
          <v-divider style="padding: 0 18px"></v-divider>
        </div>
        <div class="mb-3" @click="$router.push('/profile/policy')">
          <span>นโยบายความเป็นส่วนตัว</span>
        </div>
        <div class="mb-3">
          <v-divider style="padding: 0 18px"></v-divider>
        </div> -->
        <!-- <div class="mb-3" @click="$router.push('/profile/verify_phone')">
          <span>จัดการความยินยอม</span>
        </div>
        <div class="mb-3">
          <v-divider style="padding: 0 18px"></v-divider>
        </div> -->
        <!-- <div class="mb-3" @click="$router.push('/profile/cookie')">
          <span>จัดการคุกกี้</span>
        </div> -->
        <!-- <div class="mb-3">
          <v-divider style="padding: 0 18px"></v-divider>
        </div> -->
        <div class="text-center mb-3">
          <v-btn class="text-center btn-logout" :loading="logging_out" @click="logout">ออกจากระบบ</v-btn>
        </div>
        <v-spacer></v-spacer>
        <div style="display: flex; flex-direction: column; align-items: center">
          <span style="font-size:12px; font-weight: 400; ">Powered by</span>
          <img 
            :src="require('~/assets/images/jventures.png')"
            alt=""
            style="width:65px; height:12px"
          >
        </div>
      </div>
    </div>
  </div>
  </div>
  
</template>

<script>
import { mapState, mapActions } from "vuex";
export default {
  layout: "profile",
  data() {
    return {
      check_card : 0,
      loading : false,
      logging_out : false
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
      this.check_card = res.data.data.length
    },
    async copy() {
      console.log('copy');
      let profile_ref_code = document.getElementById('profile_ref_code').innerHTML;
      console.log(profile_ref_code);
      await navigator.clipboard.writeText(profile_ref_code);
      alert('คัดลอก')
    },
    async logout() {
      this.logging_out = true
      // Real logout. The `logged_out` flag makes index.vue skip auto-login on
      // next open (otherwise the LINE identity would log the user straight back
      // in). The flag is cleared again when they explicitly log in (OTP flow).
      try {
        localStorage.setItem('logged_out', '1')
        localStorage.removeItem('ref_code')
        localStorage.removeItem('otp_ref_with_line_user_id')
      } catch (e) {}
      try { await this.$auth.logout() } catch (e) {}
      this.$router.push('/verify_phone')
    }
  },
  mounted() {
    this.loading = true
    this.initial()
    this.loading = false
  }
}
</script>

<style scoped>
.warpper {
  position: relative;
  background-color: #ffffff;
  min-height: calc(100% - 150px);
  border-radius: 32px 32px 0px 0px;
  /* padding: 0px 18px; */
  display: flex;
  justify-content: center;
  min-height: -webkit-fill-available;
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
  padding-top: 20px;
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
  display: flex !important;
  flex-direction: column !important;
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
</style>