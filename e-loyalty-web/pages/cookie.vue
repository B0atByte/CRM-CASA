<template>
  <div class="warpper">
    <div class="warpper-content">
      <div class="warpper-logo">
        <img 
          :src="require('~/assets/images/slider.png')"
          alt=""
        >
      </div>
      <div>
        <span class="text-center mb-1 text-header">เว็บไซต์นี้ใช้</span>
        <span class="text-center mb-1 text-header primary-color">คุกกี้</span>
        <span class="text-center mb-5 text-description">เพื่อเพิ่มประสิทธิภาพและประสบการณ์ที่ดีในการใช้งาน ท่านสามารถศึกษารายละเอียดการใช้คุกกี้ได้ที่ นโบายการใช้คุกกี้และสามารถเลือกตั้งค่ายินยอมการใช้คุกกี้ไดที่ ตั้งค่าคุกกี้</span>
      </div>
      <div>
        
      </div>
      <div class="text-center">
        <v-btn class="text-center btn-next" @click="next()">ถัดไป</v-btn>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      consent: 'jpoint',
      consent_content: []
    }
  },
  methods: {
    next() {
      this.$router.push('/verify_phone')
    },
    async initial_data() {
      let res = await this.$axios.post(`${process.env.API_URL}/consent/get_consent`,{
        uuid: "0910714506",
        consent: "CASA"
      })
      this.consent_content = res.data.data
      console.log(res.data.data);
    }
  },
  mounted() {
    // this.initial_data();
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
  right: 20px;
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
</style>