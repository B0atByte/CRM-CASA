<template>
  <div  class="content">
    <div @click="$router.push(`/home`)" class="icon-back">
      <v-icon style="color:#fff;">mdi-keyboard-backspace</v-icon>
    </div>
    <v-form ref="form" @submit.prevent="submit" class="h-100">
      <div class="warpper-content d-flex flex-column justify-between">
        <div>
          <div class="text-center mb-3" style="margin-top: 50px">
            <span class="text-title">กรอกรหัสคูปองเพื่อรับคูปอง</span>
          </div>
          <div class="mb-8">
            <span class="mb-2">กรอกรหัสคูปองสำหรับรับคูปอง</span>
            <input class="text-input mb-3" v-model="form.coupon_code" placeholder="กรอกรหัสคูปอง">
            <span class="error-message">{{ error_message }}</span>
          </div>
          <!-- <div>
            <span>เงื่อนไข</span>
            <ol type="1">
              <li>ฉันตกลงที่จะรับข่าวสารจากและโปรโมชั่นต่างๆ จาก JPoint และ บริษัทต่างๆ ที่อยู่ในเครือของ Jaymart group</li>
              <li>ฉันตกลงที่จะรับข่าวสารจากและโปรโมชั่นต่างๆ จาก JPoint และ บริษัทต่างๆ ที่อยู่ในเครือของ Jaymart group</li>
            </ol>
          </div> -->
        </div>
        <v-spacer></v-spacer>
        <div class="text-center mb-2">
          <v-btn class="btn btn-submit" @click="$router.push('/redeem/scan')">scan qr <v-icon class="ms-2">mdi-qrcode-scan</v-icon>
          </v-btn>
          <!-- <v-btn class="btb btb-">สแกน QR</v-btn> -->
        </div>
        <div class="text-center">
          <v-btn class="btn btn-submit" type="submit">ตกลง</v-btn>
          <!-- <v-btn class="btb btb-">สแกน QR</v-btn> -->
        </div>
      </div>
    </v-form>
  </div>
</template>

<script>
const blank_form = {
  coupon_code : ""
}
export default {
  layout: "redeem",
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
        if (res.data.status_code === 404 ) {
          return this.error_message ='ไม่พบข้อมูลรหัสคูปอง หรือ รหัสนี้ถูกใช้ไปแล้ว'
        }
        if (res.data.status_code === 40009 ) {
          return this.error_message ='พ้อยท์ของท่านไม่เพียงพอ'
        }
        if (res.data.status_code === 40010 ) {
          return this.error_message ='คูปองหมดอายุ'
        }
        if (data.type === 'item') {
          return this.$router.push(`/coupon`)
        }
        if (data.type === 'card') {
          return this.$router.push(`/profile/card/${data.member_card.CARD_ID}`)
        }
        this.$router.push(`/privilege/${data.coupon.COUPON_ID}`)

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
  background-color: #AEDC91;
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