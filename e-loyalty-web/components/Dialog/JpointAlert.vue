<template>
  <div v-if="alert" class="custom-warpper-dialog">
    <div class="custom-content-dialog d-flex flex-column justify-space-between align-center">
      <div class="d-flex flex-column align-center">
        <div style="width:111px" class="">
          <img src="~/assets/images/dialog/success.svg" class="w-100" alt="">
        </div>
        <span class="dialog-title mb-3">เชื่อมต่อ J POINTสำเร็จ</span>
        <span class="dialog-description text-center">ท่านสามารถใช้งานระบบ และใช้คะแนน J Point</span>
        <span class="dialog-description text-center">แลกรับของรางวัลต่างๆ ได้ที่ร้านค้าหรือพาร์ทเนอร์ของเรา</span>
      </div>
      <v-btn class="dialog-btn" @click="close">เริ่มต้นใช้งานเลย</v-btn>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'
export default {
  computed: {
    ...mapState("alert_jpoint", {
      alert: (state) => state.show_success_dialog,
    }),
  },
  methods: {
    ...mapActions("alert_jpoint", ["set_close_success_dialog_jpoint"]),
    ...mapActions("user", ["set_connect_jpoint", "set_result_connect_jpoint", "set_try_connect"]),
    close() {
      this.set_close_success_dialog_jpoint()
      this.set_try_connect(false)
    },
  },
  mounted() {
    console.log(this.alert);
    console.log('alert_jpoint success ',this.alert);
  },
}
</script>

<style scoped>
.custom-warpper-dialog {
  height: 100%;
  width: 100%;
  position: absolute;
  background-color: rgba(0, 0, 0, 0.2);
  z-index: 200;
}
.custom-content-dialog {
  transition: all 0.9s ease;
  height: 250px;
  background-color: rgb(255, 255, 255);
  bottom: 0px;
  position: absolute;
  width: 100%;
  border-radius: 60px 60px 0px 0px;
  padding: 20px;
}
.dialog-title {
  display: block;
  font-weight: 700;
  font-size: 18px;
}
.dialog-description {
  display: block;
  font-weight: 400;
  font-size: 14px;
}
.dialog-btn {
  width: 100%;
  height: 69px;
  background-color: #000000 !important;
  border-radius: 50px;
  color: #ffffff !important;
}
</style>