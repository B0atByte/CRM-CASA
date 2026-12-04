<template>
  <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 100vh">
    <Loading />
  </div>
  <div v-else class="warpper">
    <div class="warpper-text-header">
      <span class="text-center mb-5 text-header">สมัครสมาชิก</span>
    </div>
    <div class="warpper-logo">
      <img 
        :src="require('~/assets/images/logo-rabbit.png')"
        alt=""
      >
    </div>
    <div class="warpper-content">
      <span class="text-center mb-3 text-description">กรุณากรอกข้อมูลเพื่อสมัครสมาชิก</span>
      <v-form ref="register" @submit.prevent="register">
        <div>
          <v-text-field
            v-model="form.first_name"
            :rules="rules.first_name"
            label="ชื่อ"
            outlined
          ></v-text-field>
          <v-text-field
            v-model="form.last_name"
            :rules="rules.last_name"
            label="นามสกุล"
            outlined
          ></v-text-field>
          <v-select
            v-model="form.gender"
            :rules="rules.gender"
            label="เพศ"
            :items="gender"
            outlined
          ></v-select>
          <v-menu
            v-model="menu"
            :close-on-content-click="false"
            :nudge-right="40"
            transition="scale-transition"
            offset-y
            min-width="auto"
          >
            <template v-slot:activator="{ on, attrs }">
              <v-text-field
                v-model="form.birth_date"
                label="วันเกิด"
                append-icon="mdi-calendar"
                readonly
                v-bind="attrs"
                v-on="on"
                outlined
                :rules="rules.birth_date"
              ></v-text-field>
            </template>
            <v-date-picker locale="th"  v-model="form.birth_date" :max="max_date" @input="menu = false"></v-date-picker>
          </v-menu>
          <v-text-field
            v-model="form.email"
            :rules="rules.email"
            label="อีเมล"
            outlined
          ></v-text-field>
          <div class="d-flex mb-5 px-1" style="height:56px; border-radius:100px; background-color: #F7F7F7">
            <div class="flex-grow-1 align-content-center">
              <v-btn class="w-100 btn-id-type" :class="form.id_type === 'idcard' ? 'btn-active' : 'btn-inactive'" @click="choose_id_type('idcard')">
              <span >บัตรประชาชน</span>
            </v-btn>
            </div>
            <div class="flex-grow-1 align-content-center">
              <v-btn class="w-100 btn-id-type" :class="form.id_type === 'passport' ? 'btn-active' : 'btn-inactive'" @click="choose_id_type('passport')">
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
          <v-text-field
            label="รหัสอ้างอิง"
            outlined
            v-model="form.ref_code"
          ></v-text-field>
          <v-select 
            label="สาขาที่สมัคร"
            v-model="form.shop_id"
            :items="shop_list" 
            item-text="SHOP_NAME" 
            item-value="SHOP_ID" 
            outlined
          />
        </div>

        <!-- ส่วน Consent แบบใหม่ (Grouped) -->
        <div class="mt-5 mb-5 px-1">
          <span class="text-label mb-3">กรุณากดอ่านและยอมรับข้อตกลง</span>
          <div v-for="(group, index) in grouped_consents" :key="index" class="mb-2">
            <v-checkbox
              class="mt-0"
              color="#AEDC91"
              :input-value="is_group_accepted(group)"
              readonly
              @click.native.stop="read_more_group(group)"
            >
              <template v-slot:label>
                <div class="d-block" style="color: rgba(0,0,0,0.87); font-size: 14px;">
                  ฉันยอมรับ 
                  <span class="ms-1" style="text-decoration:underline; font-weight: bold; color:#AEDC91;">{{ group.display_name }}</span>
                </div>
              </template>
            </v-checkbox>
          </div>
        </div>

        <div class="text-center">
          <v-btn :loading="loading_button" :disabled="!is_all_checked" class="text-center btn-next" type="submit">ถัดไป</v-btn>
        </div>
      </v-form>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions, mapMutations } from "vuex";
const blank_form = {
  first_name: '',
  last_name: '',
  gender: '',
  birth_date: null,
  email: '',
  id_type: 'idcard',
  id_card: '',
  passport: '',
  phone_number: '',
  ref_code: '',
  shop_id: '',
  uuid: '',
  need_register_jpoint : false
}
import Loading from '~/components/Loading.vue';
export default {
  components: {
    Loading
  },
  data() {
    return {
      form: this.$helpers.clone(blank_form),
      gender: [
        { text: 'ชาย', value: 'Male' },
        { text: 'หญิง', value: 'Female' },
      ],
      rules: {
        first_name: [val => !!val || 'กรุณากรอกชื่อ', (v) => /^[ก-๙a-zA-Z\s]+$/.test(v) || "กรุณากรอกภาษาไทยและภาษาอังกฤษเท่านั้น"],
        last_name: [val => !!val || 'กรุณากรอกนามสกุล', (v) => /^[ก-๙a-zA-Z\s]+$/.test(v) || "กรุณากรอกภาษาไทยและภาษาอังกฤษเท่านั้น"],
        gender: [val => !!val || 'กรุณากรอกเพศ'],
        birth_date: [val => !!val || 'กรุณากรอกวันเกิด', (v) => new Date(v) <= new Date() || "วันเกิดไม่ถูกต้อง",],
        email: [val => !!val || 'กรุณากรอกอีเมล', (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "รูปแบบอีเมลไม่ถูกต้อง",],
        id_card: [val => !!val || 'กรุณากรอกหมายเลขบัตรประชาชน'],
        passport: [val => !!val || 'กรุณากรอกหมายเลขหนังสือเดินทาง'],
      },
      menu: false,
      loading: false,
      loading_button: false,
      consent_content: [],
      shop_list : [],
      max_date: new Date().toISOString().substr(0, 10),
    }
  },
  computed: {
    ...mapState(["user"]),
    bundle_selections() {
      return this.$store.state.consent.bundle_selections
    },
    is_all_checked() {
      return this.consent_content.length > 0 && this.consent_content.every(item => this.bundle_selections[item.consent_key] === 'accept')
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
    ...mapMutations('user', ['SET_PROFILE',]),
    ...mapActions("alert_error", ["set_show_dialog","set_close_dialog"]),
    ...mapActions("user", ["set_type"]),
    is_group_accepted(group) {
      return group.items.every(item => this.bundle_selections[item.consent_key] === 'accept')
    },
    read_more_group(group) {
      this.$store.dispatch('register/setForm', this.form)
      this.$router.push({ 
        path: `/consent/${group.bundle_name}`, 
        query: { from: 'register' } 
      })
    },
    async register() {
      if (this.$refs.register.validate()) {
        try {
          this.loading_button = true
          let res = await this.$axios.post(`/auth/register`, this.form) 
          if (res.data.status_code !== 200) {
            this.loading_button = false
            return this.set_show_dialog()
          }
          this.loading = true
          await this.accept_consent_all()
          const verify_request = { 
            phone_number : this.form.phone_number,
            id_type : this.form.id_type,
            social_id : 'LINE',
            id_card : this.form.id_card,
            passport : this.form.passport,
            uuid : this.form.uuid
          } 
          await this.$axios.post(`/auth/verify_phone_number_and_identity`, verify_request)
          let login = await this.$auth.loginWith("local", {
            data: {
              "social_id": "LINE",
              "ref_code": localStorage.getItem('ref_code' ) || "",
              "uuid": this.user.line_token
            }
          })
          if (login.data.status_code !== 200) {
            return this.$router.push('/verify_phone');
          }
          this.SET_PROFILE(res.data.data)
          this.set_type('register')
          this.$store.dispatch('register/resetForm')
          return this.$router.push('/home')
        } catch (error) {
          this.loading = false
          console.log('error',error);
          return this.$router.push('/verify_phone');
        }
      }
    },
    choose_id_type(val) {
      this.form.id_type = val
      if (val ==='idcard') {
        this.form.passport = ''
      } else {
        this.form.id_card = ''
      }
    },
    async get_consent_bundle() {
      try {
        let consent_content = []
        
        // Fetch CASA_CRM_BUNDLE
        let res_casa = await this.$axios.post(`${process.env.API_URL}/consent/get_consent_v2`, {
          subject: this.form.phone_number,
          consent: "CASA_CRM_BUNDLE"
        })
        if (res_casa.data.data && res_casa.data.data.length > 0) {
          const casa_items = res_casa.data.data.map(item => ({
            ...item,
            bundle_name: "CASA_CRM_BUNDLE"
          }))
          consent_content = [...consent_content, ...casa_items]
        }

        // Fetch JPOINT_BUNDLE (Always fetch during registration to be safe)
        let res_jpoint = await this.$axios.post(`${process.env.API_URL}/consent/get_consent_v2`, {
          subject: this.form.phone_number,
          consent: "JPOINT_BUNDLE"
        })
        if (res_jpoint.data.data && res_jpoint.data.data.length > 0) {
          const jpoint_items = res_jpoint.data.data.map(item => ({
            ...item,
            bundle_name: "JPOINT_BUNDLE"
          }))
          consent_content = [...consent_content, ...jpoint_items]
        }

        this.consent_content = consent_content
        // เก็บลง store เพื่อให้หน้าอ่านรายละเอียดดึงไปใช้ได้
        this.$store.dispatch('consent/setConsentList', consent_content)
      } catch (error) {
        console.log('register get_consent_v2 error', error);
      }
    },
    async accept_consent_all() {
      try {
        // Group accepted items by bundle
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
            await this.$axios.post(`${process.env.API_URL}/consent/accept_consent_v2`, {
              consent: bundle_name,
              consent_id: consent_keys,
              first_name: this.form.first_name,
              last_name: this.form.last_name,
              mobile_no: this.form.phone_number,
              id_card: this.form.id_type === 'idcard' ? this.form.id_card : this.form.passport,
              note_1: this.form.id_type === 'idcard' ? '' : 'passport',
              email: this.form.email,
              request_number: ""
            })
          }
        }
        // ล้างข้อมูลใน store เมื่อสมัครสำเร็จ
        this.$store.dispatch('consent/setConsentList', [])
      } catch (error) {
        console.log('register accept_consent error', error);
      }
    },
    async get_branch() {
      try {
        let res = await this.$axios.get(`/shop/list`)
        this.shop_list = res.data.data
      } catch (error) {
        console.log('error get_branch',error);
      }
    }
  },
  mounted() {
    // Load from store first
    const savedForm = this.$store.state.register.form
    this.form = { ...this.form, ...savedForm }

    if (!this.form.phone_number) this.form.phone_number = this.user.phone_number
    if (!this.form.uuid) this.form.uuid = this.user.line_token
    
    this.get_consent_bundle()
    this.get_branch()
  },
  watch: {
    form: {
      handler(val) {
        this.$store.dispatch('register/setForm', val)
      },
      deep: true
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
  width: 50px;
  height: 62px;
  border-radius: 50%;
  position: absolute;
  top: -56px;
  right: 22px;
}
.warpper-text-header {
  position: absolute;
  top: -50px;
}
.warpper-content {
  padding-top: 35px;
  width: 100%;
  padding-bottom: 25px;
}
img {
  width: 100%;
}
.text-header {
  display: block;
  font-weight: 700;
  font-size: 24px;
}
.text-description {
  display: block;
  font-weight: 400;
  font-size: 16px;
}
.text-label {
  display: block;
  font-weight: 400;
  font-size: 14px;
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

/* Bundle Styles */
.consent-title-small {
  font-weight: 700;
  font-size: 16px;
  color: #000;
  text-align: center;
}
.btn-read-details {
  background-color: #000000 !important;
  border-radius: 55px;
  color: #ffffff !important;
  text-transform: none;
  font-weight: 700;
  height: 44px !important;
}
.gap-2 {
  gap: 8px;
}
.btn-status-inactive-v2 {
  background-color: #F5F5F5 !important;
  color: #9E9E9E !important;
  border-radius: 20px;
  text-transform: none;
  opacity: 0.6;
}
.btn-status-active {
  background-color: #AEDC91 !important;
  color: #FFF !important;
  border-radius: 20px;
  text-transform: none;
  pointer-events: none;
}
.btn-status-active-decline {
  background-color: #FF8A80 !important;
  color: #FFF !important;
  border-radius: 20px;
  text-transform: none;
  pointer-events: none;
}
</style>