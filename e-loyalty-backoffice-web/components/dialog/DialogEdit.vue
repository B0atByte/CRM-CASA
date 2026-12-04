<template>
  <v-dialog
    v-model="isDialogVisible"
    max-width="500px"
    transition="dialog-transition"
  >
    <v-card>
      <v-card-title class="headline">{{ title }}</v-card-title>
      <v-card-actions>
        <v-spacer />
        <v-btn outlined @click="closeDialog">Cancel</v-btn>
        <v-btn dark @click="confirmAction">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "DialogEdit",
  props: {
    title: {
      type: String,
      default: "Edit",
    },
    value: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    isDialogVisible: {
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
    confirmAction() {
      this.$emit("confirm");
      this.closeDialog();
    },
  },
};
</script>
