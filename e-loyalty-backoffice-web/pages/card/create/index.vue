<template>
  <v-container grid-list-xs>
    <LoadingVue :visible="loading" />
    <v-card class="pa-2" outlined>
      <v-form ref="form" @submit.prevent="handleDialogCreate">
        <v-row class="pa-2">
          <v-col cols="6">
            <v-tabs v-model="selectionTabs" color="back">
              <v-tab v-for="tab in tabs" :key="tab.id">{{ tab.title }}</v-tab>
            </v-tabs>
          </v-col>
          <v-col cols="6" class="text-right align-content-center">
            <v-btn class="mr-2" outlined>Cancel</v-btn>
            <v-btn dark type="submit">Create</v-btn>
          </v-col>
        </v-row>
        <v-card-text class="text--primary">
          <div class="text--primary font-weight-bold">Card codes</div>
          <v-radio-group value="2">
            <div class="font-size14 mb-3">
              Card code source
              <span class="grey--text text--darken-1"
                >(ไม่บังคับ — ใส่เฉพาะบัตรที่มีรายชื่อสมาชิกล่วงหน้า)</span
              >
            </div>
            <v-radio label="External source" class="mb-4" value="2"></v-radio>
            <v-col cols="4">
              <v-card class="uploaded-file">
                <v-card-text class="d-flex align-center">
                  <v-btn icon @click="triggerFileInputExcel">
                    <v-icon>mdi-attachment</v-icon>
                  </v-btn>

                  <div v-if="form.card_file_excel?.name">
                    {{ form.card_file_excel.name }}
                  </div>
                  <v-spacer />
                  <v-btn
                    v-if="form.card_file_excel?.name"
                    icon
                    @click="removeFileExcel"
                  >
                    <v-icon>mdi-delete</v-icon>
                  </v-btn>
                  <input
                    type="file"
                    ref="fileInputExcel"
                    @change="handleFileUploadExcel"
                    accept=".xlsx"
                    style="display: none"
                  />
                </v-card-text>
              </v-card>
              <span v-if="error_file" class="error-message mt-2">{{
                error_file
              }}</span>
              <v-btn class="mt-2" outlined @click="downloadTemplate">
                <span class="text-body-2">download template</span>
              </v-btn>
            </v-col>
          </v-radio-group>
        </v-card-text>

        <v-row class="px-2">
          <v-col cols="12">
            <div class="text--primary font-weight-bold">Basic Information</div>
          </v-col>
        </v-row>
        <v-row class="px-2">
          <v-col cols="12" md="6">
            <div class="font-size14 mb-2">
              <span class="font-size14 red--text me-1">*</span> หน้าบัตร
            </div>
            <div
              class="card-dropzone"
              :class="{ 'has-image': imageFrontUrl, 'has-error': error_image_front }"
              @click="triggerFileInput('front')"
            >
              <img
                v-if="imageFrontUrl"
                :src="imageFrontUrl"
                class="dropzone-img"
              />
              <div v-else class="dropzone-empty">
                <v-icon size="36" color="grey lighten-1">mdi-image-plus</v-icon>
                <div class="dropzone-title">คลิกเพื่ออัปโหลดรูปหน้าบัตร</div>
                <div class="dropzone-hint">
                  PNG / JPG · สูงสุด 10MB · แนะนำ 312 × 180 px
                </div>
              </div>
              <div v-if="imageFrontUrl" class="dropzone-overlay">
                <v-icon color="white" small class="me-1">mdi-camera-retake</v-icon>
                เปลี่ยนรูป
              </div>
              <input
                type="file"
                ref="fileInputFront"
                @change="handleFileUpload($event, 'front')"
                accept="image/*"
                style="display: none"
              />
            </div>
            <div v-if="error_image_front" class="error-message mt-1">
              {{ error_image_front }}
            </div>
          </v-col>
          <v-col cols="12" md="6">
            <div class="font-size14 mb-2">
              <span class="font-size14 red--text me-1">*</span> หลังบัตร
            </div>
            <div
              class="card-dropzone"
              :class="{ 'has-image': imageBackUrl, 'has-error': error_image_back }"
              @click="triggerFileInput('back')"
            >
              <img
                v-if="imageBackUrl"
                :src="imageBackUrl"
                class="dropzone-img"
              />
              <div v-else class="dropzone-empty">
                <v-icon size="36" color="grey lighten-1">mdi-image-plus</v-icon>
                <div class="dropzone-title">คลิกเพื่ออัปโหลดรูปหลังบัตร</div>
                <div class="dropzone-hint">
                  PNG / JPG · สูงสุด 10MB · แนะนำ 312 × 180 px
                </div>
              </div>
              <div v-if="imageBackUrl" class="dropzone-overlay">
                <v-icon color="white" small class="me-1">mdi-camera-retake</v-icon>
                เปลี่ยนรูป
              </div>
              <input
                type="file"
                ref="fileInputBack"
                @change="handleFileUpload($event, 'back')"
                accept="image/*"
                style="display: none"
              />
            </div>
            <div v-if="error_image_back" class="error-message mt-1">
              {{ error_image_back }}
            </div>
          </v-col>
        </v-row>
        <v-row class="px-2">
          <v-col cols="4">
            <div class="font-size14 mb-2">
              <span class="font-size14 red--text me-1">*</span>Card name (TH)
            </div>
            <InputText
              labelName=""
              v-model="form.card_name_th"
              :rules="rules.card_name_th"
              :disabled="false"
              
            />
          </v-col>
          <v-col cols="4">
            <div class="font-size14">
              <span class="font-size14 red--text me-1">*</span>Card name (EN)
            </div>
            <div class="mt-2">
              <InputText
                labelName=""
                v-model="form.card_name_en"
                :rules="rules.card_name_en"
                :disabled="false"
                
              />
            </div>
          </v-col>
        </v-row>
        <v-row class="px-2">
          <v-col cols="4">
            <div><span class="red--text">*</span> Card Expired Date</div>
            <InputDate
              v-model="form.card_expire_date"
              :rules="rules.card_expire_date"
            />
          </v-col>
        </v-row>
        <v-row class="px-2 mb-1">
          <v-col cols="6">
            <div class="font-size14 mb-2">Card Description (TH)</div>
            <TiptapEditor v-model="form.card_description_th"  />
          </v-col>
          <v-col cols="6">
            <div class="font-size14 mb-2">Card Description (EN)</div>
            <TiptapEditor v-model="form.card_description_en"  />
          </v-col>
        </v-row>
      </v-form>
    </v-card>

    <DialogUpload v-model="isDialogUpload" @popup="popup" />

    <DialogCreate
      v-model="isDialogVisible"
      title="Create Card?"
      @confirm="handleConfirm"
    />

    <SnackbarTimeout
      v-model="snackbar"
      :color="snackbar_color"
      :text="snackbar_text"
    />
  </v-container>
</template>

<script>
const blankForm = {
  section: "",
  card_name_th: "",
  card_name_en: "",
  card_type: "",
  card_category: "",
  card_start_date: null,
  card_end_date: null,
  card_description_th: "",
  card_description_en: "",
  card_front_image: "",
  card_back_image: "",
  card_use_point: 0,
  card_quantity: 0,
  card_effective_day_type: "Everyday",
  card_effective_day: "",
  card_redeem_limit_type: "none",
  card_redeem_limit: 0,
  card_expire_day_type: "custom",
  card_expire_date: "",
  card_expire_day: "",
  card_naming_prefix_type: "none",
  card_naming_prefix: "CASA",
  card_code_digit_type: "default",
  card_code_digit: 8,
  card_remark: "เป็นไปตามที่บริษัทกำหนด",
  card_generate_type: 1,
  card_file_excel: "",
};

import input from "~/components/input";
import editor from "~/components/editor";
import dialog from "~/components/dialog";
import snackbar from "~/components/snackbar";
import LoadingVue from "~/components/Loading.vue";

const { InputDate, InputDatePeriod, InputText } = input;
const { DialogCreate, DialogUpload } = dialog;
const { TiptapEditor } = editor;
const { SnackbarTimeout } = snackbar;

export default {
  components: {
    SnackbarTimeout,
    InputDate,
    InputDatePeriod,
    DialogUpload,
    DialogCreate,
    LoadingVue,
    TiptapEditor,
    InputText,
  },
  data() {
    return {
      dialog: false,
      dialogCreateData: false,
      isDialogUpload: false,
      isDialogVisible: false,
      file: null,
      fileName: null,
      uploadfile: false,
      tabs: [
        {
          id: 1,
          title: "Information",
        },
      ],
      selectionTabs: 0,
      form: this.$helpers.clone(blankForm),
      rules: {
        card_name_th: [(val) => !!val || "กรุณากรอกข้อมูลชื่อคูปองภาษาไทย"],
        card_name_en: [(val) => !!val || "กรุณากรอกข้อมูลชื่อคูปองภาษาอังกฤษ"],
        card_category: [(val) => !!val || "กรุณากรอกเลือกหมวดหมู่คูปอง"],
        card_type: [(val) => !!val || "กรุณาระบุประเภทคูปอง"],
        card_quantity: [(val) => !!val || "กรุณาระบุจำนวนคูปอง"],
        card_expire_date: [(val) => !!val || "กรุณาระบุวันที่หมดอายุ"],
      },
      loading: false,
      error_file: "",
      error_image_front: "",
      error_image_back: "",
      imageFrontUrl: null,
      imageBackUrl: null,
      //snack bar
      snackbar: false,
      snackbar_text: "",
      snackbar_color: "",
    };
  },
  methods: {
    async submit() {
      if (this.$refs.form.validate()) {
        try {
          this.loading = true;
          let formData = new FormData();
          formData.append("card_name_th", this.form.card_name_th);
          formData.append("card_name_en", this.form.card_name_en);
          formData.append("card_description_th", this.form.card_description_th);
          formData.append("card_description_en", this.form.card_description_en);
          formData.append("card_front_image", this.form.card_front_image);
          formData.append("card_back_image", this.form.card_back_image);
          formData.append("card_expire_date", this.form.card_expire_date);
          formData.append("card_file_excel", this.form.card_file_excel);

          const res = await this.$axios.post("/card/create", formData);

          if (res.data.status) {
            this.snackbar = true;
            this.snackbar_color = `success`;
            this.snackbar_text = `สร้างสำเร็จ`;
            this.$router.push(`/card`);
          } else {
            this.snackbar = true;
            this.snackbar_color = `error`;
            this.snackbar_text = `${res.data.message}`;
          }
        } catch (error) {
          this.snackbar = true;
          this.snackbar_color = `error`;
          this.snackbar_text = `เกิดข้อผิดพลาด ${error}`;
        } finally {
          this.loading = false;
        }
      }
    },
    handleFileUpload(event, type) {
      const file = event.target.files[0]; // เลือกไฟล์แรกที่อัพโหลด
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            if (file.size > 10 * 1024 * 1024) {
              // 10MB in bytes
              if (type === "front") {
                this.error_image_front = "ขนาดไฟล์เกิน 10MB";
              } else if (type === "back") {
                this.error_image_back = "ขนาดไฟล์เกิน 10MB";
              }
            // } else if (img.width > 312 || img.height > 180) {
            //   if (type === "front") {
            //     this.error_image_front =
            //       "ขนาดความละเอียดของภาพต้องไม่เกิน 312x180 พิกเซล";
            //   } else if (type === "back") {
            //     this.error_image_back =
            //       "ขนาดความละเอียดของภาพต้องไม่เกิน 312x180 พิกเซล";
            //   } // Adjust dimensions to your requirement
            } else {
              if (type === "front") {
                this.form.card_front_image = file;
                this.imageFrontUrl = URL.createObjectURL(file);
                this.error_image_front = "";
              } else if (type === "back") {
                this.form.card_back_image = file;
                this.imageBackUrl = URL.createObjectURL(file);
                this.error_image_back = "";
              }
            }
          };
          img.onerror = () => {
            if (type === "front") {
              this.error_image_front = "ไฟล์นี้ไม่ใช่ภาพหรือไม่สามารถโหลดได้";
            } else if (type === "back") {
              this.error_image_back = "ไฟล์นี้ไม่ใช่ภาพหรือไม่สามารถโหลดได้";
            }
          };
          img.src = e.target.result; // Set the source of the image to the FileReader result
        };
        reader.readAsDataURL(file); // Read the file as a Data URL
      }
    },
    triggerFileInput(type) {
      if (type === "front") {
        this.$refs.fileInputFront.click();
      } else {
        this.$refs.fileInputBack.click();
      }
    },
    removeFile() {
      this.file = null;
    },
    popup(data) {
      this.fileName = data;

      this.uploadfile = true;
    },
    handleDialogCreate() {
      // Excel member list is optional; only images + basic info are required.
      if (this.form.card_front_image == "") {
        this.error_image_front = "กรุณาอัพโหลดรูปภาพ";
      }
      if (this.form.card_back_image == "") {
        this.error_image_back = "กรุณาอัพโหลดรูปภาพ";
      }
      if (
        this.$refs.form.validate() &&
        this.form.card_front_image &&
        this.form.card_back_image
      ) {
        this.isDialogVisible = true;
      }
    },
    handleConfirm() {
      this.isDialogVisible = false;
      this.submit();
    },
    triggerFileInputExcel() {
      this.$refs.fileInputExcel.click();
    },
    handleFileUploadExcel(event) {
      const file = event.target.files[0];
      if (file) {
        this.form.card_file_excel = file;
        this.error_file = "";
      } else this.form.card_file_excel = null;
    },
    downloadFileExcel() {
      const link = document.createElement("a");
    },
    removeFileExcel() {
      this.form.card_file_excel = null;
    },
    async downloadTemplate() {
      let res = await this.$axios.get(`/card/template_card_items`);
      const link_source = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${res.data.data}`;
      const download_link = document.createElement("a");
      const file_name = `template-card-codes`;

      download_link.href = link_source;
      download_link.download = file_name;
      download_link.click();
    },
  },
  mounted() {
    this.form.card_expire_date = `${new Date(
      Date.now() - new Date().getTimezoneOffset() * 6000000
    )
      .toISOString()
      .substring(0, 10)} 23:59:59`;
  },
};
</script>

<style>
.file-upload {
  height: 300px;
  width: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 8px;
}

.file-upload-card {
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 8px;
}

.file-upload-card .v-icon {
  color: #757575;
}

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
