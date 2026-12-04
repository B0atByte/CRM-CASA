<template>
  <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 100vh">
    <Loading />
  </div>
  <div v-else class="warpper">
    <div class="warpper-content">
      <!-- <div class="warpper-logo" :style="{ 'top': consent ==='jpoint' ? '-60px' : '-100px', 'left': consent ==='jpoint' ? '20px' : '40%'}">
        <img 
          :src="require('~/assets/images/slider.png')"
          alt=""
        >
      </div> -->
      <div class="d-flex align-end" style="position: absolute; left: 10px">
        <v-btn icon white @click="$router.push(`/${from_page}`)"><v-icon large>mdi-chevron-left</v-icon></v-btn>
      </div>
      <div class="warpper-logo" :style="{ 'top': '-100px', 'left': '40%'}">
        <img 
          :src="require('~/assets/images/slider.png')"
          alt=""
        >
      </div>
      <div>
        <!-- <span class="text-center mb-1 text-header">ข้อตกลงและเงื่อนไขการใช้บริการ</span>
        <span v-if="consent ==='jpoint'" class="text-center mb-1 text-header primary-color">Jaymart & Jpoint</span>
        <span v-else class="text-center mb-1 text-header primary-color">Casa lapin</span> -->
        <div style="max-height: calc(100vh - 250px) !important; overflow: scroll" class="mb-5 mt-5">
          <div v-for="(item, index) in consent_content" :key="index" >
            <div class="termcond" v-html="item.Content"></div>
          </div>
        </div>
      </div>
      <div>

      </div>
      <!-- <div class="text-center">
        <v-btn v-if="consent ==='jpoint'" class="text-center btn-next" @click="next()">ยืนยัน</v-btn>
        <v-btn v-else class="text-center btn-next" @click="next_cookie()">ยืนยัน</v-btn>
      </div> -->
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
  layout: "consent",
  data() {
    return {
      consent: 'jpoint',
      consent_content: [],
      loading: false,
      from_page: '',
      phone_number: ''
    }
  },
  computed: {
    ...mapState(["user"])
  },
  methods: {
    next() {
      console.log('next');
      this.consent = 'casa'
    },
    next_cookie() {
      console.log('next_cookie');
      this.$router.push('/cookie')
    },
    async initial_data() {
      try {
        this.loading = true
        let res = await this.$axios.post(`${process.env.API_URL}/consent/get_consent`,{
          subject: this.user?.profile?.MOBILE_NO,
          consent: 'JPOINT'
        })
        this.loading = false
        console.log(res);
        this.consent_content = res.data.data
        console.log(res.data.data);
      } catch (error) {
        this.loading = false
        console.log('consent error ',error);
      }
    }
  },
  mounted() {
    console.log('consent', this.user);
    console.log('params', this.$route.params.type)
    let from = this.$route.query.from
    console.log(from);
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
  font-size: 14px;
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
.btn-next {
  background-color: #000000 !important;
  min-width: 262px !important;
  height: 50px !important;
  border-radius: 55px;
  color: #ffffff !important;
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
</style>