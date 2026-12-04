<template>
  <v-container grid-list-xs>
    <v-form ref="form" @submit.prevent="handleDialogCreate">
      <v-card outlined>
        <v-card-text>
          <v-row class="pa-2 text-right" no-gutters>
            <v-col>
              <v-btn outlined>Cancel</v-btn>
              <v-btn dark type="submit">Create</v-btn>
            </v-col>
          </v-row></v-card-text
        >
        <v-divider />
        <v-card-text class="pa-5 text--primary">
          <v-row cols="12" no-gutters>
            <v-col cols="4">
              <div>
                <span class="font-size14 red--text me-1">*</span> Banner Period
              </div>
              <div>
                <InputDatePeriod v-model="form.period" :rules="rules.period" />
              </div>
            </v-col>
          </v-row>
          <v-row cols="12">
            <v-col cols="4">
              <div>Title (TH)</div>
              <div>
                <InputText
                  labelName=""
                  :value="form.banner_name_th"
                  :rules="rules.banner_name_th"
                />
              </div>
            </v-col>
            <v-col cols="4">
              <div>Title (EN)</div>
              <div>
                <InputText
                  labelName=""
                  :value="form.banner_name_en"
                  :rules="rules.banner_name_en"
                />
              </div>
            </v-col>
          </v-row>
          <v-row cols="12" class="py-4" no-gutters>
            <v-col cols="6">
              <div>
                <span class="font-size14 red--text me-1">*</span> Banner Image
              </div>
              <div>
                <div
                  class="card-dropzone"
                  :class="{ 'has-image': imageUrl, 'has-error': error_image }"
                  style="--dz-aspect: 330 / 184"
                  @click="triggerFileInput"
                >
                  <img v-if="imageUrl" :src="imageUrl" class="dropzone-img" />
                  <div v-else class="dropzone-empty">
                    <v-icon size="36" color="grey lighten-1">mdi-image-plus</v-icon>
                    <div class="dropzone-title">คลิกเพื่ออัปโหลดรูปแบนเนอร์</div>
                    <div class="dropzone-hint">
                      PNG / JPG · สูงสุด 2MB · แนะนำ 330 × 184 px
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
              </div>
            </v-col>
          </v-row>
          <v-row cols="12" no-gutters>
            <v-col cols="4">
              <div><span class="font-size14 red--text me-1">*</span> Type</div>
              <v-select
                :items="items_selection"
                v-model="form.banner_action"
                :rules="rules.banner_action"
                label="Select"
                item-text="text"
                item-value="value"
                single-line
                outlined
                dense
              ></v-select>
            </v-col>
          </v-row>
          <v-row
            v-if="form.banner_action === 'Open web view'"
            cols="12"
            class="py-4"
            no-gutters
          >
            <v-col cols="4">
              <v-row class="justify-lg-space-between" no-gutters>
                <div><span class="font-size14 red--text me-1">*</span> URL</div>
                <a :href="form.banner_url || '#'">open link</a>
              </v-row>

              <div>
                <v-text-field
                  v-model="form.banner_url"
                  :rules="rules.banner_url"
                  label=""
                  single-line
                  outlined
                  dense
                ></v-text-field>
              </div>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-form>

    <DialogCreate
      v-model="isDialogVisible"
      title="Create Banner?"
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
  banner_name_th: "",
  banner_name_en: "",
  banner_image: "",
  period_type: "no_period",
  period: { start_date: "", end_date: "" },
  banner_action: "",
  banner_url: "",
};
import input from "~/components/input";
import dialog from "~/components/dialog";
import snackbar from "~/components/snackbar";
import LoadingVue from "~/components/Loading.vue";
import ConfigBanner from "~/configs/banner";

const { InputDate, InputDatePeriod, InputText } = input;
const { DialogCreate } = dialog;
const { SnackbarTimeout } = snackbar;
const { Type } = ConfigBanner;

export default {
  name: "CreateBanner",
  components: {
    DialogCreate,
    InputDate,
    InputDatePeriod,
    LoadingVue,
    InputText,
    SnackbarTimeout,
  },
  data() {
    return {
      file: null,
      selection: null,
      form: this.$helpers.clone(blankForm),
      rules: {
        banner_name_th: [
          (val) => !!val || "กรุณากรอกข้อมูลชื่อ Banner เป็นภาษาไทย",
        ],
        banner_name_en: [
          (val) => !!val || "กรุณากรอกข้อมูลชื่อ Banner เป็นภาษาอังกฤษ",
        ],
        banner_action: [(val) => !!val || "กรุณาระบุประเภท"],
        period: [(val) => !!val || "กรุณาระบุช่วงวันที่"],
        banner_url: [
          (val) =>
            this.form.banner_action === "No Active" ||
            !!val ||
            "กรุณาระบุ Banner URL",
        ],
      },
      items_selection: Type,
      error_image: "",
      isDialogVisible: false,
      imageUrl: null,
      //snack bar
      snackbar: false,
      snackbar_text: "",
      snackbar_color: "",
    };
  },
  methods: {
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    handleFileUpload(event) {
      const file = event.target.files[0]; // เลือกไฟล์แรกที่อัพโหลด
      this.imageUrl = null;
      this.form.banner_image = null;
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            if (file.size > 2 * 1024 * 1024) {
              // 2MB in bytes
              this.error_image = "ขนาดไฟล์เกิน 2MB";
            // } else if (img.width > 330 || img.height > 184) {
            //   // Adjust dimensions to your requirement
            //   this.error_image =
            //     "ขนาดความละเอียดของภาพต้องไม่เกิน 330x184 พิกเซล";
            } else {
              this.form.banner_image = file;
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
    removeFile() {
      this.form.banner_image = null;
      this.imageUrl = null;
    },
    downloadFile() {
      // ฟังก์ชันสำหรับดาวน์โหลดไฟล์ที่อัปโหลด (จำลอง)
      alert("Downloading " + this.form.banner_image.name);
    },
    handleDialogCreate() {
      if (!this.form.banner_image) {
        this.error_image = "กรุณาอัปโหลดรูปภาพ";
      }
      if (this.$refs.form.validate() && this.form.banner_image) {
        this.isDialogVisible = true;
      }
    },
    handleConfirm() {
      this.create();
      this.isDialogVisible = false;
    },
    async create() {
      try {
        this.loading = true;
        let formData = new FormData();
        formData.append("section", this.form.section);
        formData.append("banner_name_th", this.form.banner_name_th);
        formData.append("banner_name_en", this.form.banner_name_en);
        formData.append("banner_image", this.form.banner_image);
        formData.append("period_type", this.form.period_type);
        formData.append(
          "period_from",
          this.form.period.start_date
            ? new Date(this.form.period.start_date)
            : null
        );
        formData.append(
          "period_to",
          this.form.period.end_date ? new Date(this.form.period.end_date) : null
        );
        formData.append("banner_action", this.form.banner_action);
        formData.append("banner_url", this.form.banner_url);

        const res = await this.$axios.post("/banner/create", formData);
        if (res.data.status) {
          this.snackbar = true;
          this.snackbar_color = `success`;
          this.snackbar_text = `สร้างสำเร็จ`;
          this.$router.push(`/banner/section/${this.form.section}`);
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
    },
  },
  watch: {
    form: {
      handler(val) {
        if (val.banner_image) {
          this.error_image = "";
        }
      },
      deep: true,
    },
  },
  mounted() {
    this.form.section = this.$route.params.id;
  },
};
</script>

<style>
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
