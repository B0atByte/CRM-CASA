<template>
<v-app>
  <v-row no-gutters cols="12">
    <v-col cols="12" sm="12" md="12" lg="6" class="align-self-center">
      <div class="d-flex justify-center pa-10">
        <Nuxt />
      </div>
    </v-col>
    <v-col lg="6" class="text-center" style="background-color: #f8f8f8; height: 100vh;">
      <div style="width: 100%; height: 100%; display: flex;">
        <img 
          src="~/assets/logo/background.png" 
          alt="Logo" 
          style="width: 100%; height: 100%; object-fit: cover;" 
        />
      </div>
    </v-col>
  </v-row>
</v-app>

</template>
<script>
export default {
  name: "LoginLayout",
};
</script>