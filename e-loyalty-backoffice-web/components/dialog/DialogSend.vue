<template>
  <v-dialog
    v-model="dialog"
    scrollable
    persistent
    :overlay="false"
    max-width="500px"
    transition="dialog-transition"
  >
    <v-card>
      <v-card-title primary-title> Download </v-card-title>
      <v-card-text>
        <div class="text--primary py-2">
          <div><span class="red--text">*</span>E-mail</div>
        </div>
        <v-card outlined class="uploaded-file-card">
          <v-card-text class="d-flex align-center">
            <div text>Eye@jventures.co.th</div>
            <v-spacer></v-spacer>
          </v-card-text>
        </v-card>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn text @click="dialog = false">Cancel</v-btn>
        <v-btn dark @click="dialog = false">Send</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "DialogSend",
  props: {
    value: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    dialog: {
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
      this.$emit("input", false);
    },
  },
};
</script>

<style lang="scss" scoped></style>
