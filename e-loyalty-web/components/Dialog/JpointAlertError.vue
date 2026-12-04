<template>
  <div v-if="alert" class="custom-warpper-dialog">
    <div class="custom-content-dialog d-flex flex-column justify-space-between align-center">
      <div class="d-flex flex-column align-center">
        <div style="width:24px" class="">
          <img src="~/assets/images/dialog/alert-error-circle.svg" class="w-100" alt="">
        </div>
        <div style="width:111px" class="">
          <img src="~/assets/images/dialog/error.png" class="w-100" alt="">
        </div>
        <span class="dialog-title mb-3">เชื่อมต่อ J POINT ไม่สำเร็จ </span>
        <span class="dialog-description text-center">กรุณาเชื่อมต่ออีกครั้ง หรือ ติดต่อ Line OA : @jpoint หรือโทร 02-483-6255</span>
      </div>
      <v-btn class="dialog-btn" @click="close">ปิด</v-btn>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'
export default {
  props: {
    show: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      dialog: false
    };
  },
  computed: {
    ...mapState("alert_jpoint", {
      alert: (state) => state.show_error_dialog,
    }),
  },
  watch: {
    alert(obj) {
      console.log('alert',obj);
      this.dialog = obj
    },
  },
  methods: {
    ...mapActions("alert_jpoint", ["set_close_error_dialog_jpoint"]),
    ...mapActions("user", ["set_connect_jpoint", "set_result_connect_jpoint", "set_try_connect"]),
    close() {
      this.set_close_error_dialog_jpoint()
      this.set_connect_jpoint(false)
      this.set_result_connect_jpoint(false)
      this.set_try_connect(false)
    }
  },
  mounted() {
    console.log(this.alert);
    console.log('alert_jpoint error ',this.alert);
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
  color: #FF354E;
}
.dialog-btn {
  width: 100%;
  height: 69px;
  background-color: #000000 !important;
  border-radius: 50px;
  color: #ffffff !important;
}
</style>