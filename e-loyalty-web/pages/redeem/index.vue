<template>
  <div class="content">
    <div @click="$router.push(`/home`)" class="icon-back">
      <v-icon style="color:#fff;">mdi-keyboard-backspace</v-icon>
    </div>
    <v-form ref="form" @submit.prevent="submit" class="redeem-form">
      <div class="redeem-card">
        <div class="redeem-icon">
          <v-icon size="36" color="#5CA376">mdi-ticket-confirmation-outline</v-icon>
        </div>
        <span class="redeem-title">กรอกรหัสคูปอง</span>
        <span class="redeem-sub">ใส่รหัสที่ได้รับ เพื่อรับคูปองหรือสิทธิพิเศษ</span>

        <input
          class="code-input"
          v-model="form.coupon_code"
          placeholder="กรอกรหัสที่นี่"
          autocomplete="off"
          @input="error_message = ''"
        >
        <span v-if="error_message" class="error-message">{{ error_message }}</span>

        <v-btn block depressed class="btn-primary" type="submit">ใช้รหัส</v-btn>

        <div class="redeem-or"><span>หรือ</span></div>

        <v-btn block depressed outlined class="btn-secondary" @click="$router.push('/redeem/scan')">
          <v-icon size="20" class="me-2">mdi-qrcode-scan</v-icon> สแกน QR
        </v-btn>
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
  min-height: 100vh;
  position: relative;
  background-color: #AEDC91;
  display: flex;
}
.icon-back {
  position: absolute;
  top: 12px;
  left: 12px;
  width: 38px;
  height: 38px;
  z-index: 100;
  border-radius: 50px;
  background-color: #262626;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.redeem-form {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px 20px 32px;
}
.redeem-card {
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  border-radius: 20px;
  padding: 32px 22px 26px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.10);
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: 'LINE Seed Sans TH App', sans-serif !important;
}
.redeem-icon {
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: #EAF4EA;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}
.redeem-title {
  font-size: 20px;
  font-weight: 700;
  color: #222222;
}
.redeem-sub {
  font-size: 13px;
  color: #8a958a;
  margin-top: 6px;
  margin-bottom: 22px;
  text-align: center;
}
.code-input {
  width: 100%;
  height: 54px;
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
.code-input:focus {
  outline: none;
  border-color: #90C897;
  background: #ffffff;
}
.code-input::placeholder {
  color: #aab3a5;
  letter-spacing: normal;
}
.error-message {
  color: #d64545;
  font-size: 12px;
  align-self: flex-start;
  margin-top: 8px;
}
.btn-primary {
  width: 100% !important;
  height: 52px !important;
  border-radius: 14px !important;
  background-color: #000000 !important;
  color: #ffffff !important;
  font-weight: 700 !important;
  letter-spacing: 0 !important;
  margin-top: 18px;
}
.redeem-or {
  display: flex;
  align-items: center;
  width: 100%;
  color: #aab3a5;
  font-size: 12px;
  margin: 16px 0 12px;
}
.redeem-or::before,
.redeem-or::after {
  content: "";
  flex: 1;
  height: 1px;
  background: #ebefe9;
}
.redeem-or span {
  padding: 0 12px;
}
.btn-secondary {
  width: 100% !important;
  height: 50px !important;
  border-radius: 14px !important;
  border: 1.5px solid #d9d9d9 !important;
  color: #262626 !important;
  background: #ffffff !important;
  font-weight: 700 !important;
  letter-spacing: 0 !important;
}
</style>
