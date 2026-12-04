<template>
  <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 100vh">
    <Loading />
  </div>
  <div v-else class="warpper">
    <div class="warpper-logo">
      <img 
        :src="require('~/assets/images/logo.png')"
        alt=""
      >
    </div>
    <div class="warpper-content">
      <div>
        <span class="text-center mb-1 text-header">ยินดีต้อนรับ</span>
        <span class="text-center mb-5 text-description">กรอกเบอร์โทรศัพทของคุณเพื่อเริ่มต้นใช้งาน</span>
      </div>
      <div class="mb-4">
        <span class="mb-1 text-label">เบอร์โทรศัพท์</span>
        <input 
          class="text-input" 
          v-model="form.phone_number" 
          type="text" 
          placeholder="เบอร์โทรศัพท์"
          inputmode="numeric"
          maxlength="10"
        />
      </div>
      <div class="text-center">
        <v-btn class="text-center btn-next" @click="verify_phone_no()">ถัดไป</v-btn>
      </div>
    </div>
    <!-- <v-dialog v-model="dialog" transition="dialog-bottom-transition" persistent width="600px" hide-overlay>
      <template v-slot:default="dialog">
        <v-card>
          <v-card-title class="headline">Half-Screen Dialog</v-card-title>

          <v-card-text>
            This is a half-screen dialog that transitions from the bottom.
          </v-card-text>

          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="green darken-1" text @click="dialog = false">Close</v-btn>
          </v-card-actions>
        </v-card>
      </template>
    </v-dialog> -->
    
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";
const blank_form = {
  phone_number : ""
}
import Loading from '~/components/Loading.vue';
export default {
  components: {
    Loading
  },
  data() {
    return {
      form: this.$helpers.clone(blank_form),
      dialog: false,
      loading: false
    };
  },
  methods: {
    ...mapActions("alert", ["set_show_dialog","set_close_dialog"]),
    ...mapActions("user", ["set_phone_number","set_verify_phone","set_profile"]),
    async verify_phone_no() {
      if (this.form.phone_number ==='' || this.form.phone_number.length != 10 ) {
        return this.set_show_dialog({message:'กรุณากรอกเบอร์โทร'})
        // this.$store.dispatch("set_show_dialog");
        // return this.dialog = true
        // return alert('กรุณากรอกเบอร์โทร')
      }
      try {
        this.loading = true
        let res = await this.$axios.post(`/auth/verify_phone_number`, this.form)

        console.log('verify_phone_no ',res);
        let data = res.data
        if (data.status && data.status_code === 200) {
          // เป็นลูกค้าอยู่แล้ว (Existing Customer)
          this.set_phone_number(this.form.phone_number)
          this.set_verify_phone(true)
          
          // บันทึกข้อมูล profile ไว้ใช้ตอน accept consent หน้าถัดๆ ไป
          if (data.data) {
            this.set_profile(data.data)
          }

          return this.$router.push({ path: 'verify_otp', query: { type : '' }})
        } else {
          // ลูกค้าใหม่
          this.set_phone_number(this.form.phone_number)
          return this.$router.push({ path: 'verify_otp', query: { type : 'register' }})
        }
        // $router.push('/verify-otp')
      } catch (error) {
        this.loading = false
        console.log('verify_phone error',error);
      }
    }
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
  padding: 0px 18px;
  display: flex;
  justify-content: center;
}
.warpper-logo {
  background-color: #ffffff;
  width: 84px;
  height: 84px;
  border-radius: 50%;
  position: absolute;
  top: -44px;
  border: 5px solid #ffffff;
}
.warpper-content {
  padding-top: 50px;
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


.dialog-bottom-transition-enter-active,
.dialog-bottom-transition-leave-active {
  transition: all 0.3s ease;
}

.dialog-bottom-transition-enter, 
.dialog-bottom-transition-leave-to /* .dialog-bottom-transition-leave-active in <2.1.8 */ {
  transform: translateY(100%);
  opacity: 0;
}

.v-dialog__content--active {
  display: flex;
  justify-content: flex-end;
}

.v-dialog__content--active .v-dialog {
  width: 100%;
  height: 50vh;
  margin: 0;
  border-radius: 10px 10px 0 0;
}
</style>