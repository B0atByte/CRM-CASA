<template>
  <div  class="content">
    <div @click="$router.push(`/home`)" class="icon-back">
      <v-icon style="color:#fff;">mdi-keyboard-backspace</v-icon>
    </div>
    <div class="d-flex flex-column justify-center w-100" style="height:125px;">
      <div style="align-self: center">
        <img src="~/assets/images/logo-location.svg" class="w-100" alt="">
      </div>
    </div>
    <div class="w-100 px-5">
      <iframe src="https://www.google.com/maps/d/embed?mid=16doqZO9JY0OUn_52vHENz9j3a3cOj8w&ehbc=2E312F" width="100%" height="500"></iframe>
    </div>
    
  </div>
</template>

<script>
const blank_form = {
  coupon_code : ""
}
export default {
  layout: "location",
  data() {
    return {
      form: this.$helpers.clone(blank_form),
      result: "",
      error: "",
      camera: "rear",
      error_message: "",
      item: null
      // rules: {
      //   coupon_code: [(val) => !!val || "กรุณากรอกคูปองโค๊ด"],
      // },
    }
  },

  methods: {
    async submit () {
      if (this.form.coupon_code ==='') {
        return this.error_message = 'กรุณากรอกคูปองโค๊ด'
      }
      try {
        const res = await this.$axios.post("/coupon/search_coupon", this.form);
        console.log("res : ", res);
        let data = res.data.data
        this.$router.push(`/privilege/${data.COUPON_ID}`)
      } catch (error) {
        console.log(error);
        this.error_message ='ไม่พบข้อมูลรหัสคูปอง'
      }
    }
  }
}
</script>

<style scoped>
.content {
  height: 100vh;
  position: relative;
  /* background-color: #AEDC91; */
}
.icon-back {
  position: absolute;
  top: 10px;
  width: 36px;
  height: 36px;
  left: 10px;
  z-index: 100;
  border-radius: 50px;
  background-color: #262626;
  display: flex;
  align-content: center;
  justify-content: center;
}
.warpper-content{
  padding: 18px;
  height: 100%;
}
.warpper-image {
  height: 250px;
  width: 100%;
  overflow: hidden;
}
.text-title {
  font-size: 24px;
  display: block;
  font-weight: 700;
}
.text-condition {
  font-size: 14px;
  font-weight: 400;
  display: block;
}
.text-input {
  height: 54px;
  width: 100%;
  border: 1px solid #DCE2EF;
  background-color: #ffffff;
  border-radius: 10px;
  padding: 0 15px;
}
.btn {
  width: 80% !important;
  height: 69px !important;
  border-radius: 50px;
}
.btn-submit {
  background-color: #000000 !important;
  color: #ffffff !important
}
.btn-qr-scan {
  background-color: #CCE9B980;
}

</style>