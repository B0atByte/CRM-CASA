<template>
  <div v-if="loading">
    <Loading />
  </div>
  <div v-else>
    <div class="pa-5">
      <div class="w-100 d-inline-flex justify-center">
        <div class="d-flex align-end" style="position: absolute; left: 10px">
          <v-btn icon white @click="$router.push('/profile')"><v-icon large>mdi-chevron-left</v-icon></v-btn>
        </div>
        <div class="d-flex mt-2" style="position:relative">
          <span style="font-weight:bold; font-size: 16px; ">Privilege Card</span>
        </div>
        <div class="d-flex mt-1">
        </div>
      </div>
    </div>
    <div class="warpper">
    
    <div class="warpper-content">
      <div class="warpper-content-header mb-3">
        <div
          class="flip-card"
          :class="{ flipped: isFlipped }"
          @click="isFlipped = !isFlipped"
        >
          <div class="flip-card-inner">
            <!-- FRONT: card art + QR (scannable side) -->
            <div class="flip-card-face flip-card-front">
              <img
                :src="`${url_pool}/vip/${card?.CARD?.CARD_FRONT_IMAGE}`"
                alt="หน้าบัตร"
                class="flip-card-img"
                crossorigin="anonymous"
              />
              <div v-if="card && card.CARD_CODE" class="flip-qr">
                <qrcode-vue :value="`${card.CARD_CODE}`" :size="90" level="M"></qrcode-vue>
              </div>
            </div>
            <!-- BACK: other side of the card -->
            <div class="flip-card-face flip-card-back">
              <img
                :src="`${url_pool}/vip/${card?.CARD?.CARD_BACK_IMAGE}`"
                alt="หลังบัตร"
                class="flip-card-img"
                crossorigin="anonymous"
              />
            </div>
          </div>
        </div>
        <div class="flip-hint">
          <v-icon small color="#9ca3af">mdi-gesture-tap</v-icon>
          แตะที่บัตรเพื่อพลิกดูอีกด้าน
        </div>
      </div>
      <div class="warpper-content-detail">
        <div class="mb-3">
          <v-divider style="padding: 0 18px"></v-divider>
        </div>
        <div class="mb-3">
          <span class="d-block mb-3" style="font-size:20px; font-weight:bold">{{ card?.CARD?.CARD_NAME_TH }}</span>
          <span v-html="card?.CARD?.CARD_DESC_TH ? card?.CARD?.CARD_DESC_TH : ''"></span>
        </div>
        <!-- <div class="mb-3">
          <v-divider style="padding: 0 18px"></v-divider>
        </div> -->
      </div>
    </div>
  </div>
</div>
  
</template>

<script>
import { mapState, mapActions } from "vuex";
import Loading from '~/components/Loading.vue';
export default {
  layout: "card",
  components: {
    Loading
  },
  data() {
    return {
      url_pool : '',
      card: null,
      loading : false,
      isFlipped: false,
    };
  },
  computed: {
    ...mapState(["user"])
  },
  methods: {
    async initial() {
      let res = await this.$axios.get(`/card/detail/${this.$route.params.id}`);
      console.log('initial get_card_detail');
      console.log(res.data.data);
      console.log('initial get_card_detail');
      this.card = res.data.data
    }
  },
  async mounted() {
    this.loading = true
    this.initial()
    this.url_pool=process.env.API_URL_POOL
    console.log(process.env.API_URL_POOL);
    this.loading = false
  }
}
</script>

<style scoped>
.warpper {
  position: relative;
  background-color: #ffffff;
  min-height: calc(100vh - 136px);
  border-radius: 32px 32px 0px 0px;
  /* padding: 0px 18px; */
  display: flex;
  justify-content: center;
}
.warpper-profile {
  position: absolute;
  top: -70px;
  display: flex;
  width: 100%;
  padding: 0 18px;
}
.warpper-image-profile {
  width: 60px;
  height: 60px;
  align-self: center;
  border-radius: 60px;
  overflow: hidden;
}
.warpper-text-header {
  padding: 0 18px;
  align-content: center;
}
.text-header-profile {
  display: block;
  font-weight: 400;
  font-size: 15px;
}
.text-header-description {
  display: block;
  font-weight: 700;
  font-size: 18px;
}
.warpper-logo {
  width: 50px;
  height: 62px;
  border-radius: 50%;
  position: absolute;
  top: -56px;
  right: 22px;
}
.warpper-content {
  padding-top: 35px;
  width: 100%;
}
img {
  width: 100%;
}
.warpper-content-header {
  display: flex;
  flex-direction: column;
  padding: 0 18px;
  position: relative;
}
/* ---- 3D flip card (front art + QR  <->  back art) ---- */
.flip-card {
  width: 100%;
  cursor: pointer;
  perspective: 1200px;
  -webkit-perspective: 1200px;
}
.flip-card-inner {
  position: relative;
  width: 100%;
  transform-style: preserve-3d;
  -webkit-transform-style: preserve-3d;
  transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
  will-change: transform;
}
.flip-card.flipped .flip-card-inner {
  transform: rotateY(180deg);
}
.flip-card-face {
  width: 100%;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.flip-card-front {
  position: relative;
}
.flip-card-back {
  position: absolute;
  top: 0;
  left: 0;
  transform: rotateY(180deg);
}
.flip-card-img {
  display: block;
  width: 100%;
  border-radius: 16px;
}
.flip-qr {
  position: absolute;
  left: 6%;
  bottom: 8%;
  background: #fff;
  padding: 5px;
  border-radius: 6px;
  display: flex;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.12);
}
.flip-qr canvas,
.flip-qr img {
  display: block;
}
.flip-hint {
  text-align: center;
  color: #9ca3af;
  font-size: 12px;
  margin-top: 12px;
}
@media (prefers-reduced-motion: reduce) {
  .flip-card-inner {
    transition: none;
  }
}
.text-content-header-profile {
  display: block;
  font-weight: 700;
  font-size: 18px;
}
.text-content-header-description {
  display: block;
  font-weight: 400;
  font-size: 12px;
}
.warpper-content-detail {
  padding: 18px;
  overflow: scroll;
  height: calc(100vh - 382px);
}
.warpper-content-wallet {
  background-color: #D9D9D9;
  height: 48px;
  width: 100%;
  border-radius: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.content-wallet {
  display: flex;
  align-items: center;
}
.content-profile {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
.text-wallet {
  font-size: 16px;
  font-weight: 400;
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
  font-size: 16px;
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
.btn-logout {
  background-color: #ffffff !important;
  border: 1px solid #d9d9d9;
  min-width: 262px !important;
  height: 50px !important;
  border-radius: 55px;
  color: #262626 !important;
}
.px-18 {
  padding: 0 18px;
}
</style>