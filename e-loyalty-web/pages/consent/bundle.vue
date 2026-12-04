<template>
  <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 100vh">
    <Loading />
  </div>
  <div v-else class="warpper">
    <div class="warpper-content">
      <div class="warpper-logo" :style="{ 'top': '-100px', 'left': '40%'}">
        <img 
          :src="require('~/assets/images/slider.png')"
          alt=""
        >
      </div>
      <div>
        <h2 class="text-left mb-2" style="font-size: 20px; font-weight: 700;">ข้อกำหนดการใช้บริการและนโยบายความเป็นส่วนตัว</h2>
        <div class="mb-5 mt-5">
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
      </div>

      <!-- ส่วนปุ่มยืนยันด้านล่าง -->
      <div class="text-center pb-10" v-if="is_all_checked">
        <!-- กรณีที่ยินยอมทั้งหมด -->
        <v-btn 
          v-if="is_all_accepted"
          class="text-center btn-next" 
          @click="submit_accept()"
        >ยืนยันยอมรับ</v-btn>

        <!-- กรณีที่มีอย่างน้อยหนึ่งอันไม่ยินยอม -->
        <v-btn 
          v-else
          class="text-center btn-close" 
          @click="close_app()"
        >ปิด</v-btn>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from "vuex";
import Loading from '~/components/Loading.vue';
export default {
  layout: 'default',
  components: {
    Loading
  },
  data() {
    return {
      consent_content: [],
      loading: false,
    }
  },
  computed: {
    ...mapState(["user"]),
    bundle_selections() {
      return this.$store.state.consent.bundle_selections
    },
    is_all_checked() {
      return this.consent_content.every(item => this.bundle_selections[item.consent_key])
    },
    is_all_accepted() {
      // ตรวจสอบว่าทุกอันในลิสต์ถูกกดยอมรับ (accept)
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
    async initial_data() {
      // ตรวจสอบว่ามีข้อมูลใน store หรือเปล่า (ลดโหลด)
      const cached_list = this.$store.state.consent.consent_list
      if (cached_list && cached_list.length > 0) {
        console.log('Using cached consent list from store')
        this.consent_content = cached_list
        return
      }

      try {
        this.loading = true
        let consent_content = []
        
        // Fetch CASA_CRM_BUNDLE
        let res_casa = await this.$axios.post(`${process.env.API_URL}/consent/get_consent_v2`, {
          subject: this.user.profile.MOBILE_NO,
          consent: "CASA_CRM_BUNDLE"
        })
        
        if (res_casa.data.data && res_casa.data.data.length > 0) {
          const casa_items = res_casa.data.data.map(item => ({
            ...item,
            bundle_name: "CASA_CRM_BUNDLE"
          }))
          consent_content = [...consent_content, ...casa_items]
        }

        // Fetch JPOINT_BUNDLE if CONNECT_JPOINT is true
        if (this.user && this.user.profile && this.user.profile.CONNECT_JPOINT) {
          let res_jpoint = await this.$axios.post(`${process.env.API_URL}/consent/get_consent_v2`, {
            subject: this.user.profile.MOBILE_NO,
            consent: "JPOINT_BUNDLE"
          })
          
          if (res_jpoint.data.data && res_jpoint.data.data.length > 0) {
            const jpoint_items = res_jpoint.data.data.map(item => ({
              ...item,
              bundle_name: "JPOINT_BUNDLE"
            }))
            consent_content = [...consent_content, ...jpoint_items]
          }
        }

        this.consent_content = consent_content
        // เก็บลง store ด้วย
        this.$store.dispatch('consent/setConsentList', consent_content)
        this.loading = false
      } catch (error) {
        this.loading = false
        console.log('consent bundle error ', error);
      }
    },
    is_group_accepted(group) {
      return group.items.every(item => this.bundle_selections[item.consent_key] === 'accept')
    },
    read_more_group(group) {
      this.$router.push({ 
        path: `/consent/${group.bundle_name}`, 
        query: { from: 'consent/bundle' } 
      })
    },
    async submit_accept() {
      try {
        this.loading = true
        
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
              first_name: this.user.profile.FIRST_NAME,
              last_name: this.user.profile.LAST_NAME,
              mobile_no: this.user.profile.MOBILE_NO,
              id_card: this.user.profile.ID_TYPE === 'idcard' ? this.user.profile.ID_CARD : this.user.profile.PASSPORT_NO,
              note_1: this.user.profile.ID_TYPE === 'idcard' ? '' : 'passport',
              email: this.user.profile.EMAIL,
              request_number: ""
            })
          }
        }
        
        // ล้างข้อมูลใน store เมื่อกดยืนยันสำเร็จ
        this.$store.dispatch('consent/setConsentList', [])
        
        this.loading = false
        this.$router.push('/home')
      } catch (error) {
        this.loading = false
        console.log('accept consent bundle error', error)
      }
    },
    update_selection(key, status) {
      this.$store.dispatch('consent/updateSelection', { key, status })
    },
    close_app() {
      if (window.liff) {
        window.liff.closeWindow()
      } else {
        // Fallback for browser testing
        alert('แอปพลิเคชันกำลังถูกปิด (Close Window)')
      }
    }
  },
  mounted() {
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
  width: 84px;
  height: 84px;
  border-radius: 50%;
  position: absolute;
  top: -60px;
}
.warpper-content {
  padding-top: 15px;
  width: 100%;
}
img {
  width: 100%;
}
.consent-title-small {
  font-weight: 700;
  font-size: 16px;
  color: #000;
  text-align: left;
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
  pointer-events: none; /* ล็อคไว้ไม่ให้กดซ้ำในหน้า bundle */
}
.btn-status-active-decline {
  background-color: #FF8A80 !important;
  color: #FFF !important;
  border-radius: 20px;
  text-transform: none;
  pointer-events: none;
}
.btn-next {
  background-color: #000000 !important;
  min-width: 262px !important;
  height: 50px !important;
  border-radius: 55px;
  color: #ffffff !important;
}
.btn-close {
  background-color: #000000 !important;
  min-width: 262px !important;
  height: 50px !important;
  border-radius: 55px;
  color: #ffffff !important;
}
</style>
