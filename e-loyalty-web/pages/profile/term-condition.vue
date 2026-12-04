<template>
  <div>
    <div class="pa-5">
      <div class="w-100 d-inline-flex justify-center">
        <div class="d-flex align-end" style="position: absolute; left: 10px">
          <v-btn icon white @click="$router.push('/profile')"><v-icon large>mdi-chevron-left</v-icon></v-btn>
        </div>
        <div class="d-flex mt-2" style="position:relative">
          <span style="font-weight:bold; font-size: 16px; ">เงื่อนไขและข้อตกลง</span>
        </div>
        <div class="d-flex mt-1">
        </div>
      </div>
    </div>
    <div class="warpper">
    
    <div class="warpper-content">
      <div class="warpper-content-detail">
        <div class="align-self-center">
          <img 
            :src="require('~/assets/images/profile/term-condition.png')"
            alt=""
            style="width:52px; height:66px"
          >
        </div>
        <div class="align-self-center"  >
          <span class="text-language">ข้อตกลงและเงื่อนไขการใช้บริการ</span>
          <span class="text-description">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam molestie non metus ac porta. Nulla auctor nulla in magna mollis dignissim. Nullam accumsan bibendum ante a gravida. Phasellus sed ante eget erat tempus tincidunt non aliquam lectus. Quisque ut mollis ligula, id tempor purus. Ut placerat vulputate suscipit. Sed maximus ligula non lorem molestie aliquam.
tempor elit, quis ultrices tortor. Integer sem lectus, convallis vel consequat sed, hendrerit eu est. In lectus arcu, vulputate id mi non, pretium fermentum libero.
        Vestibulum a ultricies lacus, ac sollicitudin 
          </span>
        </div>
        <v-spacer></v-spacer>
        <div style="display: flex; flex-direction: column; align-items: center">
          <span style="font-size:12px; font-weight: 400; ">Powered by</span>
          <img 
            :src="require('~/assets/images/jventures.png')"
            alt=""
            style="width:85px; height:12px"
          >
        </div>
      </div>
    </div>
  </div>
  </div>
  
</template>

<script>
export default {
  layout: "profile"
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
  padding: 0 18px;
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
  height: calc(100vh - 176px);
  display: flex;
  flex-direction: column;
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
.text-language {
  display: block;
  font-size: 18px;
  font-weight: 700;
  text-align: center;
}
.text-description {
  display: block;
  font-size: 14px;
  font-weight: 400;
  text-align: justify;
}
</style>