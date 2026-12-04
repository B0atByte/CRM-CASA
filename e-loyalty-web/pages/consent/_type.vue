<template>
  <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 100vh">
    <Loading />
  </div>
  <div v-else class="warpper">
    <div class="warpper-content">
      <!-- <div class="d-flex align-end" style="position: absolute; left: 10px">
        <v-btn icon white @click="$router.push(`/${from_page}`)"><v-icon large>mdi-chevron-left</v-icon></v-btn>
      </div> -->
      <div class="warpper-logo" :style="{ 'top': '-100px', 'left': '40%'}">
        <img 
          :src="require('~/assets/images/slider.png')"
          alt=""
        >
      </div>
      <div class="consent-body-container">
        <div v-for="(item, index) in consent_content" :key="index" >
          <div class="termcond" v-html="item.consent_content.consent_content_version_th"></div>
        </div>
        
        <!-- ปุ่มจะอยู่ต่อท้ายเนื้อหาตรงนี้ -->
        <div class="text-center pb-10 mt-10" v-if="['consent/bundle', 'register', 'verify_id_card', 'jpoint'].includes($route.query.from)">
          <div class="d-flex justify-center gap-2">
            <v-btn depressed class="btn-status-active-small" @click="update_and_back('accept')">ยินยอม</v-btn>
            <v-btn depressed class="btn-status-decline-small" @click="update_and_back('decline')">ไม่ยินยอม</v-btn>
          </div>
        </div>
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
  data() {
    return {
      consent: 'jpoint',
      consent_content: [],
      loading: false,
      from_page: ''
    }
  },
  computed: {
    ...mapState(["user"])
  },
  methods: {
    async initial_data() {
      // ตรวจสอบข้อมูลใน store ก่อน
      const cached_list = this.$store.state.consent.consent_list
      if (cached_list && cached_list.length > 0) {
        const item = cached_list.find(i => i.consent_key === this.$route.params.type)
        if (item) {
          console.log('Using cached consent detail from store')
          this.consent_content = [item]
          return
        }
      }

      try {
        this.loading = true
        let res = await this.$axios.post(`${process.env.API_URL}/consent/get_consent_v2`,{
          subject: this.user.phone_number || this.user.profile.MOBILE_NO,
          consent: this.$route.params.type
        })
        this.loading = false
        this.consent_content = res.data.data
      } catch (error) {
        this.loading = false
        console.log('consent error ',error);
      }
    },
    update_and_back(status) {
      // อัปเดตสถานะใน Store สำหรับทุก consent ที่แสดงอยู่ในหน้านี้
      this.consent_content.forEach(item => {
        this.$store.dispatch('consent/updateSelection', {
          key: item.consent_key,
          status: status
        })
      })
      // กลับไปหน้าเดิม
      this.$router.push(`/${this.from_page}`)
    }
  },
  mounted() {
    let from = this.$route.query.from
    if (from) {
      this.from_page = `${from}`
    }
    this.initial_data();
  },
}
</script>

<style scoped>
.warpper {
  position: relative;
  margin-top: 136px;
  min-height: calc(100vh - 136px);
  background-color: #ffffff;
  border-radius: 32px 32px 0px 0px;
  padding: 0px 18px;
  display: flex;
  justify-content: center;
}
.warpper-logo {
  width: 84px;
  height: 84px;
  border-radius: 50%;
  position: absolute;
  top: -60px;
}
.warpper-content {
  padding-top: 15px;
  width: 100%;
}
img {
  width: 100%;
}
.termcond {
  text-align: left !important;
}
.termcond >>> p {
  font-family: "Sarabun", sans-serif;
  text-align: justify;
  letter-spacing: 0px;
  word-spacing: -0.05em;
  word-break: break-word;
}
.consent-body-container {
  padding-top: 20px;
  /* ให้เนื้อหาขยายตามความจริง ไม่ล็อคความสูง */
  height: auto;
}
.gap-2 {
  gap: 12px;
}
.btn-status-active-small {
  background-color: #AEDC91 !important;
  color: #FFF !important;
  border-radius: 20px;
  text-transform: none;
  min-width: 120px !important;
  height: 44px !important;
  font-weight: 700;
}
.btn-status-decline-small {
  background-color: #FF8A80 !important;
  color: #FFF !important;
  border-radius: 20px;
  text-transform: none;
  min-width: 120px !important;
  height: 44px !important;
  font-weight: 700;
}
</style>