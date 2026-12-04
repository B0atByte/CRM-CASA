<template>
  <div>
    <v-card outlined>
      <v-card-text>
        <v-row no-gutters>
          <div class="text-h6">View detail</div>
        </v-row>
        <v-row no-gutters>
          <v-col cols="3">
            <div>Period</div>
            <div class="font-size14">
              {{
                form.blog_period.start_date
                  ? $helpers.formatBuddhistDate(form.blog_period.start_date)
                  : ""
              }}
              -
            </div>
            <div>
              {{
                form.blog_period.end_date
                  ? $helpers.formatBuddhistDate(form.blog_period.end_date)
                  : ""
              }}
            </div>
          </v-col>
          <v-col cols="3">
            <div>Status</div>
            <div>
              <div :class="statusClass(form.status)">
                {{ form.status || "-" }}
              </div>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <v-container grid-list-xs
      ><v-card outlined>
        <v-form ref="form">
          <v-card-text>
            <v-row no-gutters>
              <v-spacer></v-spacer>

              <v-col v-if="is_disabled" class="text-right">
                <v-btn
                  v-if="form.status == 'Unpublished'"
                  outlined
                  @click="changeStatus('Published')"
                >
                  Published
                </v-btn>
                <v-btn
                  v-if="form.status == 'Published'"
                  outlined
                  @click="changeStatus('Unpublished')"
                >
                  Unpublished
                </v-btn>
                <v-btn class="mr-2" dark @click="editData">Edit</v-btn>
              </v-col>
              <v-col v-else class="text-right">
                <v-btn outlined @click="editData"> Cancel </v-btn>
                <v-btn class="mr-2" dark @click="handleDialogUpdate"
                  >Update</v-btn
                >
              </v-col>
            </v-row>
          </v-card-text>
          <v-divider></v-divider>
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
                  :disabled="is_disabled"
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
                    :disabled="is_disabled"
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
                  :disabled="is_disabled"
                />
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="6">
                <div class="font-size14 mb-2">Description (TH)</div>
                <div>
                  <TiptapEditor
                    v-model="form.blog_description_th"
                    :disabled="is_disabled"
                  />
                </div>
              </v-col>
              <v-col cols="6">
                <div class="font-size14 mb-2">Description (EN)</div>
                <div>
                  <TiptapEditor
                    v-model="form.blog_description_en"
                    :disabled="is_disabled"
                  />
                </div>
              </v-col>
            </v-row>

            <!-- blog image -->
            <v-row>
              <v-col cols="6">
                <div class="font-size14 mb-2">
                  <span class="font-size14 red--text me-1">*</span> Cover image
                </div>
                <div
                  class="card-dropzone"
                  :class="{
                    'has-image': imageUrl,
                    'has-error': error_image,
                    'is-readonly': is_disabled,
                  }"
                  style="--dz-aspect: 312 / 180"
                  @click="!is_disabled && triggerFileInput()"
                >
                  <img
                    v-if="imageUrl"
                    :src="imageUrl"
                    class="dropzone-img"
                    crossorigin="anonymous"
                  />
                  <div v-else class="dropzone-empty">
                    <v-icon size="36" color="grey lighten-1">mdi-image-plus</v-icon>
                    <div class="dropzone-title">
                      {{ is_disabled ? "ไม่มีรูปปก" : "คลิกเพื่ออัปโหลดรูปปก" }}
                    </div>
                    <div v-if="!is_disabled" class="dropzone-hint">
                      PNG / JPG · สูงสุด 10MB · แนะนำ 312 × 180 px
                    </div>
                  </div>
                  <div v-if="imageUrl && !is_disabled" class="dropzone-overlay">
                    <v-icon color="white" small class="me-1">mdi-camera-retake</v-icon>
                    เปลี่ยนรูป
                  </div>
                  <input
                    type="file"
                    ref="fileInput"
                    @change="handleFileUpload"
                    accept="image/*"
                    style="display: none"
                    :disabled="is_disabled"
                  />
                </div>
                <div v-if="error_image" class="error-message mt-1">
                  {{ error_image }}
                </div>
              </v-col>
            </v-row>

            <!-- blog image -->
          </v-card-text>
        </v-form>
      </v-card>
      <DialogEdit
        v-model="isDialogVisible"
        title="Edit Blog?"
        @confirm="handleConfirm"
      />
      <SnackbarTimeout
        v-model="snackbar"
        :color="snackbar_color"
        :text="snackbar_text"
      />
    </v-container>
  </div>
</template>

<script>
import input from "~/components/input/";
import editor from "~/components/editor";
import cardupload from "~/components/cardupload";
import dialog from "~/components/dialog/";
import snackbar from "~/components/snackbar";

const { DialogEdit } = dialog;
const { InputText, InputDatePeriod } = input;
const { TiptapEditor } = editor;
const { UploadVdo } = cardupload;
const { SnackbarTimeout } = snackbar;

const blankForm = {
  blog_id: null,
  status: "",
  blog_name_th: "",
  blog_name_en: "",
  blog_period: { start_date: "", end_date: "" },
  blog_description_th: "",
  blog_description_en: "",
  blog_image: "",
};

export default {
  components: {
    InputText,
    TiptapEditor,
    UploadVdo,
    InputDatePeriod,
    DialogEdit,
    SnackbarTimeout,
  },
  name: "EditStory",
  data() {
    return {
      loading: false,
      form: { ...blankForm },
      rules: {
        blog_name_th: [
          (val) => !!val || "กรุณากรอกข้อมูลชื่อ Blog เป็นภาษาไทย",
        ],
        blog_name_en: [
          (val) => !!val || "กรุณากรอกข้อมูลชื่อ Blog เป็นภาษาอังกฤษ",
        ],
        blog_period: [(val) => !!val || "กรุณากรอกช่วงวันที่"],
      },
      is_disabled: true,
      error_image: "",
      isDialogVisible: false,
      imageUrl: null,
      //snack bar
      snackbar: false,
      snackbar_text: "",
      snackbar_color: "",
      url_pool: "",
    };
  },
  methods: {
    statusClass(status) {
      return {
        "div-status-green": status === "Published",
        "div-status-red": status === "Failed",
        "div-status-blue": status === "Scheduled",
        "div-status-gray": status === "Unpublished",
      };
    },
    async handleLoad() {
      try {
        this.loading = true;
        let res = await this.$axios.get(
          `/blog/detail/${this.$route.params.id}`
        );
        if (res && res.status) {
          const _data = res.data.data;
          const formValues = {
            blog_id: _data.BLOG_ID,
            status: _data.STATUS,
            blog_name_th: _data.BLOG_NAME_TH,
            blog_name_en: _data.BLOG_NAME_EN,
            blog_period: {
              start_date: _data.PERIOD_FROM,
              end_date: _data.PERIOD_TO,
            },
            blog_description_th: _data.BLOG_DESC_TH,
            blog_description_en: _data.BLOG_DESC_EN,
            blog_image: _data.BLOG_IMAGE,
          };
          this.form = { ...formValues };
          if (_data.BLOG_IMAGE)
            this.imageUrl = `${this.url_pool}/blogs/${_data.BLOG_IMAGE}`;
        }
      } catch (error) {
        this.form = { ...blankForm };
      } finally {
        this.loading = false;
      }
    },
    //for form upload image
    triggerFileInput() {
      this.$refs.fileInput.click();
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
    //
    editData() {
      this.is_disabled = !this.is_disabled;
    },
    async handleSubmit() {
      try {
        let formData = new FormData();

        formData.append("blog_id", this.form.blog_id);
        formData.append("status", this.form.status);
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
        const res = await this.$axios.post(`/blog/update`, formData);
        this.is_disabled = true;
      } catch (err) {
        console.error(err);
      }
    },
    async changeStatus(status) {
      try {
        await this.$axios.patch("/blog/changeStatus", {
          blog_id: this.form.blog_id,
          status: status,
        });
        await this.handleLoad();
      } catch (error) {
        console.error(error);
      }
    },
    handleDialogUpdate() {
      if (!this.form.blog_image) {
        this.error_image = "กรุณาอัปโหลดรูปภาพ";
      }
      if (this.$refs.form.validate() && this.form.blog_image) {
        this.isDialogVisible = true;
      }
    },
    handleConfirm() {
      this.handleSubmit();
      this.isDialogVisible = false;
    },
    initial() {
      this.handleLoad();
    },
  },
  mounted() {
    this.initial();
    this.url_pool = process.env.API_URL_POOL;
  },
};
</script>

<style>
.status {
  display: inline-block;
  background-color: #f0f5ff;
  padding: 5px 10px;
  border-radius: 5px;
  text-align: center;
}
.div-status-green {
  display: inline-block;
  background-color: #f0fff0;
  color: #00c853;
  border: 1px solid #00c853;
  padding: 5px 10px;
  border-radius: 5px;
  text-align: center;
}
.div-status-blue {
  display: inline-block;
  background-color: #f0f5ff;
  color: #2f54eb;
  border: 1px solid #2f54eb;
  padding: 5px 10px;
  border-radius: 5px;
  text-align: center;
}
.div-status-red {
  display: inline-block;
  background-color: #fff0f0;
  color: #d32f2f;
  border: 1px solid #d32f2f;
  padding: 5px 10px;
  border-radius: 5px;
  text-align: center;
}
.div-status-gray {
  display: inline-block;
  background-color: #f2f2fd;
  color: #757575;
  border: 1px solid #757575;
  padding: 5px 10px;
  border-radius: 5px;
  text-align: center;
}
</style>

<style scoped>
.file-upload {
  height: 200px;
  width: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 8px;
}

.video-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>
