<template>
  <v-dialog v-model="isDialogUpload" max-width="500">
    <v-card>
      <v-card-title>Upload Add Coupon Codes</v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <div class="text--primary py-2">
          <div>Templete form for import data</div>
          <div>สำหรับนำเข้าข้อมูล</div>
        </div>
        <div class="mb-4">
          <v-btn outlined @click="downloadTemplate">Download</v-btn>
        </div>
        <v-divider />
        <v-form ref="form" class="mt-4">
          <v-row no-gutters>
            <v-col cols="12">
              <div class="font-size14 mb-2">
                Additional Coupon Quantity
              </div>
              <div class="col-6 pa-0">
                <InputNumber
                  labelName=""
                  v-model="form.add_coupon_quantity"
                />
              </div>
            </v-col>
          </v-row>
          <v-row no-gutters>
            <v-col cols="12">
              <div class="font-size14 mb-2">
                <span class="red--text me-1">*</span>Import File
              </div>
              <!-- UI ก่อนอัปโหลดไฟล์ -->
              <v-card
                v-if="!file"
                class="file-upload-card"
                outlined
                @click="triggerFileInput"
              >
                <v-card-text class="d-flex flex-column align-center">
                  <v-icon size="50" class="mb-4"
                    >mdi-folder-upload-outline</v-icon
                  >
                  <div class="text-center">
                    <p>Click or drag file to this area to upload</p>
                    <small>(File extension: .xlsx, Max file size: 50 mb)</small>
                  </div>
                  <span v-if="!!errorMessage" class="error-message">{{
                    errorMessage
                  }}</span>
                </v-card-text>
                <input
                  type="file"
                  ref="fileInput"
                  @change="handleFileUpload"
                  style="display: none"
                  accept=".xlsx"
                />
              </v-card>

              <!-- UI หลังอัปโหลดไฟล์ -->
              <v-card v-else class="uploaded-file-card">
                <v-card-text class="d-flex align-center">
                  <v-icon>mdi-attachment</v-icon>
                  <v-btn>{{ file.name }}</v-btn>
                  <v-spacer></v-spacer>
                  <v-btn icon @click="removeFile">
                    <v-icon>mdi-delete</v-icon>
                  </v-btn>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn outlined @click="isDialogUpload = false"> Cancel </v-btn>
        <v-btn dark @click="confirmAction"> upload </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import input from "~/components/input";

const { InputNumber } = input;

const blankForm = {
  add_coupon_quantity: 0,
};

export default {
  name: "DialogUploadAddCouponCode",
  props: {
    value: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    InputNumber,
  },
  data() {
    return {
      dialog: false,
      file: null,
      fileName: null,
      errorMessage: "",
      form: this.$helpers.clone(blankForm),
      rules: {
        add_coupon_quantity: [(val) => !!val || "กรุณาระบุจำนวนคูปองที่เพิ่ม"],
      },
    };
  },
  computed: {
    isDialogUpload: {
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
      const file = event.target.files[0];
      this.fileName = null;
      this.file = null;
      if (file) {
        if (file.size > 50 * 1024 * 1024) {
          // 50MB in bytes
          this.errorMessage = "ขนาดไฟล์เกิน 50MB";
        } else {
          this.fileName = file.name;
          this.file = file;
          this.errorMessage = "";
        }
      }
    },
    downloadTemplate() {
      this.$emit("downloadTemplate");
    },
    removeFile() {
      this.file = null;
      this.fileName = null;
    },
    closeDialog() {
      this.removeFile();
      (this.form = this.$helpers.clone(blankForm)), this.$emit("input", false);
    },
    confirmAction() {
      if (!this.file) {
        this.errorMessage = "กรุณาอัปโหลดไฟล์";
      }
      if (this.$refs.form.validate() && this.file) {
        this.$emit("confirm", this.file, this.form);
        this.closeDialog();
      }
    },
  },
};
</script>

<style>
.file-upload-card {
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 8px;
}

.file-upload-image-card {
  height: 150px;
  width: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 8px;
}

.file-upload-card .v-icon {
  color: #757575;
}

.uploaded-file-card {
  border-radius: 8px;
}

.uploaded-file-card .v-icon {
  margin-right: 8px;
}

.uploaded-file-card .v-btn {
  text-transform: none;
}
</style>
