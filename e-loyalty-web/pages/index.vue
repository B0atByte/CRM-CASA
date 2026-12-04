<template>
  <div>
    <div 
      v-if="loading"
      class="d-flex flex-column justify-center align-center" 
      style="min-height: 100vh"
    >
      <v-progress-circular
          :size="70"
          :width="7"
          color="#3f7e47"
          indeterminate
      ></v-progress-circular>
    </div>
  </div>
</template>

<script>

import { mapMutations, mapState } from 'vuex'
import { getLineToken } from "~/helpers/getLineToken";

export default {
  auth: false,
  data () {
    return {
      loading: false,
      splash : false,
      initTimeout: null
    }
  },
  computed: {
    ...mapState('user', ['line_token', 'line_user_id'])
  },

  watch: {
    "line_user_id" (newVal) {
      if ( newVal && this.line_token != '' ) {
        console.log('[INDEX] watcher: user_id received');
        if (this.initTimeout) clearTimeout(this.initTimeout);
        this.autoLogin( )
      }
    }
  },
  methods: {
    ...mapMutations('user', [
      '_verifyData', 
      'SET_VERIFY_DATA', 
      'SET_PROFILE', 
      'SET_LINE_TOKEN', 
      'SET_LINE_USER_ID', 
      '_clearOtpUser', 
      '_setState', 
      '_setLiffProfile', 
      'SET_PREPARE_OTP_DATA'
    ]),
    getLineToken,

    async autoLogin () {
      this.$remoteLog('[INDEX] autoLogin start');
      try {
        this.loading = true;

        // If the user explicitly logged out, do NOT auto-login (otherwise the
        // LINE identity would log them straight back in). Cleared when they log
        // in again via the OTP flow.
        if (localStorage.getItem('logged_out') === '1') {
          this.$remoteLog('[INDEX] logged_out flag set -> skip auto-login');
          this.loading = false;
          return this.$router.push('/verify_phone');
        }

        // Always try to log in with the current LINE identity.
        // The backend logs returning members in by their already-linked LINE UID
        // (no OTP); only brand-new / unlinked LINE accounts get "Not Member" and
        // fall through to /verify_phone. (Was gated on a stored OTP ref matching
        // -> members had to redo OTP every single time they opened the CRM.)
        var res = await this.$auth.loginWith("local", {
          data: {
            "social_id": "LINE",
            "ref_code": localStorage.getItem('ref_code' ) || "",
            "uuid": this.getLineToken()
          }
        });
        this.$remoteLog('[INDEX] auth login success');
        const data = res.data.data

        if ( data && data.is_member ) {
          const profile = data.profile
          this.SET_VERIFY_DATA({
            EMAIL: profile.EMAIL,
            MOBILE_NO: profile.MOBILE_NO,
            FIRST_NAME: profile.FIRST_NAME,
            LAST_NAME: profile.LAST_NAME,
            ID_CARD: profile.ID_CARD,
            BIRTHDATE: profile.BIRTHDATE,
            SOCIAL_ID: "LINE",
            UID: this.getLineToken(),
            GENDER: profile.GENDER,
          })

          this.SET_PREPARE_OTP_DATA({
            idcard: profile.ID_CARD,
            mobile: profile.MobileNo,
            otp_ref: localStorage.getItem('ref_code' ),
          });

          if (profile.CONNECT_JPOINT) {
            let res_verify = await this.$axios.post(`/auth/verify_phone_number_and_identity`, {
              id_type : profile.ID_TYPE,
              id_card : profile.ID_CARD,
              phone_number : profile.MOBILE_NO,
              passport : profile.PASSPORT_NO
            })
            let verify_data = res_verify.data
            if (verify_data.status && verify_data.status_code === 200) {
              this.SET_PROFILE(verify_data.data)
            } else {
              return this.$router.push('/verify_phone')
            }
          }
          return this.$router.push('/home');
        } else {
          localStorage.setItem('ref_code', '' )
          localStorage.setItem('otp_ref_with_line_user_id', '' )
          return this.$router.push('/verify_phone')
        }

      } catch (error) {
        this.$remoteLog('[INDEX] autoLogin error: ' + error.message);
        this.$router.push('/verify_phone')
        return;
      } finally {
        this.loading = false;
      }
    },

    handleResume() {
      // เมื่อกลับมาโฟกัสแอป (Task 3 ในแผน)
      if (document.visibilityState === 'visible' && this.loading && !this.line_token) {
        this.$remoteLog('[RESUME] User returned, re-evaluating state...');
        this.mountedLogic();
      }
    },

    mountedLogic() {
      const savedLineToken = this.getLineToken();
      const savedLineUserId = localStorage.getItem("line_user_id");

      if (savedLineToken && savedLineUserId) {
        this.$remoteLog('[INDEX] Found credentials, processing autoLogin');
        this.SET_LINE_TOKEN(savedLineToken);
        this.SET_LINE_USER_ID(savedLineUserId);
        this.autoLogin();
      } else {
        this.$remoteLog('[INDEX] No credentials, waiting for LIFF...');
        this.loading = true;
        
        // แก้ 2026-11-29: เดิมรอ 7 วิตายตัว -> เปลี่ยนเป็นรอ $liffInit ให้ LIFF พร้อมจริง
        // แล้วค่อยตัดสินใจ เร็วขึ้นมากแต่ยังกันเคสเดิม (เด้งคน login แล้วไปสมัคร)
        // watcher ของ line_user_id ยิง autoLogin ทันทีที่ token มา; ส่วนนี้คือ fallback
        // ถ้า LIFF พร้อมแล้วแต่ยังไม่มี token = ไม่ได้ login -> ไป verify_phone
        const goVerifyIfNoToken = () => {
          if (this.line_token) return;
          this.$remoteLog('[INDEX] LIFF ready, no token, redirecting');
          this.loading = false;
          this.$router.push("/verify_phone");
        };
        if (this.initTimeout) clearTimeout(this.initTimeout);
        // รอ LIFF init (ปกติ ~1 วิ) ไม่เกิน 4 วิ แล้วเผื่อ grace 1.5 วิให้ profile commit
        Promise.race([
          Promise.resolve(this.$liffInit).catch(() => {}),
          new Promise((r) => setTimeout(r, 4000))
        ]).then(() => {
          this.initTimeout = setTimeout(goVerifyIfNoToken, 1500);
        });
      }
    }

  },
  mounted () {
    this.mountedLogic();
    // ดักจับการสลับจอ (Hypothesis 2 ในแผน)
    document.addEventListener("visibilitychange", this.handleResume);
  },
  beforeDestroy() {
    if (this.initTimeout) clearTimeout(this.initTimeout);
    document.removeEventListener("visibilitychange", this.handleResume);
  }   
}
</script>