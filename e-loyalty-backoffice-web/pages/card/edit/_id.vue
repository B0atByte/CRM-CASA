<template>
  <v-container grid-list-xs>
    <v-card outlined>
      <v-card-text>
        <v-row>
          <v-col>
            <v-tabs v-model="selectionTabs" color="back">
              <v-tab v-for="tab in tabs" :key="tab.id">{{ tab.title }}</v-tab>
            </v-tabs>
          </v-col>
        </v-row>
      </v-card-text>
      <v-divider />
      <v-card-text>
        <v-tabs-items v-model="selectionTabs">
          <v-tab-item :key="1">
            <v-form ref="form" @submit.prevent="handleDialogEdit" class="my-2">
              <v-row>
                <v-col
                  v-if="selectionTabs === 0 && is_disabled"
                  class="text-right"
                >
                  <v-btn class="mr-2" dark @click="editForm">Edit</v-btn>
                </v-col>
                <v-col
                  v-else-if="selectionTabs === 0 && !is_disabled"
                  class="text-right"
                >
                  <v-btn outlined @click="cancelForm"> Cancel </v-btn>
                  <v-btn class="mr-2" dark @click="handleDialogEdit"
                    >Update</v-btn
                  >
                </v-col>
              </v-row>

              <!-- <v-row class="pa-2" no-gutters>
              <v-col cols="12">
                <div class="font-weight-bold">Card code</div>
              </v-col>
              <v-col cols="12" class="mt-2">
                <div><span class="red--text">*</span> Card code source</div>
              </v-col>
              <v-col cols="6" class="mt-2">
                <div>External source</div>
                <v-card outlined class="uploaded-file-card">
                  <v-card-text class="d-flex align-center">
                    <v-icon>mdi-attachment</v-icon>
                    <v-spacer></v-spacer>
                    <v-btn icon>
                      <v-icon>mdi-delete</v-icon>
                    </v-btn>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row> -->
              <v-row class="pa-2" no-gutters>
                <v-col cols="12">
                  <div class="text--primary font-weight-bold">
                    Basic Information
                  </div>
                </v-col>
              </v-row>
              <v-row class="px-2">
                <v-col cols="12" md="6">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span> หน้าบัตร
                  </div>
                  <div
                    class="card-dropzone"
                    :class="{
                      'has-image': imageFrontUrl,
                      'has-error': error_image_front,
                      'is-readonly': is_disabled,
                    }"
                    @click="!is_disabled && triggerFileInput('front')"
                  >
                    <img
                      v-if="imageFrontUrl"
                      :src="imageFrontUrl"
                      class="dropzone-img"
                      crossorigin="anonymous"
                    />
                    <div v-else class="dropzone-empty">
                      <v-icon size="36" color="grey lighten-1">mdi-image-plus</v-icon>
                      <div class="dropzone-title">
                        {{
                          is_disabled
                            ? "ไม่มีรูปหน้าบัตร"
                            : "คลิกเพื่ออัปโหลดรูปหน้าบัตร"
                        }}
                      </div>
                      <div v-if="!is_disabled" class="dropzone-hint">
                        PNG / JPG · สูงสุด 10MB · แนะนำ 312 × 180 px
                      </div>
                    </div>
                    <div
                      v-if="imageFrontUrl && !is_disabled"
                      class="dropzone-overlay"
                    >
                      <v-icon color="white" small class="me-1"
                        >mdi-camera-retake</v-icon
                      >
                      เปลี่ยนรูป
                    </div>
                    <input
                      type="file"
                      ref="fileInputFront"
                      @change="handleFileUpload($event, 'front')"
                      accept="image/*"
                      style="display: none"
                      :disabled="is_disabled"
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
                    :class="{
                      'has-image': imageBackUrl,
                      'has-error': error_image_back,
                      'is-readonly': is_disabled,
                    }"
                    @click="!is_disabled && triggerFileInput('back')"
                  >
                    <img
                      v-if="imageBackUrl"
                      :src="imageBackUrl"
                      class="dropzone-img"
                      crossorigin="anonymous"
                    />
                    <div v-else class="dropzone-empty">
                      <v-icon size="36" color="grey lighten-1">mdi-image-plus</v-icon>
                      <div class="dropzone-title">
                        {{
                          is_disabled
                            ? "ไม่มีรูปหลังบัตร"
                            : "คลิกเพื่ออัปโหลดรูปหลังบัตร"
                        }}
                      </div>
                      <div v-if="!is_disabled" class="dropzone-hint">
                        PNG / JPG · สูงสุด 10MB · แนะนำ 312 × 180 px
                      </div>
                    </div>
                    <div
                      v-if="imageBackUrl && !is_disabled"
                      class="dropzone-overlay"
                    >
                      <v-icon color="white" small class="me-1"
                        >mdi-camera-retake</v-icon
                      >
                      เปลี่ยนรูป
                    </div>
                    <input
                      type="file"
                      ref="fileInputBack"
                      @change="handleFileUpload($event, 'back')"
                      accept="image/*"
                      style="display: none"
                      :disabled="is_disabled"
                    />
                  </div>
                  <div v-if="error_image_back" class="error-message mt-1">
                    {{ error_image_back }}
                  </div>
                </v-col>
              </v-row>

              <v-row class="px-2">
                <v-col cols="6">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Card name
                    (TH)
                  </div>
                  <InputText
                    labelName=""
                    v-model="form.card_name_th"
                    :rules="rules.card_name_th"
                    :disabled="is_disabled"
                    
                  />
                </v-col>
                <v-col cols="6">
                  <div class="font-size14">
                    <span class="font-size14 red--text me-1">*</span>Card name
                    (EN)
                  </div>
                  <div class="mt-2">
                    <InputText
                      labelName=""
                      v-model="form.card_name_en"
                      :rules="rules.card_name_en"
                      :disabled="is_disabled"
                      
                    />
                  </div>
                </v-col>
              </v-row>
              <v-row class="px-2">
                <v-col cols="6">
                  <div><span class="red--text">*</span> Card Expired date</div>
                  <InputDate
              v-model="form.card_expire_date"
              :rules="rules.card_expire_date"
            />
                </v-col>
              </v-row>
              <v-row class="px-2 mb-1">
                <v-col cols="6">
                  <div class="font-size14 mb-2">Card Description (TH)</div>
                  <TiptapEditor
                    v-model="form.card_description_th"
                    :disabled="is_disabled"
                    
                  />
                </v-col>
                <v-col cols="6">
                  <div class="font-size14 mb-2">Card Description (EN)</div>
                  <TiptapEditor
                    v-model="form.card_description_en"
                    :disabled="is_disabled"
                    
                  />
                </v-col>
              </v-row>
            </v-form>
          </v-tab-item>

          <v-tab-item :key="2">
            <v-form ref="search" @submit.prevent="handleSearch" class="my-2">
              <v-row align="center" no-gutters>
                <v-col cols="2">
                  <v-select
                    label="Select"
                    v-model="search.search_fields"
                    :items="selectionSearch"
                    item-text="label"
                    item-value="value"
                    outlined
                    single-line
                    dense
                    hide-details
                  ></v-select>
                </v-col>
                <v-col cols="3">
                  <v-text-field
                    label="Search"
                    v-model="search.search_string"
                    single-line
                    outlined
                    dense
                    hide-details
                    disabled
                  ></v-text-field>
                </v-col>

                <v-col class="text-right">
                  <v-btn color="success" type="submit" outlined>
                    <v-icon left>mdi-magnify</v-icon>
                    Search
                  </v-btn>
                  <v-btn outlined @click="handleResetSearch">Reset</v-btn>
                </v-col>
              </v-row>
              <v-row align="center" class="mt-2" no-gutters>
                <v-col cols="1" class="pl-4">Status</v-col>
                <v-col cols="4">
                  <v-select
                    label="Select"
                    v-model="search.status"
                    :items="selectionStatus"
                    item-text="label"
                    item-value="value"
                    outlined
                    single-line
                    dense
                    hide-details
                  ></v-select>
                </v-col>
                <v-col
                  cols="3"
                  offset="4"
                  class="d-flex justify-end text-right"
                >
                  <v-btn class="ml-2" outlined @click="handleReport"
                    ><v-icon>mdi-microsoft-excel</v-icon> Export excel
                  </v-btn>
                </v-col>
              </v-row>
            </v-form>
            <v-divider />
            <v-row cols="12" align="center" class="pa-2" no-gutters>
              <v-col> {{ this.pageData.totalItem }} Results </v-col>
              <v-spacer></v-spacer>
              <v-col class="text-right">
                <v-btn dark @click="dialogAddCode = true">+ Add Code</v-btn>
              </v-col>
            </v-row>
            <TableCardCode
              :headers="headers"
              :items="items"
              :page="pageData.page"
              :totalPage="pageData.totalPage"
              :limitPage="pageData.limitPage"
              @page-change="handlePageChange"
              @change_status="change_status"
            />
          </v-tab-item>
        </v-tabs-items>
      </v-card-text>
    </v-card>

    <DialogStatus v-model="dialogStatus" :title="'Edit Card'" />

    <DialogAddCode v-model="dialogAddCode" @save="addCardItem" />

    <DialogReport
      v-model="isDialogDownload"
      :dataDownload="dataDownload"
      :fileName="`card-${$helpers.formatBuddhistDate(new Date())}`"
      :loading="loadingDownload"
    />
    <DialogEdit
      v-model="isDialogVisible"
      title="Edit Card"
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
import dialog from "~/components/dialog/";
import table from "~/components/table/";
import input from "~/components/input";
import editor from "~/components/editor";
import snackbar from "~/components/snackbar";
import ConfigTable from "~/configs/table";

const { DialogStatus, DialogAddCode, DialogReport, DialogEdit } = dialog;
const { TableCardCode } = table;
const { InputText, InputDate, InputDatePeriod } = input;
const { TiptapEditor } = editor;
const { CardCode } = ConfigTable;
const { SnackbarTimeout } = snackbar;

const blankForm = {
  section: "",
  card_name_th: "",
  card_name_en: "",
  card_type: "",
  card_category: "",
  card_expire_date: "",
  card_description_th: "",
  card_description_en: "",
  card_front_image: "",
  card_back_image: "",
  card_use_point: 0,
  card_quantity: 0,
  card_effective_day_type: "",
  card_effective_day: "",
  card_redeem_limit_type: "",
  card_redeem_limit: 0,
  card_expire_day_type: "",
  card_expire_date: "",
  card_expire_day: "",
  card_naming_prefix_type: "",
  card_naming_prefix: "",
  card_code_digit_type: "",
  card_code_digit: 8,
  card_remark: "",
  card_generate_type: 1,
  card_file_excel: "",
};

const defaultPagination = {
  page: 1,
  totalPage: 1,
  limitPage: 20,
  totalItem: 0,
};

const defaultSearchItem = {
  card_expire_period: { start_date: "", end_date: "" },
  status: "",
  search_fields: ["CUSTOMER_NAME", "CARD_CODE", "MOBILE"],
  search_string: "",
};

export default {
  components: {
    DialogEdit,
    DialogReport,
    DialogStatus,
    TableCardCode,
    DialogAddCode,
    InputText,
    InputDate,
    TiptapEditor,
    InputDatePeriod,
    SnackbarTimeout,
  },
  name: "EditCard",
  data() {
    return {
      selectionTabs: 0,
      tabs: [
        {
          id: 1,
          title: "Information",
        },
        {
          id: 2,
          title: "Card codes",
        },
      ],
      //Information
      is_disabled: true,
      dialogAddCode: false,
      dialogStatus: false,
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
      error_image_front: "",
      error_image_back: "",
      imageFrontUrl: null,
      imageBackUrl: null,
      url_pool: process.env.API_URL_POOL,
      isDialogVisible: false,
      //Card Codes
      headers: CardCode,
      items: [],
      pageData: { ...defaultPagination },
      search: { ...defaultSearchItem },
      selectionSearch: [
        {
          label: "All",
          value: ["CUSTOMER_NAME", "CARD_CODE", "MOBILE"],
        },
        { label: "Customer Name", value: ["CUSTOMER_NAME"] },
        { label: "Card code", value: ["CARD_CODE"] },
        { label: "Phone number", value: ["MOBILE"] },
      ],
      selectionStatus: [
        { label: "Active", value: true },
        { label: "Inactive", value: false },
      ],
      //Export Data
      isDialogDownload: false,
      dataDownload: [],
      loadingDownload: false,
      //snack bar
      snackbar: false,
      snackbar_text: "",
      snackbar_color: "",
    };
  },
  methods: {
    //information
    editForm() {
      this.is_disabled = !this.is_disabled;
    },
    cancelForm() {
      this.handleLoad();
      this.is_disabled = true;
    },
    triggerFileInput(type) {
      if (type === "front") {
        this.$refs.fileInputFront.click();
      } else {
        this.$refs.fileInputBack.click();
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
    async handleLoad(page = 1) {
      try {
        let res = await this.$axios.get(
          `/card/detail/${this.$route.params.id}`
        );
        const _data = res.data.data;

        const formValues = {
          card_id: _data.CARD_ID,
          card_status: _data.CARD_STATUS,
          card_name_th: _data.CARD_NAME_TH,
          card_name_en: _data.CARD_NAME_EN,
          card_expire_date: _data.CARD_EXPIRE_DATE,
          card_description_th: _data.CARD_DESC_TH,
          card_description_en: _data.CARD_DESC_EN,
          card_front_image: _data.CARD_FRONT_IMAGE,
          card_back_image: _data.CARD_BACK_IMAGE,
        };
        this.form = { ...formValues };
        if (_data.CARD_FRONT_IMAGE)
          this.imageFrontUrl = `${this.url_pool}/vip/${_data.CARD_FRONT_IMAGE}`;
        if (_data.CARD_BACK_IMAGE)
          this.imageBackUrl = `${this.url_pool}/vip/${_data.CARD_BACK_IMAGE}`;
      } catch (error) {
        this.form = { ...blankForm };
      } finally {
        this.loading = false;
      }
    },
    handleDialogEdit() {
      if (this.$refs.form.validate()) {
        this.isDialogVisible = true;
      }
    },
    async handleConfirm() {
      await this.handleUpdate();
      this.isDialogVisible = false;
    },
    async handleUpdate() {
      if (this.$refs.form.validate()) {
        try {
          const formData = new FormData();
          formData.append("card_id", this.form.card_id);
          formData.append("card_name_th", this.form.card_name_th);
          formData.append("card_name_en", this.form.card_name_en);
          formData.append("card_expire_date", this.form.card_expire_date);
          formData.append("card_description_th", this.form.card_description_th);
          formData.append("card_description_en", this.form.card_description_en);
          formData.append("card_front_image", this.form.card_front_image);
          formData.append("card_back_image", this.form.card_back_image);
          let res = await this.$axios.post(`/card/update`, formData);

          if (res.data.status) {
            this.is_disabled = true;
            this.snackbar = true;
            this.snackbar_color = `success`;
            this.snackbar_text = `อัปเดตสำเร็จ`;
            this.$router.push(`/card`);
          } else {
            this.snackbar = true;
            this.snackbar_color = `error`;
            this.snackbar_text = `${res.data.message}`;
          }
        } catch (error) {
          this.form = { ...blankForm };
          this.snackbar = true;
          this.snackbar_color = `error`;
          this.snackbar_text = `เกิดข้อผิดพลาด ${error}`;
        } finally {
          this.loading = false;
        }
      }
    },
    initial() {
      this.handleLoad();
    },
    //handle file excel
    triggerFileInputExcel() {
      this.$refs.fileInputExcel.click();
    },
    handleFileUploadExcel(event) {
      const file = event.target.files[0];
      this.form.coupon_file_excel = file;
      this.file_excel_name = file?.name;
    },
    removeFileExcel() {
      this.form.coupon_file_excel = null;
      this.file_excel_name = null;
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
    //Card Codes
    async handleLoadCardItem(page = 1) {
      try {
        const search = {
          page,
          card_id: this.$route.params.id,
          ...this.search,
        };
        let res = await this.$axios.post(`/card/search_card_item`, search);
        const _data = res.data.data;
        //set data for pagination
        this.pageData.page = page;
        this.pageData.totalPage = _data.total_page;
        this.pageData.limitPage = _data.limit_page;
        this.pageData.totalItem = _data.total_item;
        //set data for table
        this.items = _data.items || [];
      } catch (error) {
        this.pageData = { ...defaultPagination };
        this.items = [];
      } finally {
        this.loading = false;
      }
    },
    async change_status(item) {
      try {
        const res = await this.$axios.patch("/card/card_item_change_status", {
          card_item_id: item.CARD_ITEM_ID,
          status: !!item.STATUS,
        });

        if (res.data.status) {
          this.snackbar = true;
          this.snackbar_color = `success`;
          this.snackbar_text = `อัปเดตสำเร็จ`;
          await this.handleLoadCardItem();
        }
      } catch (error) {
        this.snackbar = true;
        this.snackbar_color = `error`;
        this.snackbar_text = `เกิดข้อผิดพลาด ${error}`;
      }
    },
    handlePeriod(fill, val) {
      this.search = { ...this.search, [fill]: { ...val } };
    },
    handleSearch() {
      this.handleLoadCardItem();
    },
    handlePageChange(value) {
      this.handleLoadCardItem(value)
    },
    handleResetSearch() {
      this.search = { ...defaultSearchItem };
    },
    //add Card Item
    async addCardItem(val) {
      try {
        const formValues = {
          card_id: this.$route.params.id,
          card_code: val.card_code,
          mobile: val.mobile,
        };
        let res = await this.$axios.post(`/card/create_card_item`, formValues);

        if (res.data.status) {
          this.snackbar = true;
          this.snackbar_color = `success`;
          this.snackbar_text = `สร้างสำเร็จ`;
          this.handleLoadCardItem();
        } else {
          this.snackbar = true;
          this.snackbar_color = `error`;
          this.snackbar_text = `${res.data.message}`;
        }
      } catch (error) {
        this.snackbar = true;
        this.snackbar_color = `error`;
        this.snackbar_text = `เกิดข้อผิดพลาด ${error}`;
      }
    },
    //Export Data
    async handleDataDownload() {
      this.loadingDownload = true;
      try {
        const search = {
          card_id: this.$route.params.id,
          ...this.search,
        };
        let res = await this.$axios.post(`/card/report_card_item`, search);
        const _data = res.data.data;
        //set data for table
        this.dataDownload = _data.items || [];
      } catch (error) {
        this.dataDownload = [];
      }finally {
        this.loadingDownload = false;
      }
    },
    handleReport() {
      this.isDialogDownload = true;
      this.handleDataDownload();
    },
  },
  watch: {
    selectionTabs(newValue) {
      if (newValue === 1) this.handleLoadCardItem();
    },
  },
  mounted() {
    this.initial();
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

.file-upload-card .v-icon {
  color: #757575;
}
</style>
