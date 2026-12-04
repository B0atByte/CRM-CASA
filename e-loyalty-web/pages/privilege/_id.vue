<template>
  <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 100vh">
    <Loading />
  </div>
  <div v-else class="content">
    <div @click="$router.push('/privilege')" class="icon-back">
      <v-icon style="color:#fff;">mdi-keyboard-backspace</v-icon>
    </div>
    <div class="warpper-image">
      <!-- <v-img
        :src="require(`~/assets/images/mock/product.png`)"
      /> -->
      <img
        :src="`${url_pool}/images/${data?.COUPON_IMAGE}`"
        crossorigin="anonymous"
        class="w-100"
      />
    </div>
    <div class="warpper-content pa-5">
      <div>
        <span class="text-title">{{ data?.COUPON_NAME_TH }}</span>
      </div>
      <v-divider class="my-3"></v-divider>
      <v-row>
        <v-col>
          <span class="text-condition mb-2">แลกได้ถึง</span>
          <span class="text-condition mb-2">{{ $helpers.thai_date(new Date(data?.COUPON_END_DATE)) }}</span>
        </v-col>
        <v-col>
          <span class="text-condition mb-2">ใช้คะแนน</span>
          <span class="text-condition mb-2">{{ data?.COUPON_USE_POINT === 0 ? 'ฟรี' : `${$helpers.currency_Format(data?.COUPON_USE_POINT, false)}` }} คะแนน</span>
        </v-col>
      </v-row>
    </div>
    <div class="warpper-content-detail mb-5">
      <v-tabs
        v-model="tab"
        color="basil"
        grow
      >
        <v-tabs-slider color="#AEDC91" style="border:5px;"></v-tabs-slider>
        <v-tab
          v-for="item in tab_items"
          :key="item.id"
        >
          {{ item }}
        </v-tab>
      </v-tabs>
      <v-tabs-items v-model="tab">
        <v-tab-item v-for="item in tab_items" :key="item.id">
          <div v-if="tab===0" class="pa-5">
            <span class="mb-3" style="display:block;" v-html="data?.COUPON_DESC_TH"></span>
            <span v-if="data?.FLG_FULL" class="mb-3 text-center" style="display:block; color:#ff0000; font-weight: bold;">สิทธิ์เต็ม</span>
            <span v-if="data?.COUPON_USE_POINT > 0 && !user.connect_jpoint" class="mb-3 text-center" style="display:block; color:#ff0000; font-weight: bold;">กรุณาเชื่อมต่อ J Point</span>
            <!-- <span v-if="data?.COUPON_USE_POINT > 0 && user.connect_jpoint && data?.COUPON_USE_POINT > user?.point_amount" class="mb-3 text-center" style="display:block; color:#ff0000; font-weight: bold;">คะแนนไม่พอ</span> -->
            <span v-if="(data?.COUPON_REDEEM_LIMIT_TYPE ==='limit' && data?.COUPON_REDEEM_LIMIT <= coupon_available)" class="mb-3" style="display:block;">ท่านเคยรับสิทธิ์ไปแล้ว</span>
          </div>
          <div v-if="tab===1" class="pa-5">
            <!-- <span class="mb-3" style="display:block;">{{ data?.COUPON_REMARK ? data?.COUPON_REMARK : '-' }}</span> -->
            <span class="mb-3" style="display:block;" v-html="data?.COUPON_REMARK"></span>
          </div>
        </v-tab-item>
      </v-tabs-items>
    </div>
    <div class="d-flex justify-center align-center">
      <div v-if="data?.COUPON_USE_POINT === 0" class="w-100 text-center">
        <v-btn 
          @click="show = !show" 
          style="background-color: #000; border-radius: 50px; height:69px; width: 80%; color: #fff;"
          :disabled="data?.FLG_FULL || new Date().getTime() > new Date(data?.COUPON_END_DATE).getTime() || data?.COUPON_USE_POINT > this.user?.point_amount || (data?.COUPON_REDEEM_LIMIT_TYPE ==='limit' && data?.COUPON_REDEEM_LIMIT <= coupon_available) || data?.DISABLE"
        >แลกคูปอง</v-btn>
      </div>
      <div v-else class="w-100 text-center">
        <v-btn 
          @click="show = !show" 
          style="background-color: #000; border-radius: 50px; height:69px; width: 80%; color: #fff;"
          :disabled="data?.FLG_FULL || new Date().getTime() > new Date(data?.COUPON_END_DATE).getTime() || data?.COUPON_USE_POINT > this.user?.point_amount || (data?.COUPON_REDEEM_LIMIT_TYPE ==='limit' && data?.COUPON_REDEEM_LIMIT <= coupon_available) || data?.DISABLE"
        >แลกคูปอง</v-btn>
      </div>
    </div>
    <div v-if="show" class="custom-warpper-dialog">
      <div class="custom-content-dialog d-flex flex-column justify-space-between align-center">
        <div class="d-flex flex-column align-center">
          <div style="width:80px" class="">
            <img src="~/assets/images/coupon/icon_confirm_redeem.svg" class="w-100" alt="">
          </div>
          <span class="dialog-title">ยืนยันการแลกคูปอง</span>
        </div>
        <div class="w-100 dialog-confirm-content d-flex justify-space-between">
          <div class="pa-3 align-content-center">
            ใช้คะแนน
          </div>
          <div class="pa-3 align-content-center">
            {{ data?.COUPON_USE_POINT }} คะแนน
          </div>
        </div>
        <div class="w-100">
          <v-row>
            <v-col>
              <v-btn class="dialog-btn btn-cancel w-100" @click="show = !show">ยกเลิก</v-btn>
            </v-col>
            <v-col>
              <v-btn class="dialog-btn btn-submit w-100" :loading="loading_btn" @click="onSubmit()">ยืนยัน</v-btn>
            </v-col>
          </v-row>
        </div>
      </div>
    </div>
    <div v-if="success" class="custom-warpper-dialog">
      <div class="custom-content-dialog d-flex flex-column justify-space-between align-center">
        <div class="d-flex flex-column align-center">
          <div style="width:80px" class="">
            <img src="~/assets/images/coupon/icon_coupon_success.svg" class="w-100" alt="">
          </div>
          <span class="dialog-title">แลกคูปองสำเร็จ</span>
        </div>
        <div class="w-100">
          <v-btn class="dialog-success-btn btn-cancel w-100" @click="$router.push({ path: `/redeem/${coupon?.COUPON_CODE}`, query: { type : 'use' }})">ใช้คูปอง</v-btn>
        </div>
        <div class="w-100">
        <v-btn class="dialog-success-btn btn-submit w-100" @click="$router.push('/coupon')">ดูคูปองของฉัน</v-btn>
        </div>
      </div>
    </div>
    <div v-if="error_redeem" class="custom-warpper-dialog">
      <div class="custom-content-dialog d-flex flex-column justify-space-between align-center">
        <div class="d-flex flex-column align-center">
          <div style="width:100px" class="my-5">
            <img src="~/assets/images/coupon/icon_coupon_error.svg" class="w-100" alt="">
          </div>
          <span class="dialog-title mb-3">{{ message_dialog }}</span>
          <span class="dialog-descrition">ดูสิทธิพิเศษอื่นๆ</span>
        </div>
        <div class="w-100">
        <v-btn class="dialog-success-btn btn-cancel w-100" @click="$router.push('/privilege')">ดูสิทธิพิเศษ</v-btn>
        </div>
      </div>
    </div>
    <div v-if="error_not_enough" class="custom-warpper-dialog">
      <div class="custom-content-dialog d-flex flex-column justify-space-between align-center">
        <div class="d-flex flex-column align-center">
          <div style="width:100px" class="my-5">
            <img src="~/assets/images/coupon/icon_coupon_error.svg" class="w-100" alt="">
          </div>
          <span class="dialog-title mb-3">แลกคูปองไม่สำเร็จ</span>
          <span class="dialog-descrition">point ของท่านไม่เพียงพอ</span>
          <span class="dialog-descrition">ดูสิทธิพิเศษอื่นๆ</span>
        </div>
        <div class="w-100">
        <v-btn class="dialog-success-btn btn-cancel w-100" @click="$router.push('/privilege')">ดูสิทธิพิเศษ</v-btn>
        </div>
      </div>
    </div>
    <div v-if="error_expire" class="custom-warpper-dialog">
      <div class="custom-content-dialog d-flex flex-column justify-space-between align-center">
        <div class="d-flex flex-column align-center">
          <div style="width:100px" class="my-5">
            <img src="~/assets/images/coupon/icon_coupon_error.svg" class="w-100" alt="">
          </div>
          <span class="dialog-title mb-3">แลกคูปองไม่สำเร็จ</span>
          <span class="dialog-descrition">คูปองนี้ได้หมดอายุแล้ว</span>
          <span class="dialog-descrition">ดูสิทธิพิเศษอื่นๆ</span>
        </div>
        <div class="w-100">
        <v-btn class="dialog-success-btn btn-cancel w-100" @click="$router.push('/privilege')">ดูสิทธิพิเศษ</v-btn>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";
import Loading from '~/components/Loading.vue';
export default {
  components: {
    Loading
  },
  layout: "coupon_item",
  data() {
    return {
      loading: false,
      tab: null,
      tab_items: ['รายละเอียด','เงื่อนไข'],
      show: false,
      success: false,
      use: false,
      positions: {
        clientX: undefined,
        clientY: undefined,
        movementX: 0,
        movementY: 0
      },
      confirm_used_coupon : false,
      used : false,
      data : null,
      options: { 
        lineColor: '#0275d8', 
        text: 'none', 
        height: 10, 
        width: 100,
        displayValue: false
      },
      url_pool:'',
      error_redeem: false,
      error_expire: false,
      error_not_enough: false,
      timeLeft: 900,
      coupon : null,
      point_amount : 0,
      coupon_available : 0,
      loading_btn : false,
      message_dialog : ''
    }
  },
  computed: {
    ...mapState(["user"])
  },
  methods: {
    onRedeem () {
      this.show = true
    },
    async onSubmit () {
      try {
        this.loading_btn = true
        let res = await this.$axios.post(`/coupon/redeem`,{
          id: this.$route.params.id,
        });
        this.loading_btn = false
        console.log('asdfasdf',res);
        console.log('initial onSubmit');
        console.log(res.data.data);
        console.log('initial onSubmit');
        if (res.data.status && res.data.status_code === 200) {
          this.show = false 
          this.success = true
          this.coupon = res.data.data
        } else if (!res.data.status && res.data.status_code === 40010) {
          this.error_expire = true
        } else if (!res.data.status && res.data.status_code === 40020) {
          this.error_not_enough = true
        } else if (!res.data.status && res.data.status_code === 40030) {
          this.error_redeem = true
          this.message_dialog = 'ขออภัย สิทธิ์คูปองนี้ถูกใช้งานครบแล้ว'
        } else {
          this.error_redeem = true
          this.message_dialog = 'สิทธิ์เต็ม รอครั้งต่อไปนะ'
        }
      } catch (error) {

        this.loading_btn = false
        this.error_redeem = true
        this.message_dialog = 'เกิดข้อผิดพลาดกรุณาลองใหม่อีกครั้ง'
        console.log('error',error);
      }
    },
    onUse () {
      this.success = false 
      this.use = true
    },
    slide () {
      
    },
    dragMouseDown: function (event) {
      console.log(event);
      event.preventDefault()
      // get the mouse cursor position at startup:
      this.positions.clientX = event.clientX
      // this.positions.clientY = event.clientY
      document.onmousemove = this.elementDrag
      document.onmouseup = this.closeDragElement
    },
    elementDrag: function (event) {
      event.preventDefault()
      console.log('elementDrag');
      this.positions.movementX = this.positions.clientX - event.clientX
      this.positions.clientX = event.clientX
      if (this.positions.clientX >= 377) {
        this.usedCoupon()
      }
      this.$refs.draggableContainer.style.left = (this.$refs.draggableContainer.offsetLeft - this.positions.movementX) + 'px'
      console.log(parseInt(this.$refs.draggableContainer.style.left));
      if (parseInt(this.$refs.draggableContainer.style.left) >= -19){
        console.log('break');
        this.closeDragElement ()
        return
      }
    },
    closeDragElement () {
      document.onmouseup = null
      document.onmousemove = null
      this.on_used_coupon()
    },
    dragPointerDown: function (event) {
      console.log('dragPointerDown',event);
      event.preventDefault()
      // get the mouse cursor position at startup:
      this.positions.clientX = event.clientX
      // this.positions.clientY = event.clientY
      document.onpointermove = this.elementDragPointer
      document.onpointerup = this.closeDragElementPointer
    },
    elementDragPointer: function (event) {
      event.preventDefault()
      console.log(this.positions.clientX);
      // this.positions.movementX = this.positions.clientX - event.clientX
      // this.positions.clientX = event.clientX


      console.log('this.$refs.draggableContainer.offsetLeft',this.$refs.draggableContainer.offsetLeft);
      // this.$refs.draggableContainer.style.left = (this.$refs.draggableContainer.offsetLeft - this.positions.movementX) + 'px'
      this.$refs.draggableContainer.style.transition = 'all 0.9s ease'
      this.$refs.draggableContainer.style.left = -19+'px'
      console.log(parseInt(this.$refs.draggableContainer.style.left));
      if (parseInt(this.$refs.draggableContainer.style.left) >= -19){
        this.usedCoupon()
        this.closeDragElementPointer ()
        return
      }
    },
    closeDragElementPointer () {
      console.log('closeDragElementPointer');
      document.onpointerup = null
      document.onpointermove = null
    },
    usedCoupon () {
      document.getElementsByClassName('custom-content-dialog-use')[0].style.height='600px'
      this.confirm_used_coupon = true
    },
    async confirmUsed () {
      this.use = false
      this.used = true
      if (process.client) {
        this.startCountdown();
      }
    },
    async initial() {
      try {
        let res = await this.$axios.get(`/coupon/detail/${this.$route.params.id}`);
        let data = res.data.data
        console.log('initial get_coupon detail');
        console.log(data);
        console.log('initial get_coupon detail');
        if (data.COUPON_REDEEM_LIMIT_TYPE ==='limit') {
          await this.check_own_coupon_available()
        }
        this.data = data

      } catch (error) {
        console.log('inital error',error);
      }
    },
    async on_used_coupon() {
      try {
        let res = await this.$axios.post(`/coupon/used`, {
          id : this.$route.params.id
        });
        console.log('initial coupon used');
        console.log(res.data.data);
        console.log('initial coupon used');
        // this.data = res.data.data
        // this.data.map
      } catch (error) {
        console.log('inital error',error);
      }
    },
    startCountdown() {
      this.interval = setInterval(() => {
          if (this.timeLeft > 0) {
              this.timeLeft--;
          }
      }, 1000);
    },
    async check_own_coupon_available() {
      try {
        let res = await this.$axios.get(`/coupon/get_my_coupon_by_id/${this.$route.params.id}`);
        let data = res.data.data
        console.log('initial check_own_coupon_available');
        console.log(data);
        console.log('initial check_own_coupon_available');
        this.coupon_available = data.length
      } catch (error) {
        
      }
      // this.coupon_available
    }
  },
  updated() {
    // console.log(window.navigator.userAgentData);
    if (document.getElementById('slide')) {
      document.getElementById('slide').addEventListener('pointerdown', this.dragPointerDown, false)
    }
  },
  computed: {
    ...mapState(["user"]),
    minutes() {
        return String(Math.floor(this.timeLeft / 60)).padStart(2, '0');
    },
    seconds() {
        return String(this.timeLeft % 60).padStart(2, '0');
    }
  },
  async mounted () {
    console.log(this.$route.params.id);
    this.loading = true
    await this.initial()
    let type = this.$route.query.type
    if (type ==='used') {
      this.use = true
    } 
    if (type ==='use') {
      this.show = true
    }
    this.url_pool=process.env.API_URL_POOL
    this.loading = false
  }
}
</script>

<style scoped>
.content {
  height: 100vh;
  position: relative;
  background-color: #fff;
}

.warpper-image {
  height: 250px;
  width: 100%;
  overflow: hidden;
}
.warpper-content{
  background-color: #fff;
}
.text-title {
  font-size: 18px;
  display: block;
  font-weight: 700;
}
.text-condition {
  font-size: 14px;
  font-weight: 400;
  display: block;
}

.custom-warpper-dialog {
  height: 100%;
  width: 100%;
  position: absolute;
  background-color: rgba(0, 0, 0, 0.2);
  z-index: 100;
  top: 0;
  transition: ease-in;
}
.custom-content-dialog {
  transition: all 0.9s ease;
  height: 293px;
  background-color: rgb(255, 255, 255);
  bottom: 0px;
  position: fixed;
  overflow-y: scroll;
  width: 100%;
  border-radius: 60px 60px 0px 0px;
  padding: 15px;
}
.custom-content-dialog-use {
  transition: all 0.9s ease;
  height: 470px;
  background-color: rgb(255, 255, 255);
  bottom: 0px;
  position: fixed;
  overflow-y: scroll;
  width: 100%;
  border-radius: 60px 60px 0px 0px;
  padding: 15px;
}
.custom-content-dialog-used {
  transition: all 0.9s ease;
  height: 600px;
  background-color: rgb(255, 255, 255);
  bottom: 0px;
  position: fixed;
  overflow-y: scroll;
  width: 100%;
  border-radius: 60px 60px 0px 0px;
  padding: 15px;
}
.dialog-title {
  display: block;
  font-weight: 700;
  font-size: 18px;
}
.dialog-descrition {
  display: block;
  font-weight: 400;
  font-size: 14px;
}
.dialog-btn {
  width: 100%;
  height: 55px !important;
  border-radius: 50px;
  box-shadow: none;
}
.dialog-confirm-content {
  background-color: #F5F5F5;
  height: 61px;
  border-radius: 8px;
  margin-bottom: 10px;
}
.btn-submit {
  color: #ffffff !important;
  background-color: #000000 !important;
}
.btn-cancel {
  border: 1px solid #D9D9D9;
  color: #000000 !important;
  background-color: #ffffff !important;
}
.dialog-success-btn {
  width: 100% !important;
  height: 69px !important;
  border-radius: 50px;
  box-shadow: none;
}
.text-dialog-use {
  font-size: 14px;
  font-weight: 400;
  display: block;
}
.text-dialog-use-danger {
  color: #FF354E
}
.text-dialog-used-success {
  color: #AEDC91
}

.time-warpper {
  background-color: #F5F5F5;
  padding: 4px 8px;
  border-radius: 6px;
}
.warpper-close-btn {
  position: absolute;
  top: 20px;
  right: 30px;
}

.warpper-code {
  width: 100%;
  background-color: #F5F5F5;
  padding: 8px 24px;
  border-radius: 8px;
  height: 60px;
  display: flex;
  align-items: center;
}
.icon-back {
  position: absolute;
  top: 10px;
  width: 36px;
  height: 36px;
  left: 10px;
  z-index: 100;
  border-radius: 50px;
  background-color: #262626;
  display: flex;
  align-content: center;
  justify-content: center;
}


/* sdfsdf */
.slider-wrapper {
  position: relative;
  left: 50%;
  margin-left: -140px;
  background: #F5F5F5;
  /* background-image: url("~/assets/images/coupon/bg_slide.png"); */
  /*background-image: -webkit-gradient(linear, 0% 0%, 0% 100%, from(#507348), to(#5b8052));
  background-image: -webkit-linear-gradient(top, #507348, #5b8052); 
  background-image:    -moz-linear-gradient(top, #507348, #5b8052);
  background-image:     -ms-linear-gradient(top, #507348, #5b8052);
  background-image:      -o-linear-gradient(top, #507348, #5b8052);*/
  border-radius: 999px;
}

.slider-shape {
  position: relative;
  width: 280px;
  height: 60px;
  border-radius: 999px;
  overflow: hidden;  
  /*box-shadow: inset 0 2px 11px rgba(0, 0, 0, 0.5), inset 0 -1px 1px rgba(255, 255, 255, 0.55);*/
}


.open {
  display: block;
  left: 65px;
  width: 150px;
  height: 60px;
  color: #000;
  text-transform: uppercase;
}

.close {
  display: block;
  left: 0;
  margin-left: -120px;
  height: 60px;
  color: rgba(255, 255, 255, 0.5);
  text-align: center;
  text-transform: uppercase;
}

.slider-circle {
  height: 60px;
  width: 300px;
  /* background: #5b8052; */
  background-image: url("~/assets/images/coupon/slider.png");
  border-radius: 60px;
  /*box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.6), inset 0 -1px 1px rgba(255, 255, 255, 0.7);*/
  cursor: move;
}

.closed {
  position: absolute;
  left: -240px;
}

.opened {
  left: 230px; 

}
</style>