<template>
  <div>
    <v-dialog
      v-model="dialogAddCode"
      scrollable
      :overlay="false"
      max-width="500px"
      transition="dialog-transition"
    >
      <v-card>
        <v-card-title primary-title> Add Code </v-card-title>
        <v-divider />
        <v-form ref="form" @submit.prevent="save">
          <v-row class="pa-2" no-gutters>
            <v-col cols="12" class="mt-2">
              <div><span class="red--text">*</span>Card Code</div>
            </v-col>
            <v-col class="pa-2">
              <v-text-field
                v-model="form.card_code"
                :rules="rules.card_code"
                label=""
                single-line
                outlined
                dense
                required
              />
            </v-col>

            <v-col cols="12" class="mt-2">
              <div><span class="red--text">*</span>Phone number</div>
            </v-col>
            <v-col cols="" class="pa-2">
              <v-text-field
                v-model="form.mobile"
                :rules="rules.mobile"
                label=""
                single-line
                outlined
                dense
                required
              />
            </v-col>
          </v-row>

          <v-card-actions>
            <v-spacer />
            <v-btn text @click="closeDialog()">Cancel</v-btn>
            <v-btn dark type="submit">Save</v-btn>
          </v-card-actions>
        </v-form>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
const blankForm = { card_code: "", mobile: "" };

export default {
  name: "DialogAddCode",
  data() {
    return {
      form: this.$helpers.clone(blankForm),
      rules: {
        card_code: [(val) => !!val || "กรุณากรอกข้อมูล"],
        mobile: [(val) => !!val || "กรุณากรอกข้อมูลเบอร์โืทรศัพท์"],
      },
    };
  },
  props: {
    value: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    dialogAddCode: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit("input", val);
      },
    },
  },
  methods: {
    closeDialog() {
      this.dialogAddCode = false;
      this.form = this.$helpers.clone(blankForm);
    },
    save() {
      if (this.$refs.form.validate()) {
        this.$emit("save", this.form);
        this.closeDialog();
      }
    },
  },
};
</script>
