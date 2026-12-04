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
        <span class="text-center mb-1 text-header">ยืนยันข้อมูลของคุณ</span>
        <span class="text-center mb-5 text-description">กรอกข้อมูลของคุณเพื่อเริ่มต้นใช้งาน</span>
      </div>
      <v-form ref="verify_id_card" @submit.prevent="verify_phone_no_and_identity">
        <div class="mb-4">
          <div class="d-flex mb-5 px-1" style="height:56px; border-radius:100px; background-color: #F7F7F7">
              <div class="flex-grow-1 align-content-center">
                <v-btn class="w-100 btn-id-type" :class="form.id_type === 'idcard' ? 'btn-active' : 'btn-inactive'" @click="choose_id_type('idcard')">
                <!-- <v-icon class="me-2" :class="form.id_type === 'idcard' ? 'btn-active' : 'btn-inactive'">mdi-card-account-details</v-icon> -->
                <span >บัตรประชาชน</span>
              </v-btn>
              </div>
              <div class="flex-grow-1 align-content-center">
                <v-btn class="w-100 btn-id-type" :class="form.id_type === 'passport' ? 'btn-active' : 'btn-inactive'" @click="choose_id_type('passport')">
                <!-- <v-icon class="me-2" :class="form.id_type === 'passport' ? 'btn-active' : 'btn-inactive'">mdi-passport</v-icon> -->
                <span >หนังสือเดินทาง</span>
              </v-btn>
              </div>
            </div>
            <div>
              <v-text-field v-if="form.id_type === 'idcard'"
                label="เลขบัตรประชาชน"
                v-model="form.id_card"
                :rules="form.id_type === 'idcard' ? rules.id_card : null"
                inputmode="numeric"
                maxlength="13"
                type="text" 
                outlined
              ></v-text-field>
              <v-text-field v-else
                label="หนังสือเดินทาง"
                v-model="form.passport"
                :rules="form.id_type === 'passport' ? rules.passport : null"
                outlined
              ></v-text-field>
            </div>
            <span class="error-message">{{ error_message }}</span>
        </div>
        <div>
          <div v-for="(group, index) in grouped_consents" :key="index">
            <v-checkbox
              class="mt-0"
              color="#AEDC91"
              :input-value="is_group_accepted(group)"
              readonly
              @click.native.stop="read_more_group(group)"
            >
              <template v-slot:label>
                <div class="d-block" style="color: rgba(0,0,0,0.87)">
                  ฉันยอมรับ 
                  <span class="ms-1" style="text-decoration:underline; font-weight: bold; color:#AEDC91;">{{ group.display_name }}</span>
                </div>
              </template>
            </v-checkbox>
          </div>
        </div>
        <div class="text-center">
          <v-btn :disabled="!is_all_checked || disabled" class="text-center btn-next" type="submit">ถัดไป</v-btn>
        </div>
      </v-form>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";
const blank_form = {
  id_type : 'idcard',
  id_card : '',
  passport : '',
  phone_number : '',
  social_id : 'LINE',
  uuid : ''
}
import Loading from '~/components/Loading.vue';
export default {
  components: {
    Loading
  },
  data() {
    return {
      form: this.$helpers.clone(blank_form),
      rules: {
        id_card: [val => !!val || 'กรุณากรอกหมายเลขบัตรประชาชน'],
        passport: [val => !!val || 'กรุณากรอกหมายเลขหนังสือเดินทาง'],
      },
      error_message: '',
      disabled : true,
      consent_content: [],
      loading : false
    };
  },
  computed: {
    ...mapState(["user"]),
    bundle_selections() {
      return this.$store.state.consent.bundle_selections
    },
    is_all_checked() {
      // ถ้าไม่มี consent ให้ยอมรับ (เช่น ยอมรับไปหมดแล้ว หรือ API ไม่ส่งมา) ให้ผ่านได้เลย
      if (this.consent_content.length === 0) return true
      return this.consent_content.every(item => this.bundle_selections[item.consent_key] === 'accept')
    },
    grouped_consents() {
      const groups = {}
      this.consent_content.forEach(item => {
        if (!groups[item.bundle_name]) {
          groups[item.bundle_name] = {
            bundle_name: item.bundle_name,
            display_name: item.bundle_name === 'CASA_CRM_BUNDLE' ? 'ข้อกำหนดและเงื่อนไข แอปพลิเคชัน CASA LAPIN MEMBERSHIP และ นโยบายความเป็นส่วนตัวของ บริษัท บรูอิ้ง แฮปปี้เนส จำกัด' : 'ฉันต้องการสมัครสมาชิก J Point เพื่อสะสมคะแนน และแลกสิทธิประโยชน์ต่างๆ จากบริษัทในเครือเจมาร์ท บริษัทย่อย และพันธมิตรทางธุรกิจ อ่านข้อตกลงและเงื่อนไข และ นโยบายความเป็นส่วนตัว บริษัท เจ อีลิท จำกัด',
            items: []
            
          }
        }
        groups[item.bundle_name].items.push(item)
      })
      return Object.values(groups)
    }
  },
  methods: {
    ...mapActions("alert", ["set_show_dialog","set_close_dialog"]),
    ...mapActions("user", ["set_profile", "set_type"]),
    is_group_accepted(group) {
      return group.items.every(item => this.bundle_selections[item.consent_key] === 'accept')
    },
    read_more_group(group) {
      this.$router.push({ 
        path: `/consent/${group.bundle_name}`, 
        query: { from: 'verify_id_card' } 
      })
    },
    async verify_phone_no_and_identity() {
      try {
        if (this.$refs.verify_id_card.validate()) {
          localStorage.setItem("ref_code", this.user.otp_verify.otp_ref);
          localStorage.setItem("otp_ref_with_line_user_id", this.user.otp_verify.otp_ref + this.user.line_user_id)
          localStorage.removeItem('logged_out') // explicit login -> re-enable auto-login
          this.loading = true
          let res = await this.$axios.post(`/auth/verify_phone_number_and_identity`, this.form)
          let data = res.data
          if (!data.status && data.status_code === 404) {
            this.loading = false
            this.error_message = 'ขออภัย เกิดข้อผิดพลาดบางอย่าง ติดต่อ @Jpoint หรือโทร 02-483-6255'
            return
          }
          if (data.status && data.status_code === 200) {
            let login = await this.$auth.loginWith("local", {
              data: {
                "social_id": "LINE",
                "ref_code": localStorage.getItem('ref_code' ) || "",
                "uuid": this.user.line_token
              }
            })

            if (!login.data.status && login.data.status_code === 404) {
              this.loading = false
              this.error_message = 'ขออภัย เกิดข้อผิดพลาดบางอย่าง ติดต่อ @Jpoint หรือโทร 02-483-6255'
              return
            }

            // จัดการยอมรับ consent
            await this.accept_consent_all()

            this.set_profile(data.data)
            this.set_type('comeback')
            return this.$router.push('/home')
          } 
        }
      } catch (error) {
        this.loading = false
        console.log('verify id card',error);
      }
    },

    choose_id_type(val) {
      if (val ==='idcard') {
        this.form.passport = ''
      } else {
        this.form.id_card = ''
      }
      this.form.id_type = val
      this.disabled = true
    },
    async get_consent_bundle() {
      try {
        this.loading = true
        let consent_content = []
        
        // CASA_CRM_BUNDLE
        let res_casa = await this.$axios.post(`${process.env.API_URL}/consent/get_consent_v2`, {
          subject: this.form.phone_number,
          consent: "CASA_CRM_BUNDLE"
        })
        if (res_casa.data.data && res_casa.data.data.length > 0) {
          consent_content = [...consent_content, ...res_casa.data.data.map(i => ({ ...i, bundle_name: 'CASA_CRM_BUNDLE' }))]
        }

        // JPOINT_BUNDLE
        let res_jpoint = await this.$axios.post(`${process.env.API_URL}/consent/get_consent_v2`, {
          subject: this.form.phone_number,
          consent: "JPOINT_BUNDLE"
        })
        if (res_jpoint.data.data && res_jpoint.data.data.length > 0) {
          consent_content = [...consent_content, ...res_jpoint.data.data.map(i => ({ ...i, bundle_name: 'JPOINT_BUNDLE' }))]
        }

        this.consent_content = consent_content
        this.$store.dispatch('consent/setConsentList', consent_content)
        this.loading = false
      } catch (error) {
        this.loading = false
        console.log('verify_id_card get_consent error',error);
      }
    },
    read_more(item) {
      this.$router.push({ 
        path: `/consent/${item.consent_key}`, 
        query: { from: 'verify_id_card' } 
      })
    },
    async accept_consent_all() {
      try {
        const accepted_by_bundle = {}
        this.consent_content.forEach(item => {
          if (this.bundle_selections[item.consent_key] === 'accept') {
            if (!accepted_by_bundle[item.bundle_name]) {
              accepted_by_bundle[item.bundle_name] = []
            }
            accepted_by_bundle[item.bundle_name].push(item.consent_key)
          }
        })

        const bundles = Object.keys(accepted_by_bundle)
        for (const bundle_name of bundles) {
          const consent_keys = accepted_by_bundle[bundle_name]
          if (consent_keys.length > 0) {
            const profile = (this.user && this.user.profile) ? this.user.profile : {}
            await this.$axios.post(`${process.env.API_URL}/consent/accept_consent_v2`, {
              consent: bundle_name,
              consent_id: consent_keys,
              first_name: profile.FIRST_NAME || "-",
              last_name: profile.LAST_NAME || "-",
              mobile_no: this.form.phone_number,
              id_card: this.form.id_type === 'idcard' ? this.form.id_card : this.form.passport,
              note_1: this.form.id_type === 'idcard' ? '' : 'passport',
              email: profile.EMAIL || "-",
              request_number: ""
            })
          }
        }
        this.$store.dispatch('consent/setConsentList', [])
      } catch (error) {
        console.log('verify_id_card accept_consent error', error);
      }
    }
  },
  watch: {
    form: {
      handler(val){
        if (val.id_card || val.passport) {
          this.error_message = ''
          if (val.id_card.length < 13 && this.form.id_type==='idcard') {
            this.error_message = 'กรุณากรอกให้หมายเลขบัตรประชาชนให้ครบ'
            this.disabled = true
          }
          if (val.id_card.length === 13 && this.form.id_type==='idcard') {
            this.disabled = false
          }
          if (val.passport.length < 5 && this.form.id_type==='passport') {
            this.disabled = false
          }
        }
      },
      deep: true
    } 
  },
  mounted() {
    this.form.phone_number = this.user.phone_number
    this.form.uuid = this.user.line_token
    this.get_consent_bundle()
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
.btn-next {
  background-color: #000000 !important;
  min-width: 262px !important;
  height: 50px !important;
  border-radius: 55px;
  color: #ffffff !important;
}
.btn-id-type {
  box-shadow: none;
  /* border: 1px solid #C5C3C7; */
  border-radius: 50px;
  height: 50px !important;
  background-color: #F7F7F7 !important;
}
.btn-active {
  color: #AEDC91;
  border: 1px solid #AEDC91;
  background-color: #ffffff !important;
}
.btn-inactive {
  color: #C5C3C7 !important;
}
</style>