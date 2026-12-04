<template>
  <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 100vh">
    <Loading />
  </div>
  <div v-else class="warpper">
    <div class="w-100 d-inline-flex justify-center">
      <div class="d-flex align-end" style="position: absolute; left: 10px">
        <v-btn icon white @click="$router.push('/home')"><v-icon large>mdi-chevron-left</v-icon></v-btn>
      </div>
    </div>
    <div class="d-flex flex-column justify-center align-center">
      <div class="warpper-image-logo mb-5">
        <img 
          :src="require('~/assets/images/logo-jpoint.png')"
          alt=""
        />
      </div>
      <div class="mb-10" style="font-size: 18px; font-weight: bold;">
          เชื่อมต่อ J POINT
      </div>
      <div class="text-center">
          เชื่อมต่อ J Point เพื่อแลกรับของรางวัลต่างๆ ได้ที่ร้านค้าหรือพาร์ทเนอร์ของเรา
      </div>
    </div>
    <div class="w-100">
      <v-form ref="register" @submit.prevent="connect_jpoint">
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
                {{ group.display_name }}
              </div>
            </template>
          </v-checkbox>
        </div>
        <div class="text-center mt-5">
          <v-btn :loading="loading_button" :disabled="!is_all_checked" class="text-center btn-next" type="submit">ถัดไป</v-btn>
        </div>
      </v-form>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";
import Loading from '~/components/Loading.vue';

export default {
  layout: "jpoint",
  components: {
    Loading
  },
  data() {
    return {
      loading: false,
      loading_button: false,
      consent_content: []
    }
  },
  computed: {
    ...mapState(["user"]),
    bundle_selections() {
      return this.$store.state.consent.bundle_selections
    },
    is_all_checked() {
      if (this.consent_content.length === 0) return true
      return this.consent_content.every(item => this.bundle_selections[item.consent_key] === 'accept')
    },
    grouped_consents() {
      const groups = {}
      this.consent_content.forEach(item => {
        if (!groups[item.bundle_name]) {
          groups[item.bundle_name] = {
            bundle_name: item.bundle_name,
            display_name: 'ฉันต้องการสมัครสมาชิก J Point เพื่อสะสมคะแนน และแลกสิทธิประโยชน์ต่างๆ จากบริษัทในเครือเจมาร์ท บริษัทย่อย และพันธมิตรทางธุรกิจ อ่านข้อตกลงและเงื่อนไข และ นโยบายความเป็นส่วนตัว บริษัท เจ อีลิท จำกัด',
            items: []
          }
        }
        groups[item.bundle_name].items.push(item)
      })
      return Object.values(groups)
    }
  },
  methods: {
    ...mapActions("user", ["set_connect_jpoint", "set_result_connect_jpoint", "set_try_connect"]),
    async connect_jpoint() {
      try {
        this.loading_button = true
        let request = {
          id_type : this.user.profile.ID_TYPE,
          phone_number : this.user.profile.MOBILE_NO,
          id_card : this.user.profile.ID_CARD,
          passport : this.user.profile.PASSPORT_NO
        }

        let res = await this.$axios.post(`/auth/connect_jpoint`, request) 
        this.loading_button = false

        if (res.data.status) {
          this.set_try_connect(true)
          this.set_connect_jpoint(true)
          this.set_result_connect_jpoint(true)
          return this.$router.push('/home')
        } else {
          this.set_try_connect(true)
          this.set_connect_jpoint(true)
          this.set_result_connect_jpoint(false)
          return this.$router.push('/home')
        }
      } catch (error) {
        this.loading_button = false
        console.log('connect_jpoint error', error)
      }
    },
    async initial_data() {
      try {
        this.loading = true
        let res = await this.$axios.post(`${process.env.API_URL}/consent/get_consent_v2`, {
          subject: this.user.profile.MOBILE_NO,
          consent: "JPOINT_BUNDLE"
        })
        if (res.data.data && res.data.data.length > 0) {
          this.consent_content = res.data.data.map(item => ({ ...item, bundle_name: "JPOINT_BUNDLE" }))
        }
        this.loading = false
      } catch (error) {
        this.loading = false
        console.log('jpoint consent error', error)
      }
    },
    is_group_accepted(group) {
      return group.items.every(item => this.bundle_selections[item.consent_key] === 'accept')
    },
    read_more_group(group) {
      this.$router.push({ 
        path: `/consent/${group.bundle_name}`, 
        query: { from: 'jpoint' } 
      })
    }
  },
  mounted() {
    this.initial_data();
  }
}
</script>

<style scoped>
.warpper {
  position: relative;
  min-height: calc(100vh);
  background-color: #ffffff;
  padding: 18px;
  display: flex;
  justify-content: space-between;
  flex-direction: column;
  align-items: center;
}
.warpper-image-logo {
  width: 100px;
  height: 100px;
  align-self: center;
  overflow: hidden;
}
img {
  width: 100%;
}
.btn-next {
  background-color: #000000 !important;
  min-width: 262px !important;
  height: 50px !important;
  border-radius: 55px;
  color: #ffffff !important;
}
</style>