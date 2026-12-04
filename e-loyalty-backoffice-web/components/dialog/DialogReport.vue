<template>
  <v-dialog
    v-model="dialogReport"
    scrollable
    persistent
    :overlay="false"
    max-width="500px"
    transition="dialog-transition"
  >
    <v-card>
      <v-card-title primary-title> Download </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <div class="text--primary py-2">
          <div><span class="red--text">*</span> Download file</div>
        </div>
        <v-card outlined class="uploaded-file-card">
          <v-card-text class="d-flex align-center">
            <v-icon>mdi-attachment</v-icon>
            <div text>{{ fileName }}</div>
            <v-spacer></v-spacer>
          </v-card-text>
        </v-card>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn text @click="closeDialog">Cancel</v-btn>
        <v-btn :dark="!loading" :disabled="loading" @click="confirmExport"
          >Download</v-btn
        >
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "DialogReport",
  props: {
    value: {
      type: Boolean,
      default: false,
    },
    dataDownload: {
      type: Array,
      default: [],
    },
    fileName: {
      type: String,
    },
    loading: { type: Boolean, default: false },
  },
  computed: {
    dialogReport: {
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
      this.dialogReport = false;
    },
    confirmExport() {
      this.$helpers.exportXLSX(this.dataDownload, `${this.fileName}.xlsx`);
      this.closeDialog();
    },
  },
};
</script>

<style lang="scss" scoped></style>
