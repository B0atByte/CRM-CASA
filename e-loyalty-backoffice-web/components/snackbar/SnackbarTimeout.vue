<template>
  <v-snackbar
    v-model="snackbar"
    :timeout="timeout"
    :color="color"
    rounded="pill"
  >
    {{ text }}
  </v-snackbar>
</template>

<script>
export default {
  name: "SnackbarTimeout",
  props: {
    text: { type: String, default: "" },
    timeout: { type: Number, default: 2000 },
    color: { type: String, default: "success" },
    value: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    snackbar: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit("input", val);
      },
    },
  },
};
</script>
