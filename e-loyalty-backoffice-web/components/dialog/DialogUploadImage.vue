<template>
  <v-dialog
    v-model="dialogimage"
    scrollable
    :overlay="false"
    max-width="500px"
    transition="dialog-transition"
  >
    <v-card>
      <v-card-title primary-title> Upload </v-card-title>
      <v-card-text>
        <v-row>
          <v-col cols="12">
            <div class="text--primary">Templete form for import data</div>
            <div>อัพโหลดไฟล์ของคุณ</div>
          </v-col>
          <v-col cols="12">
            <v-btn outlined>Download</v-btn>
          </v-col>

          <v-col cols="12">
            <div class="text--primary"><span class="red--text">*</span> Import Image</div>
          </v-col>
        </v-row>
        <v-card class="uploaded-file-card">
          <v-card-text class="d-flex align-center">
            <v-icon>mdi-attachment</v-icon>
            <v-btn text @click="">{{ fileName }}</v-btn>
            <v-spacer></v-spacer>
            <v-btn icon @click="removeFile">
              <v-icon>mdi-delete</v-icon>
            </v-btn>
          </v-card-text>
        </v-card>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn outlined @click="closeDialog">Preview</v-btn>
        <v-btn outlined @click="closeDialog">Cancel</v-btn>
        <v-btn dark @click="closeDialog">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  data() {
    return {
      file: null,
      fileName: null,
    };
  },
  props: {
    value: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    dialogimage: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit("input", val);
      },
    },
  },
  methods: {
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    handleFileUpload(event) {
      this.file = event.target.files[0];
      this.fileName = this.file.name;
    },
    removeFile() {
      this.file = null;
    },
    
    closeDialog() {
      this.$emit("input", false);
    },
  },
};
</script>
