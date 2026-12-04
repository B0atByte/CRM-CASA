<template>
  <div>
    <v-card
      v-if="!value"
      class="file-upload-card"
      outlined
      @click="triggerFileInputExcel"
    >
      <v-input
        :value="value"
        :rules="fileRules"
        :disabled="disabled"
        v-bind="$attrs"
        v-on="$listeners"
        :hide-details="disabled ? true : 'auto'"
        outlined
      >
        <v-card-text class="d-flex flex-column align-center">
          <v-icon size="50" class="mb-4">mdi-folder-upload-outline</v-icon>
          <div class="text-center">
            <p>Click file to upload</p>
            <small
              >(File extension: {{ accept }}
              {{
                maxFile &&
                `, Max file size:
                  ${maxFile}MB`
              }})</small
            >
          </div>
        </v-card-text>
        <input
          type="file"
          ref="fileInputExcel"
          @change="handleFileUploadExcel"
          style="display: none"
          :accept="accept"
          :disabled="disabled"
        />
      </v-input>
    </v-card>
    <!-- UI หลังอัปโหลดไฟล์ -->
    <v-card v-else class="uploaded-file-card">
      <v-card-text class="d-flex align-center">
        <v-icon>mdi-attachment</v-icon>
        <v-btn text @click="downloadFileExcel">{{ value?.name }}</v-btn>
        <v-spacer />
        <v-btn icon @click="removeFileExcel" :disabled="disabled">
          <v-icon>mdi-delete</v-icon>
        </v-btn>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
export default {
  name: "InputFile",
  props: {
    value: {
      default: null,
      validator: (val) => val instanceof File || typeof val === "string",
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    rules: {
      type: Array,
      default: () => [],
    },
    accept: {
      type: String,
    },
    maxFile: {
      type: Number,
    },
  },
  data() {
    return { fileRules: this.rules };
  },
  methods: {
    triggerFileInputExcel() {
      this.$refs.fileInputExcel.click();
    },
    handleFileUploadExcel(event) {
      const file = event.target.files[0];
      this.$emit("input", file);
    },
    downloadFileExcel() {
      const link = document.createElement("a");
    },
    removeFileExcel() {
      this.$emit("input", null);
    },
  },
  mounted() {
    if (this.maxFile)
      this.fileRules = [
        ...this.rules,
        (val) =>
          (!!val &&
            val instanceof File &&
            val.size <= this.maxFile * 1024 * 1024) ||
          `ขนาดไฟล์เกิน ${this.maxFile}MB`,
      ];
  },
};
</script>

<style>
.uploaded-file {
  border-radius: 8px;
  padding: 4px;
}

.uploaded-file-card {
  border-radius: 8px;
  padding: 8px;
}

.uploaded-file-card .v-icon {
  margin-right: 8px;
}

.uploaded-file-card .v-btn {
  text-transform: none;
}
</style>
