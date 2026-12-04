<template>
  <v-row justify="center" align="center">
    <v-col v-if="forgotPassword == true" cols="12">
      <v-form ref="login" @submit.prevent="login">
        <v-row justify="center" align="center">
          <v-col cols="12" lg="6">
            <div class="py-2">
              <img src="~/assets/logo/logo.png" alt="" />
            </div>
            <div class="py-2">
              <h2>Admin</h2>
            </div>
          </v-col>
        </v-row>
        <v-row justify="center" align="center">
          <v-col cols="12" lg="6">
            <div>
              <div class="py-2">Email</div>
              <v-text-field
                outlined
                clearable
                v-model="form.username"
                :rules="rules.username"
              >
              </v-text-field>
            </div>
            <div>
              <div class="py-2">Password</div>
              <v-text-field
                v-model="form.password"
                :rules="rules.password"
                :append-inner-icon="visible ? 'mdi-eye-off' : 'mdi-eye'"
                :type="visible ? 'text' : 'password'"
                @click:append-inner="visible = !visible"
                outlined
                clearable
              ></v-text-field>
            </div>
            <!-- <div class="py-2 text-right">
              <v-btn color="primary" @click="btnPassword()" text>Forgot Password</v-btn>
            </div> -->
            <div class="py-2">
              <v-btn color="" rounded block dark type="submit">Log In</v-btn>
            </div>
          </v-col>
        </v-row>
      </v-form>
    </v-col>

    <v-col v-if="forgotPassword == false" cols="4">
      <div class="py-2" @click="btnPassword()">Back to Log In</div>
      <div class="py-4">
        <h2>Forgot Password</h2>
      </div>
      <div>
        <div class="py-2">Email</div>
        <v-text-field
          single-line
          outlined
          dense
          hide-details
          clearable
        ></v-text-field>
      </div>
      <div class="py-4">
        <v-btn rounded block dark @click="btnSend">Send</v-btn>
      </div>
    </v-col>

    <v-col v-if="Send" cols="4">
      <div>
        <img src="~/assets/logo/mail.png" alt="" srcset="" />
      </div>
      <div>
        <h2>Email has been sent</h2>
      </div>
      <div>
        <div>Please follow the link in the email to</div>
        <div>complete your password reset request.</div>
      </div>
      <div class="py-4">
        <v-btn color="" rounded block dark @click="refreshPage()"
          >Back to Log In</v-btn
        >
      </div>
    </v-col>
  </v-row>
</template>

<script>
export default {
  layout: "login",
  name: "IndexPage",
  data() {
    return {
      form: {
        username: "",
        password: "",
      },
      rules: {
        username: [(val) => !!val || "กรุณากรอกอีเมล"],
        password: [(val) => !!val || "กรุณากรอกพาสเวิร์ด"],
      },
      visible: false,
      forgotPassword: true,
      Send: false,
    };
  },
  methods: {
    btnPassword() {
      this.forgotPassword = !this.forgotPassword;
    },
    btnSend() {
      this.forgotPassword = null;
      this.Send = !this.Send;
    },
    refreshPage() {
      window.location.reload();
    },
    // login() {
    //   this.$router.push("/announcement");
    // },
    // ...mapActions(["login"]),
    async login() {
      this.logingIn = true;
      if (this.$refs.login.validate()) {
        try {
          const { data } = await this.$axios.$post("/auth/login", this.form);
          sessionStorage.access_token = data.access_token;
          await this.$store.dispatch("login", data.access_token);
          this.logingIn = true;
          this.$router.push(this.$route.query.url || "/dashboard/customer");
        } catch ({ $message }) {
          this.message = $message;
          this.logingIn = false;
        }
      }
    },
  },
  async mounted() {
    const access_token = sessionStorage.access_token;
    if (access_token) {
      this.logingIn = true;
      try {
        await this.$store.dispatch("login", access_token);
        this.$router.push(this.$route.query.url || "/dashboard/customer");
      } catch ({ $message }) {
        this.message = $message;
        this.logingIn = false;
      }
    }
  },
};
</script>
