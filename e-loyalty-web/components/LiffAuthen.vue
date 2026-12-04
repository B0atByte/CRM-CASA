<template>
  <div></div>
</template>
  
<script>
  
  import { mapMutations } from 'vuex'
  
  export default {
    auth: false,
    data () {
      return {
        log_key : "",
        log_url : "",
        error: false,
        message: ""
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
  
      async check_token ( line_token, line_user_id ) {
  
        // ตรวจสอบว่า token ไม่เป็น null หรือ undefined
        if (!line_token) {
          console.error("Invalid token received");
          return;
        }

        // เก็บข้อมูลใน store (localStorage จะถูกจัดการใน mutation)
        this.SET_LINE_TOKEN(line_token);
        if (line_user_id) {
          this.SET_LINE_USER_ID(line_user_id);
        }
  
      },
  
      enterFullscreen() {
        try {
          const elem = document.documentElement;
          if (elem.requestFullscreen) {
              elem.requestFullscreen();
          } else if (elem.mozRequestFullScreen) {
              elem.mozRequestFullScreen();
          } else if (elem.webkitRequestFullscreen) {
              elem.webkitRequestFullscreen();
          } else if (elem.msRequestFullscreen) {
              elem.msRequestFullscreen();
          }
        } catch (e) {
          console.log('Fullscreen request failed:', e);
        }
      },
  
      async initializeLiff() {
        this.$remoteLog('[LIFF-AUTHEN] initializeLiff start');
        this.$liffInit
          .then((result) => {
            // Check for potential init errors from plugin
            if (result && result.liffInitError) {
              this.$remoteLog('[LIFF-AUTHEN] Init error from result: ' + result.liffInitError);
              return;
            }

            try {
              if (this.$liff.isLoggedIn()) {
                this.$remoteLog('[LIFF-AUTHEN] User is already logged in, fetching profile...');
                this.$liff.getProfile().then(async (profile) => {
                    let token = this.$liff.getIDToken();
                    this.$remoteLog('[LIFF-AUTHEN] Profile fetched: ' + profile.userId);
                    
                    this._setLiffProfile(profile);
                    this.check_token(token, profile.userId);
                  })
                  .catch(async (err) => {
                    this.$remoteLog('[LIFF-AUTHEN] getProfile error: ' + err.message);
                  });
              } else {
                const redirectUri = window.location.href;
                this.$remoteLog('[LIFF-AUTHEN] User not logged in, redirecting to LINE login: ' + redirectUri);
                this.$liff.login({ redirectUri });
              }
            } catch (err) {
              this.$remoteLog('[LIFF-AUTHEN] Runtime error during login check: ' + err.message);
            }
          })
          .catch((e) => {
            this.$remoteLog('[LIFF-AUTHEN] initialization promise rejected: ' + e.message);
          });
      },
    },
    mounted () {
  
      this.$remoteLog('[LIFF-AUTHEN] component mounted');
  
      this._clearOtpUser();
      
      if(process.env.ENV == 'development'){
        console.log('liff-authen development mode');
        let token = ""
        this.check_token(token, "")
      } else {
        this.$remoteLog('[LIFF-AUTHEN] production mode');
        this.initializeLiff()
      }
    }   

  }
  </script>