<template>
  <v-container grid-list-xs>
    <LoadingVue :visible="loading" />
    <v-card>
      <v-form ref="form" @submit.prevent="handleDialogCreate">
        <v-card-text>
          <v-row>
            <v-col>
              <v-tabs v-model="selectionTabs" color="back">
                <v-tab v-for="tab in tabs" :key="tab.id">{{ tab.title }}</v-tab>
              </v-tabs>
            </v-col>
            <v-spacer></v-spacer>
            <v-col class="text-right align-content-center">
              <v-btn outlined>Cancel</v-btn>
              <v-btn dark type="submit">Create</v-btn>
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider></v-divider>
        <v-tabs-items v-model="selectionTabs">
          <v-tab-item :key="1">
            <v-card-text class="text--primary">
              <v-row>
                <v-col cols="12">
                  <div class="text--primary font-weight-bold">
                    Basic Information
                  </div>
                </v-col>

                <v-col cols="4">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Blog Name
                    (TH)
                  </div>
                  <InputText
                    labelName=""
                    v-model="form.blog_name_th"
                    :rules="rules.blog_name_th"
                    :disabled="false"
                  />
                </v-col>
                <v-col cols="4">
                  <div class="font-size14">
                    <span class="font-size14 red--text me-1">*</span>Blog Name
                    (EN)
                  </div>
                  <div class="mt-2">
                    <InputText
                      labelName=""
                      v-model="form.blog_name_en"
                      :rules="rules.blog_name_en"
                      :disabled="false"
                    />
                  </div>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="6">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Blog Period
                  </div>
                  <InputDatePeriod
                    v-model="form.blog_period"
                    :rules="rules.blog_period"
                  />
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="6">
                  <div class="font-size14 mb-2">Description (TH)</div>
                  <div>
                    <TiptapEditor v-model="form.blog_description_th" />
                  </div>
                </v-col>
                <v-col cols="6">
                  <div class="font-size14 mb-2">Description (EN)</div>
                  <div>
                    <TiptapEditor v-model="form.blog_description_en" />
                  </div>
                </v-col>
              </v-row>

              <!-- blog image -->
              <v-row>
                <v-col cols="6">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span> Cover
                    image
                  </div>
                  <div
                    class="card-dropzone"
                    :class="{ 'has-image': imageUrl, 'has-error': error_image }"
                    style="--dz-aspect: 312 / 180"
                    @click="triggerFileInput"
                  >
                    <img v-if="imageUrl" :src="imageUrl" class="dropzone-img" />
                    <div v-else class="dropzone-empty">
                      <v-icon size="36" color="grey lighten-1">mdi-image-plus</v-icon>
                      <div class="dropzone-title">คลิกเพื่ออัปโหลดรูปปก</div>
                      <div class="dropzone-hint">
                        PNG / JPG · สูงสุด 10MB · แนะนำ 312 × 180 px
                      </div>
                    </div>
                    <div v-if="imageUrl" class="dropzone-overlay">
                      <v-icon color="white" small class="me-1">mdi-camera-retake</v-icon>
                      เปลี่ยนรูป
                    </div>
                    <input
                      type="file"
                      ref="fileInput"
                      @change="handleFileUpload"
                      accept="image/*"
                      style="display: none"
                    />
                  </div>
                  <div v-if="error_image" class="error-message mt-1">
                    {{ error_image }}
                  </div>
                </v-col>
              </v-row>
              <!-- blog image -->
            </v-card-text>
          </v-tab-item>
        </v-tabs-items>
      </v-form>
    </v-card>
    <DialogCreate
      v-model="isDialogVisible"
      title="Create Blog?"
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
  blog_name_th: "",
  blog_name_en: "",
  blog_period: { start_date: "", end_date: "" },
  blog_description_th: "",
  blog_description_en: "",
  blog_image: "",
};

import input from "~/components/input";
import editor from "~/components/editor";
import select from "~/components/selectbox";
import LoadingVue from "~/components/Loading.vue";
import dialog from "~/components/dialog/";
import snackbar from "~/components/snackbar";

const { InputDate, InputDatePeriod, InputText, InputNumber } = input;
const { SelectInput } = select;
const { TiptapEditor } = editor;
const { SnackbarTimeout } = snackbar;
const { DialogCreate } = dialog;

export default {
  components: {
    InputDate,
    InputDatePeriod,
    InputText,
    InputNumber,
    SelectInput,
    TiptapEditor,
    LoadingVue,
    SnackbarTimeout,
    DialogCreate,
  },
  data() {
    return {
      // dialog
      category_list: [],
      form: this.$helpers.clone(blankForm),
      rules: {
        blog_name_th: [
          (val) => !!val || "กรุณากรอกข้อมูลชื่อ Blog เป็นภาษาไทย",
        ],
        blog_name_en: [
          (val) => !!val || "กรุณากรอกข้อมูลชื่อ Blog เป็นภาษาอังกฤษ",
        ],
        blog_period: [(val) => !!val || "กรุณากรอกช่วงวันที่"],
      },
      loading: false,
      error_image: "",
      selectedOption: 1,
      selectedRadio: 1,
      dialog: false,
      file: null,
      fileName: null,
      error_image: "",
      isDialogVisible: false,
      imageUrl: null,
      //snack bar
      snackbar: false,
      snackbar_text: "",
      snackbar_color: "",

      selectionTabs: null,
      // select
      tabs: [
        {
          id: 1,
          title: "Information",
        },
      ],
      disabled_remark: true,
      file_excel: null,
    };
  },

  methods: {
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    removeFile() {
      this.form.blog_image = null;
      //   this.$refs.fileInput.value = ""; // รีเซ็ต input file
    },
    handleFileUpload(event) {
      const file = event.target.files[0]; // เลือกไฟล์แรกที่อัพโหลด
      this.imageUrl = null;
      this.form.blog_image = null;
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            if (file.size > 10 * 1024 * 1024) {
              // 2MB in bytes
              this.error_image = "ขนาดไฟล์เกิน 10MB";
              // } else if (img.width > 312 || img.height > 180) {
              //   // Adjust dimensions to your requirement
              //   this.error_image =
              //     "ขนาดความละเอียดของภาพต้องไม่เกิน 312x180 พิกเซล";
            } else {
              this.form.blog_image = file;
              this.imageUrl = URL.createObjectURL(file); // Create a URL to display the image
              this.error_image = "";
            }
          };
          img.onerror = () => {
            this.error_image = "ไฟล์นี้ไม่ใช่ภาพหรือไม่สามารถโหลดได้";
          };
          img.src = e.target.result; // Set the source of the image to the FileReader result
        };
        reader.readAsDataURL(file); // Read the file as a Data URL
      }
    },
    async handleSubmit() {
      if (this.$refs.form.validate()) {
        try {
          this.loading = true;
          let formData = new FormData();
          formData.append("blog_name_th", this.form.blog_name_th);
          formData.append("blog_name_en", this.form.blog_name_en);
          formData.append(
            "period_from",
            this.form.blog_period.start_date
              ? new Date(this.form.blog_period.start_date)
              : null
          );
          formData.append(
            "period_to",
            this.form.blog_period.end_date
              ? new Date(this.form.blog_period.end_date)
              : null
          );
          formData.append("blog_description_th", this.form.blog_description_th);
          formData.append("blog_description_en", this.form.blog_description_en);
          formData.append("blog_image", this.form.blog_image);

          const res = await this.$axios.post("/blog/create", formData);

          if (res.data.status) {
            this.$router.push(`/casa/blog`);
          }
        } catch (error) {
          console.error(error);
        } finally {
          this.loading = false;
        }
      }
    },
    async get_category() {
      try {
        let res = await this.$axios.get(`/blog/category`);
        this.category_list = res.data.data;
      } catch (error) {}
    },
    //dialog
    handleDialogCreate() {
      if (!this.form.blog_image) {
        this.error_image = "กรุณาอัพโหลดรูปภาพ";
      }
      if (this.$refs.form.validate() && this.form.blog_image) {
        this.isDialogVisible = true;
      }
    },
    handleConfirm() {
      this.handleSubmit();
      this.isDialogVisible = false;
    },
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
