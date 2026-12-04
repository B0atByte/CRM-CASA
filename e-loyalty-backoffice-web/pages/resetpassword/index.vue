<template>
  <v-row justify="center" align="center">
    <v-col cols="4">
      <div>
        <img src="~/assets/logo/logo.png" alt="" />
      </div>
      <div v-if="!succcessful">
        <div>
          <h2>Reset you Password</h2>
        </div>
        <div class="py-2">
          <div>Password</div>
          <v-text-field
            v-model="password"
            single-line
            outlined
            dense
            hide-details
            clearable
          ></v-text-field>
        </div>
        <div class="py-3">
          <v-card elevation="0" class="grey lighten-3">
            <ul>
              <li :class="warnPasswordCharecters(password)">Atleast 8 charecters</li>
              <li :class="warnNumber(password)">At least one Number</li>
              <li :class="warnOneUpperCaseLetter(password)">Atleast one upper case letter</li>
              <li>Atleast one lower case letter</li>
            </ul>
          </v-card>
        </div>
        <div>
          <div class="py-2">Confirm Password</div>
          <v-text-field
            v-model="confirmPassword"
            single-line
            outlined
            dense
            hide-details
            clearable
          ></v-text-field>
        </div>
        <div class="mt-5">
          <v-btn color="" rounded block dark @click="popup()">Reset Password</v-btn>
        </div>
      </div>

      <v-dialog v-model="dialog" width="500">
        <v-card class="pa-5">
          <div>
            Reset password link has expired, please reset your 
password again.
          </div>
          <div class="mt-5 text-right">
            <v-btn color="" dark @click="dialog = false">Ok</v-btn>
          </div>
        </v-card>
      </v-dialog>

      <div v-if="succcessful">
        <v-row class="mt-5">
          <div>
            <img src="~/assets/icons/vector.png" alt="" />
          </div>
          <div class="align-self-center">Create new password succcessful</div>
        </v-row>
        <div class="mt-5">
          <v-btn color="" rounded block dark @click="$router.push('/')">Login</v-btn>
        </div>
      </div>
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: "restpassword",
  layout: "login",
  data() {
    return {
      password: "",
      confirmPassword: "",
      succcessful: false,
      dialog: false,
    };
  },
  methods: {
    
    warnPasswordCharecters(pass) {
      if (pass < 8) {
        return "div-text-red";
      }
      
      // const pass = this.password;
      // if (this.password < 8) {
      //   alert("Password must be at least 8 charecters");
      // } else {
      //   alert("Password has been reset");
      // }
      // if (this.password == this.confirmPassword) {
      //   this.succcessful = true;
      // }
    },
    warnNumber(pass) {
      if (pass < 1) {
        return "div-text-red";
      }
    },
    warnOneUpperCaseLetter(pass) {
      if (!/[A-Z]/.test(pass)) {
        return "div-text-red";
        
      }
    },
    warnOneLowerCaseLetter(pass) {
      if (!/[a-z]/.test(pass)) {
        return "div-text-red";
      }
    },
    popup() {
      this.dialog = true;
    },
  },
};
</script>

<style>
.div-text-red {
  color: red;
}
</style>