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
        <span class="text-center mb-1 text-header">กรุณากรอก OTP</span>
        <span class="text-center mb-5 text-description">เบอร์โทรศัพท์ {{ masking_phone_number(phone_number) }}</span>
      </div>
      <div class="mb-4 text-center">
        <!-- <span class="mb-1 text-label">เบอร์โทรศัพท์</span> -->
        <span class="text-center mb-5 text-description">OTP REF {{ otp_ref }}</span>
        <input
          type="number"
          inputmode="numeric"
          ref="otpInput"
          v-for="(value, index) in otp"
          :key="index"
          maxlength="1"
          class="pin-otp input-number-remove-arrow"
          v-model="otp[index]"
          @input="focusNext(index)"
          @keydown="handleKeyDown(index, $event)"
          @paste="handlePaste($event)"
        />
      </div>
      <div>
        <span v-if="timeLeft === 0" class="text-center mb-1 text-description text-success mb-5" @click="initial_data()" style="cursor:pointer">ขอรหัส OTP อีกครั้ง</span>
        
        <span class="text-center mb-5 text-description">ส่งรหัสอีกครั้งภายใน {{ minutes }}:{{ seconds }}</span>
        <span class="error-message">{{ error_message }}</span>
      </div>
      <div class="text-center">
        <!-- <v-btn class="text-center btn-next" @click="veri">ถัดไป</v-btn> -->
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions, mapMutations } from "vuex";
const blankForm = {
  otpNumber1: "",
  otpNumber2: "",
  otpNumber3: "",
  otpNumber4: "",
  otpNumber5: "",
  otpNumber6: "",
};
import Loading from '~/components/Loading.vue';
export default {
  components: {
    Loading
  },
  data() {
    return {
      loading: false,
      form: this.$helpers.clone(blankForm),
      otpSended: false,
      otp_ref: "",
      otpWrong: "",
      endTime: "",
      otp: Array(6).fill(""),
      length: 6,
      channel: "sms",
      dialog: false,
      channelWrong: "",
      isDisabled: true,
      isDisabledAccept: true,
      error_message: "",
      timeLeft: 60
    };
  },
  computed: {
    ...mapState("user", ["id_card","phone_number","otp_verify", "line_token", "line_user_id", "verify_phone"]),
    minutes() {
        return String(Math.floor(this.timeLeft / 60)).padStart(2, '0');
    },
    seconds() {
        return String(this.timeLeft % 60).padStart(2, '0');
    }
  },
  methods: {
    ...mapMutations('user', ['_verifyData', 'SET_LINE_TOKEN', 'SET_LINE_USER_ID', '_clearOtpUser', '_setState', '_setLiffProfile', 'SET_PREPARE_OTP_DATA']),
    async initial_data() {
      this.loading = true
      let res = await this.$axios.post('/otp/request_otp', {
        phone_number: this.phone_number,
        id_card: this.id_card
      })
      this.loading = false
      console.log(res);
      
      localStorage.setItem('ref_code', '' )
      localStorage.setItem('otp_ref_with_line_user_id', '' )
      let data = res.data.data
      if (process.client) {
        this.resetCountdown();
      }
      this.SET_PREPARE_OTP_DATA({
        phone_number: this.phone_number,
        otp_ref: data.otp_ref,
      });
      this.otp_ref = data.otp_ref
    },
    async verify_otp() {
      try {
        this.loading = true
        let res = await this.$axios.post('/otp/verify_otp', {
          phone_number: this.phone_number,
          otp_ref: this.otp_ref,
          otp: this.otp.join('')
        })
        console.log(res);
        let data = res.data
        let type = this.$route.query.type
        if (data.status && data.status_code === 200) {
          console.log('this.$route.query.type ',type);
          if (this.verify_phone) {
            console.log('if');
            return this.$router.push('/verify_id_card')
          } else {
            console.log('else');
            localStorage.setItem("ref_code", this.otp_verify.otp_ref);
            localStorage.setItem("otp_ref_with_line_user_id", this.otp_verify.otp_ref + this.line_user_id)
            localStorage.removeItem('logged_out') // explicit login -> re-enable auto-login
            return this.$router.push('/register')
          }
        } else {
          this.loading = false
          this.error_message = "รหัส otp ไม่ถูกต้อง"
        }
      } catch (error) {
        this.loading = false
        console.log('verify otp',error);
      }
    },
    focusNext(index) {
      if (index < this.otp.length - 1 && this.otp[index] !== "") {
        this.$refs.otpInput[index + 1].focus();
      }
    },
    focusPrevious(index) {
      if (index > 0) {
        this.$refs.otpInput[index - 1].focus();
      }
    },
    handleKeyDown(index, event) {
      if (event.key === "Backspace") {
        if (this.otp[index] === "" && index > 0) {
          this.focusPrevious(index);
        } else {
          this.otp[index] = "";
        }
      }
    },
    handlePaste(event) {
        const pasteData = clipboardData.getData('text');
        alert('pasteData',pasteData)

        if (pasteData.length === this.otp.length && /^\d+$/.test(pasteData)) {
            this.otp = pasteData.split('');
            this.$nextTick(() => {
                this.$refs.otpInput[this.otp.length - 1].focus();
            });
        }
        event.preventDefault();
    },
    masking_phone_number(text) {
      return `${text.substring(0, 3)}xxxx${text.substring(3 + 'xxxx'.length)}`
    },
    startCountdown() {
      this.interval = setInterval(() => {
          if (this.timeLeft > 0) {
              this.timeLeft--;
          }
      }, 1000);
    },
    resetCountdown() {
      clearInterval(this.interval);
      this.timeLeft = 60;
      this.startCountdown();
    },
  },
  watch: {
    async otp() {
      console.log(this.otp);
      console.log(!this.otp.includes(''));
      if (this.otp[0].length === 6) {
        this.otp = this.otp[0].toString().split('')
      }
      if (!this.otp.includes('')) {
        console.log('verify_otp');
        await this.verify_otp()
      }
    }
  },
  mounted() {
    console.log('otp', this.phone_number);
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

.centered-input >>> input {
  text-align: center;
  border-color: red;
}
.w-100 {
  width: 100%;
}

.dotline {
  border-bottom: 1px dotted #fff;
  height: 1px;
  margin-top: -6px;
}

.dr {
  width: fit-content;
  float: right;
  /* background: #2d323d; */
  padding-left: 5px;
  color: #7e7e7e;
}

.dl {
  /* background: #2d323d; */
  white-space: nowrap;
  padding-right: 5px;
  color: #7e7e7e;
}
.otp--ref {
  background: #d9d9d9 !important;
  color: #000;
  font-size: 12px;
  font-weight: 400;
}

.m--card {
  background: rgba(255, 255, 255, 0.76);
  width: 320px;
  margin: 0px auto;
  box-shadow: 0 0 4px 1px #ececec !important;
}
.recheck--otp--text {
  font-size: 13px;
  margin-bottom: 9px;
  color: red;
  font-weight: bold;
}

.cbx {
  border: 2px solid #ebebeb;
  border-radius: 5px;
  margin: 10px 0;
  min-height: 76px;
  cursor: pointer;
}
.cbx:hover {
  border-color: rgb(179 179 226) !important;
  background: #95aeff1a;
}

.cbx--active {
  border-color: rgb(179 179 226) !important;
  background: #95aeff1a;
}

.m--auto {
  margin: 0px auto;
}
.sub--icon {
  font-size: 14px;
  font-weight: bold;
  color: #939393;
}
.bicon {
  padding: 10px 15px;
}
.cbx--content {
  width: 100%;
  padding: 10px 15px;
  color: #818181;
  font-size: 14px;
}

.theme--light.v-input--is-disabled {
  color: #1976d2 !important;
}
.pin-otp {
  height: 42px;
  width: 38px;
  background: white;
  margin: 3px;
  border-radius: 10px;
  border: 1px solid #8f8f8e;
  text-align: center;
}
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

/* Firefox */
input[type="number"] {
  -moz-appearance: textfield;
}
.profile-content {
  background-color: #fff7d0;
  border-radius: 15px;
}
</style>