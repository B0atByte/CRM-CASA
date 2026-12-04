<template>
  <div  class="content">
    <div @click="$router.push('/privilege')" class="icon-back">
      <v-icon style="color:#fff;">mdi-keyboard-backspace</v-icon>
    </div>
    <div class="warpper-image">
      <!-- <v-img
        :src="require(`~/assets/images/mock/product.png`)"
      /> -->
      <img
        :src="`${url_pool}/images/${data?.COUPON.COUPON_IMAGE}`"
        crossorigin="anonymous"
        class="w-100"
      />
    </div>
    <div class="warpper-content pa-5">
      <div>
        <span class="text-title">{{ data?.COUPON.COUPON_NAME_TH }}</span>
      </div>
      <v-divider class="my-3"></v-divider>
      <v-row>
        <v-col>
          <span class="text-condition mb-2">แลกได้ถึง</span>
          <span class="text-condition mb-2">{{ $helpers.thai_date(new Date(data?.COUPON.COUPON_END_DATE)) }}</span>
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
            <span class="mb-3" style="display:block;" v-html="data?.COUPON.COUPON_DESC_TH"></span>
          </div>
          <div v-if="tab===1" class="pa-5">
            <!-- <span class="mb-3" style="display:block;">{{ data?.COUPON.COUPON_REMARK ? data?.COUPON.COUPON_REMARK : '-' }}</span> -->
            <span class="mb-3" style="display:block;" v-html="data?.COUPON_REMARK"></span>
          </div>
        </v-tab-item>
      </v-tabs-items>
    </div>
    <!-- <div class="d-flex justify-center align-center">
      <v-btn @click="$router.push({ path: `/privilege/${data?.COUPON_ID}`, query: { type : 'use' }})" style="background-color: #000; border-radius: 50px; height:69px; width: 80%; color: #fff; font-size">รายละเอียด</v-btn>
    </div> -->
    <div v-if="use" class="custom-warpper-dialog">
      <div class="custom-content-dialog-use d-flex flex-column justify-space-between align-center">
        <div @click="$router.push('/coupon')" class="warpper-close-btn">
          <v-icon>mdi-close</v-icon>
        </div>
        <div class="d-flex flex-column align-center">
          <div style="width:42px" class="">
            <img src="~/assets/images/coupon/icon_confirm_redeem.svg" class="w-100" alt="">
          </div>
          <span class="dialog-title">{{ data?.COUPON.COUPON_NAME_TH }}</span>
        </div>
        <div>
          <div class="slider-wrapper">
            <div class="slider-shape">
              
              <div style="width: 100%; height: 100%; position: absolute; display: flex; justify-content: center; align-items: center; ">
                <span >สไลด์เพื่อเปิดใช้งานคูปอง</span>
              </div>
              <div 
                ref="draggableContainer"
                id="slide" 
                class="slider-circle closed" 
              >
              </div>
                <!-- <span class="open">สไลด์เพื่อเปิดใช้งานคูปอง</span> -->
            </div>  
          </div>
        </div>
        <div>
          <!-- <span class="text-dialog-use text-center mb-3">หมดอายุภายใน {{ $helpers.thai_date(data?.COUPON.COUPON_END_DATE) }}</span> -->
          <span class="text-dialog-use text-dialog-use-danger text-center">สิทธิมีอายุ 15 นาที หลังจากเปิดใช้งานแล้ว</span>
        </div>
        <div class="warpper-content-detail mb-5 w-100">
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
                <span class="mb-3" style="display:block;" v-html="data?.COUPON.COUPON_DESC_TH"></span>
              </div>
              <div v-if="tab===1" class="pa-5">
                <!-- <span class="mb-3" style="display:block;">{{ data?.COUPON.COUPON_REMARK ? data?.COUPON.COUPON_REMARK : '-' }}</span> -->
                <span class="mb-3" style="display:block;" v-html="data?.COUPON.COUPON_REMARK"></span>
              </div>
            </v-tab-item>
          </v-tabs-items>
        </div>
        <div class="w-100" v-if="confirm_used_coupon">
          <v-row>
            <v-col>
              <v-btn class="dialog-btn btn-cancel w-100" @click="$router.push('/coupon')">ยกเลิก</v-btn>
            </v-col>
            <v-col>
              <v-btn class="dialog-btn btn-submit w-100" @click="confirmUsed()">ยืนยัน</v-btn>
            </v-col>
          </v-row>
        </div>
      </div>
    </div>

    <div v-if="used" class="custom-warpper-dialog">
      <div class="custom-content-dialog-use d-flex flex-column justify-space-between align-center">
        <div @click="$router.push('/coupon')" class="warpper-close-btn">
          <v-icon>mdi-close</v-icon>
        </div>
        <div class="d-flex flex-column align-center">
          <span class="dialog-title">{{ data?.COUPON.COUPON_NAME_TH }}</span>
        </div>
        <div>
          
          <div v-if="timeLeft > 0">
            <span class="text-dialog-use text-center mb-3" style="font-weight:500; color: #AEDC91; ">สามารถใช้โค้ดได้ภายใน</span>
            <div class="d-flex justify-center">
              <div class="time-warpper me-1">{{minutes}}</div> 
              :
              <div class="time-warpper ms-1">{{seconds}}</div>
            </div>
          </div>
          <div v-else>
            <span class="text-dialog-use text-center mb-3" style="font-weight:500; color: #AEDC91; ">วันที่ใช้งานคูปอง</span>
            {{ $helpers.thai_datetime(new Date(data?.USED_DATE)) }} น.
          </div>
        </div>
        <div class="w-100">
          <v-divider class="my-2"></v-divider>
        </div>
        <div v-if="timeLeft > 0">
          <div class="d-flex justify-center" >
            <!-- <img src="~/assets/images/coupon/qr_code.png" class="w-100" alt=""> -->
            <qrcode-vue :value="data?.COUPON_CODE" :size="150"></qrcode-vue>
          </div>
          <div class="warpper-code mx-3">
            <v-row class="mx-2" style="height:60px; align-content:center; background-color: #F5F5F5;">
              <v-col cols="9" id="COUPON_CODE">
                {{ data?.COUPON_CODE }}
              </v-col>
              <v-col cols="3" @click="copy()">
                คัดลอก
              </v-col>
            </v-row>
          </div>
          <div class="d-flex justify-center mx-3" >
            <!-- <img src="~/assets/images/coupon/barcode.png" class="w-100" alt=""> -->
            <barcode :value="data?.COUPON_CODE" :options="options" :height="60" class="mx-2" :displayValue="false">
              barcode something went wrong
            </barcode>
          </div>
        </div>
        <div v-else class="d-flex flex-column justify-center w-100" style="height:250px;">
          <div class="mb-2" style="width:80px; height:26px; align-self: center">
            <img src="~/assets/images/coupon/icon_coupon_error.svg" class="w-100 mb-2" alt="">
          </div>
          <span class="text-dialog-use text-center">คูปองถูกใช้งานแล้ว</span>
        </div>
        <div class="warpper-content-detail mb-5 w-100">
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
                <span class="mb-3" style="display:block;" v-html="data?.COUPON.COUPON_DESC_TH"></span>
              </div>
              <div v-if="tab===1" class="pa-5">
                <!-- <span class="mb-3" style="display:block;">{{ data?.COUPON.COUPON_REMARK ? data?.COUPON.COUPON_REMARK : '-' }}</span> -->
                <span class="mb-3" style="display:block;" v-html="data?.COUPON.COUPON_REMARK"></span>
              </div>
            </v-tab-item>
          </v-tabs-items>
        </div>
      </div>
    </div>
    <div v-if="error_redeem" class="custom-warpper-dialog">
      <div class="custom-content-dialog d-flex flex-column justify-space-between align-center">
        <div class="d-flex flex-column align-center">
          <div style="width:100px" class="my-5">
            <img src="~/assets/images/coupon/icon_coupon_error.svg" class="w-100" alt="">
          </div>
          <span class="dialog-title mb-3">เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง</span>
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

export default {
  layout: "coupon_item",
  data() {
    return {
      tab: null,
      tab_items: ['รายละเอียด','เงื่อนไข'],
      show: false,
      success: false,
      use: false,
      positions: {
        clientX: undefined,
        clientX: undefined,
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
      usage_date: '',
      slide: null,
      slide_left : 0,
      current_left : 0,
      index : 0,
      posX1: 0,
      posX2: 0,
      initial_position: 0,
      final_position: 0,
      can_slide : true
    }
  },

  methods: {
    onRedeem () {
      this.show = true
    },
    async onSubmit () {
      try {
        let res = await this.$axios.post(`/coupon/redeem`,{
          id: this.$route.params.id,
        });
        console.log('asdfasdf',res);
        console.log('initial onSubmit');
        console.log(res.data.data);
        console.log('initial onSubmit');
        if (res.data.status && res.data.status_code === 200) {
          this.show = false 
          this.success = true
        } else if (!res.data.status && res.data.status_code === 40010) {
          this.error_expire = true
        } else if (!res.data.status && res.data.status_code === 40020) {
          this.error_not_enough = true
        } else {
          this.error_redeem = true
        }
      } catch (error) {
        console.log('error',error);
      }
    },
    onUse () {
      this.success = false 
      this.use = true
    },
    usedCoupon () {
      document.getElementsByClassName('custom-content-dialog-use')[0].style.height='600px'
      this.confirm_used_coupon = true
    },
    async confirmUsed () {
      try {
        let res = await this.$axios.post(`/coupon/usage`, {
          code : this.$route.params.id
        });

        console.log(res.data.data);

        if (res.data.status && res.data.status_code === 200) {
          this.use = false
          this.used = true
          if (process.client) {
            this.startCountdown();
          }
        } else {
          this.error_redeem = true
        }

        
      } catch (error) {
        console.log('inital error',error);
      }
      
    },
    async initial() {
      try {
        let res = await this.$axios.get(`/coupon/item/${this.$route.params.id}`);
        console.log('initial coupon item');
        console.log(res.data.data);
        console.log('initial coupon item');
        let data = res.data.data
        this.data = data
        console.log('data',data);
        this.usage_date = data.USED_DATE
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
    drag_start(e) {
      console.log('------------------ drag_start ------------------');
      this.initial_position = this.current_left
      e.preventDefault();
      if (e.type === 'touchstart') {
        this.posX1 = e.touches[0].clientX;
      } else {
        this.posX1 = e.clientX;
        document.onmouseup = this.drag_end();
        document.onmousemove = this.drag_move();
      }
    },
    drag_move(e) {
      console.log('------------------ touchmove ------------------');
      console.log(e);
      if (e.type === 'touchmove') {
        // console.log(e.touches);
        this.posX2 = this.posX1 - e.touches[0].clientX;
        this.posX1 = e.touches[0].clientX;
      } else {
        this.posX2 = this.posX1 - e.clientX;
        this.posX1 = e.clientX;
      }
      console.log('posX1',this.posX1);
      console.log('posX2',this.posX2);
      this.slide.style.left = `${this.slide.offsetLeft - this.posX2}px`
    },
    drag_end() {
      console.log('------------------ drag_end ------------------');
      this.final_position = this.slide.offsetLeft

      console.log('final_position', this.final_position);
      if(this.posX1 > 250) {
        this.$refs.draggableContainer.style.left = -19+'px'
        console.log('drag_end if');
        this.usedCoupon()
      } else {
        this.$refs.draggableContainer.style.left = -240+'px'
        document.getElementsByClassName('custom-content-dialog-use')[0].style.height='600px'
        this.confirm_used_coupon = false
        console.log('drag_end else');

      } 

      document.onmouseup = null;
      document.onmousemove = null;
    },
    switch_slide(arg1) {
      if (this.can_slide) {
        if (arg1 === 'next') {
          console.log("arg === 'next'");
          this.slide.style.left = `translateY(-${this.current_left}px)`
        } else {

          console.log('asdfasdf');
        }
      }
      // this.can_slide = false
    },
    async copy() {
      console.log('copy');
      let coupon_code = document.getElementById('COUPON_CODE').innerHTML;
      console.log(coupon_code);
      await navigator.clipboard.writeText(coupon_code);
      alert('คัดลอก')
    }
  },
  updated() {
    // console.log(window.navigator.userAgentData);
    if (document.getElementById('slide')) {
      // document.getElementById('slide').addEventListener('pointerdown', this.dragPointerDown, false)
      this.slide = document.getElementById('slide');
      console.log(this.slide.offsetLeft);
      this.slide_left = this.slide.offsetLeft
      this.slide.addEventListener("mousedown", this.drag_start)
      this.slide.addEventListener("touchstart", this.drag_start)
      this.slide.addEventListener("touchmove", this.drag_move)
      this.slide.addEventListener("touchend", this.drag_end)
    }
  },
  computed: {

    minutes() {
        return String(Math.floor(this.timeLeft / 60)).padStart(2, '0');
    },
    seconds() {
        return String(this.timeLeft % 60).padStart(2, '0');
    }
  },
  async mounted () {
    console.log(this.$route.params.id);
    await this.initial()
    let type = this.$route.query.type
    if (type ==='use') {
      this.use = true
    }
    if (type ==='used') {
      this.used = true
      console.log('usage_date ',this.usage_date);
      let current_date = new Date().getTime()
      console.log('current_date',current_date);
      console.log('usage_date',new Date(this.usage_date));
      console.log('usage_date',new Date(this.usage_date).getTime());
      let calcurate = (900 - ((current_date - new Date(this.usage_date).getTime()) / 1000) ).toFixed(0)
      console.log('calcurate',calcurate);
      this.timeLeft = calcurate
      if (process.client) {
        this.startCountdown();
      }
    }
    this.url_pool=process.env.API_URL_POOL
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
  overflow-y: scroll;
  background-color: rgb(255, 255, 255);
  bottom: 0px;
  position: fixed;
  width: 100%;
  border-radius: 60px 60px 0px 0px;
  padding: 15px;
}
.custom-content-dialog-use {
  transition: all 0.9s ease;
  height: 600px;
  overflow-y: scroll;
  background-color: rgb(255, 255, 255);
  bottom: 0px;
  position: fixed;
  width: 100%;
  border-radius: 60px 60px 0px 0px;
  padding: 15px;
}
.custom-content-dialog-used {
  transition: all 0.9s ease;
  height: 600px;
  background-color: rgb(255, 255, 255);
  bottom: 0px;
  overflow-y: scroll;
  position: fixed;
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
  /* width: 100%; */
  /* background-color: #F5F5F5; */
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