<template>
  <div>
    <v-navigation-drawer v-model="drawer" app temporary right width="400px">
      <v-list-item>
        <v-list-item-content>
          <v-list-item-title
            >{{ !form.user_id ? "Create" : "Edit" }} user</v-list-item-title
          >
        </v-list-item-content>
      </v-list-item>
      <v-divider />
      <v-form ref="form" @submit.prevent="confirm">
        <div class="py-2 px-4">
          <v-row no-gutters>
            <v-col cols="12">
              <v-list-item-title>
                <span class="red--text">*</span> First name
              </v-list-item-title>
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.first_name"
                :rules="rules.first_name"
                single-line
                outlined
                dense
                required
              />
            </v-col>
          </v-row>
          <v-row no-gutters>
            <v-col cols="12">
              <v-list-item-title>
                <span class="red--text">*</span> Last name
              </v-list-item-title>
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.last_name"
                :rules="rules.last_name"
                single-line
                outlined
                dense
                required
              />
            </v-col>
          </v-row>
          <v-row no-gutters>
            <v-col cols="12">
              <v-list-item-title>
                <span class="red--text">*</span> Email
              </v-list-item-title>
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.email"
                :rules="rules.email"
                type="email"
                single-line
                outlined
                dense
                required
              />
            </v-col>
          </v-row>
          <v-row no-gutters>
            <v-col cols="12">
              <v-list-item-title>
                <span class="red--text">*</span> Phone number
              </v-list-item-title>
            </v-col>
            <v-col cols="12">
              <v-text-field
                type="tel"
                v-model="form.mobile_no"
                :rules="rules.mobile_no"
                single-line
                outlined
                dense
                required
                maxlength="10"
              />
            </v-col>
          </v-row>
          <v-row no-gutters>
            <v-col cols="12">
              <v-list-item-title>
                <span class="red--text">*</span> Role
              </v-list-item-title>
            </v-col>
            <v-col cols="12">
              <v-select
                v-model="form.role"
                :items="role"
                :rules="rules.role"
                item-text="label"
                item-value="value"
                outlined
                dense
                required
              ></v-select>
            </v-col>
          </v-row>
          <v-row no-gutters>
            <v-col cols="12">
              <v-list-item-title>
                <span class="red--text">*</span> Active
              </v-list-item-title>
            </v-col>
            <v-col cols="12">
              <v-switch v-model="form.active" color="green" inset />
            </v-col>
          </v-row>
        </div>
        <v-divider />
        <div class="d-flex justify-end ga-2 mt-2">
          <v-btn outlined @click="closeDrawer">Cancel</v-btn>
          <v-btn class="ml-2" dark type="submit">{{
            !form.user_id ? "Create" : "Edit"
          }}</v-btn>
        </div>
      </v-form>
    </v-navigation-drawer>
    <DialogCreate
      v-model="isConfirmCreate"
      title="Create Branch?"
      @confirm="handleCreate"
    />
    <DialogEdit
      v-model="isConfirmEdit"
      title="Edit Branch?"
      @confirm="handleUpdate"
    />
  </div>
</template>

<script>
import input from "~/components/input/";
import dialog from "~/components/dialog";
import ConfigUser from "~/configs/user";

const { Role } = ConfigUser;
const { DialogCreate, DialogEdit } = dialog;
const { InputText, InputTime } = input;

export default {
  name: "DrawerUser",
  components: { InputText, InputTime, DialogCreate, DialogEdit },
  data() {
    return {
      form: { ...this.defaultForm },
      role: Role,
      rules: {
        first_name: [(val) => !!val || "กรุณากรอกชื่อจริง"],
        last_name: [(val) => !!val || "กรุณากรอกนามสกุล"],
        email: [
          (val) => !!val || "กรุณากรอกอีเมล",
          (val) =>
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val) ||
            "E-mail must be valid",
        ],
        mobile_no: [
          (val) => !!val || "กรุณากรอกเบอร์โทรศัพท์",
          (val) => /^\d{10}$/.test(val) || "เบอร์โทรศัพท์ต้องมี 10 หลัก",
          (val) =>
            /^(08|06|09)/.test(val) ||
            "เบอร์โทรศัพท์ต้องขึ้นต้นด้วย 06, 08, 09",
        ],
        role: [(val) => !!val || "กรุณาระบุหน้าที่"],
      },
      isConfirmCreate: false,
      isConfirmEdit: false,
    };
  },
  props: {
    value: {
      type: Boolean,
      default: false,
    },
    defaultForm: { type: Object, required: true },
  },
  computed: {
    drawer: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit("input", val);
      },
    },
  },
  methods: {
    closeDrawer() {
      this.drawer = false;
      this.form = { ...this.defaultForm };
    },
    confirm() {
      if (this.$refs.form.validate()) {
        if (!this.form.user_id) {
          this.isConfirmCreate = true;
        } else {
          this.isConfirmEdit = true;
        }
      }
    },
    handleCreate() {
      this.$emit("create", this.form);
      this.closeDrawer();
    },
    handleUpdate() {
      this.$emit("update", this.form);
      this.closeDrawer();
    },
  },
  watch: {
    defaultForm: {
      handler(val) {
        this.form = { ...val };
      },
    },
  },
};
</script>
