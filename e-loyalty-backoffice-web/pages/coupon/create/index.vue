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
        <v-divider />
        <v-tabs-items v-model="selectionTabs">
          <v-tab-item :key="1">
            <v-card-text class="text--primary">
              <div class="text--primary font-weight-bold">Coupon</div>
              <v-radio-group
                v-model="form.coupon_generate_type"
                :rules="rules.coupon_generate_type"
              >
                <div class="font-size14 mb-3">
                  <span class="font-size14 red--text me-1">*</span>Conpon code
                  source
                </div>
                <v-radio
                  id="form-coupon-generate-type-1"
                  label="Generate from Back Office"
                  class="mb-4"
                  value="1"
                />
                <v-card
                  v-if="form.coupon_generate_type === '1'"
                  class="pa-5 mb-5"
                >
                  <div class="py-4 text--primary font-weight-bold">Naming</div>
                  <v-row>
                    <v-col class="pa-2" cols="6">
                      <div class="font-size14 mb-2">
                        <span class="font-size14 red--text me-1">*</span>Prefix
                      </div>
                      <v-radio-group v-model="form.coupon_naming_prefix_type">
                        <v-radio
                          id="form-coupon-naming-prefix-type-none"
                          label="No prefix"
                          value="none"
                        />
                        <v-radio
                          id="form-coupon-naming-prefix-type-custom"
                          label="Custom"
                          value="custom"
                        />
                        <div class="ml-8">
                          <InputText
                            id="form-coupon-naming-prefix"
                            v-model="form.coupon_naming_prefix"
                            :rules="rules.coupon_naming_prefix"
                            :disabled="
                              form.coupon_naming_prefix_type === 'none'
                            "
                          />
                        </div>
                      </v-radio-group>
                    </v-col>
                    <v-col class="pa-2" cols="6">
                      <div class="font-size14 mb-2">
                        <span class="font-size14 red--text me-1">*</span>Coupon
                        code digit
                      </div>
                      <v-radio-group v-model="form.coupon_code_digit_type">
                        <v-radio label="Default (8 digit)" value="default" />
                        <v-radio label="Custom" value="custom" />
                        <div class="ml-8">
                          <InputNumber
                            labelName=""
                            v-model="form.coupon_code_digit"
                            :rules="rules.coupon_code_digit"
                            :disabled="form.coupon_code_digit_type !== 'custom'"
                          />
                        </div>
                      </v-radio-group>
                    </v-col>

                    <v-col class="pb-4" cols="12">
                      <div>Example: JASXXXXXXXXXXXXXXXX</div>
                    </v-col>
                  </v-row>
                </v-card>

                <v-radio
                  id="form-coupon-generate-type-2"
                  label="External source"
                  class="mb-4"
                  value="2"
                />
                <div v-if="form.coupon_generate_type === '2'" class="px-5 mb-5">
                  <InputFile
                    id="form-coupon-file-excel"
                    v-model="form.coupon_file_excel"
                    accept=".xlsx"
                    :rules="rules.coupon_file_excel"
                    :maxFile="50"
                  />
                  <v-btn
                    id="form-download-template"
                    class="mt-2"
                    outlined
                    @click="downloadTemplate"
                  >
                    <span class="text-body-2">download template</span>
                  </v-btn>
                </div>
              </v-radio-group>
              <v-row>
                <v-col cols="12">
                  <div class="text--primary font-weight-bold">
                    Basic Information
                  </div>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="4">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Coupon Code
                  </div>
                  <InputText
                    id="form-coupon-code"
                    labelName=""
                    v-model="form.coupon_code"
                    :rules="rules.coupon_code"
                    :disabled="false"
                    @input="handleChangeUppercase"
                  />
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="4">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Coupon name
                    (TH)
                  </div>
                  <InputText
                    id="form-coupon-name-th"
                    labelName=""
                    v-model="form.coupon_name_th"
                    :rules="rules.coupon_name_th"
                    :disabled="false"
                  />
                </v-col>
                <v-col cols="4">
                  <div class="font-size14">
                    <span class="font-size14 red--text me-1">*</span>Coupon name
                    (EN)
                  </div>
                  <div class="mt-2">
                    <InputText
                      id="form-coupon-name-en"
                      labelName=""
                      v-model="form.coupon_name_en"
                      :rules="rules.coupon_name_en"
                      :disabled="false"
                    />
                  </div>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="4">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Coupon
                    Category
                  </div>
                  <SelectInput
                    id="form-coupon-category"
                    labelName=""
                    v-model="form.coupon_category"
                    :items="meta.couponCategoryList"
                    :rules="rules.coupon_category"
                    item-text="COUPON_CATEGORY_NAME"
                    item-value="COUPON_CATEGORY_ID"
                    @input="
                      (val) => {
                        if (val == 1) form.coupon_use_point = 0;
                      }
                    "
                  />
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="4">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Coupon type
                  </div>
                  <SelectInput
                    id="form-coupon-type"
                    labelName=""
                    v-model="form.coupon_type"
                    :items="meta.typeList"
                    :rules="rules.coupon_type"
                    item-text="text"
                    item-value="value"
                  />
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="6">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Coupon
                    period
                  </div>
                  <InputDatePeriod
                    id="form-coupon-period"
                    v-model="form.coupon_period"
                    :disabled="false"
                    :rules="rules.coupon_period"
                  />
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="6">
                  <div class="font-size14 mb-2">Description (TH)</div>
                  <div>
                    <TiptapEditor
                      id="form-coupon-description-th"
                      v-model="form.coupon_description_th"
                    />
                  </div>
                </v-col>
                <v-col cols="6">
                  <div class="font-size14 mb-2">Description (EN)</div>
                  <div>
                    <TiptapEditor
                      id="form-coupon-description-en"
                      v-model="form.coupon_description_en"
                    />
                  </div>
                </v-col>
              </v-row>

              <!-- Coupon image -->

              <v-row>
                <v-col cols="6">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span> Cover
                    image
                  </div>
                  <!-- <InputImage v-model="form.coupon_image" :rules="rules.coupon_code"/> -->
                  <div
                    class="card-dropzone"
                    :class="{ 'has-image': imageUrl, 'has-error': error_image }"
                    style="--dz-aspect: 160 / 90"
                    @click="triggerFileInput"
                  >
                    <img v-if="imageUrl" :src="imageUrl" class="dropzone-img" />
                    <div v-else class="dropzone-empty">
                      <v-icon size="36" color="grey lighten-1">mdi-image-plus</v-icon>
                      <div class="dropzone-title">คลิกเพื่ออัปโหลดรูปปก</div>
                      <div class="dropzone-hint">
                        PNG / JPG · สูงสุด 10MB · แนะนำ 160 × 90 px
                      </div>
                    </div>
                    <div v-if="imageUrl" class="dropzone-overlay">
                      <v-icon color="white" small class="me-1">mdi-camera-retake</v-icon>
                      เปลี่ยนรูป
                    </div>
                    <input
                      id="form-cover-image"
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
              <v-row>
                <v-col cols="6">
                  <div class="text--primary font-weight-bold mb-3">
                    Coupon Setting
                  </div>
                </v-col>
              </v-row>
              <v-row class="mt-0">
                <v-col cols="12">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Coupon
                    category
                  </div>
                  <div class="ml-8 font-size14 mb-2">แลกคะแนน (J Point)</div>
                  <div class="ml-8 col-6 pa-0">
                    <InputNumber
                      id="form-coupon-use-point"
                      labelName=""
                      v-model="form.coupon_use_point"
                      :rules="rules.coupon_use_point"
                      :disabled="form.coupon_category === '1'"
                      :hide-details="true"
                    />
                  </div>
                </v-col>
                <v-col cols="12">
                  <div class="ml-8 font-size14 mb-2">
                    <span class="red--text me-1">*</span>Quantity
                  </div>
                  <div class="ml-8 col-6 pa-0">
                    <InputNumber
                      id="form-coupon-quantity"
                      labelName=""
                      v-model="form.coupon_quantity"
                      :rules="rules.coupon_quantity"
                      :disabled="false"
                      :hide-details="false"
                    />
                  </div>
                  <div class="ml-8">Total usable coupon for all customers</div>
                </v-col>
                <v-col cols="12">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Effective
                    Day
                  </div>
                  <v-radio-group
                    id="form-coupon-effective-day-type"
                    v-model="form.coupon_effective_day_type"
                    @change="
                      (val) => {
                        if (val !== 'custom') {
                          form.coupon_effective_day = null;
                        }
                      }
                    "
                    :rules="rules.coupon_effective_day_type"
                  >
                    <v-radio
                      id="form-coupon-effective-day-type-everyday"
                      label="Everyday"
                      value="everyday"
                    />
                    <v-radio
                      id="form-coupon-effective-day-type-custom"
                      label="Custom"
                      value="custom"
                    />
                    <div class="ml-5 pr-3 col-6">
                      <span class="d-block font-size14 mb-2">days</span>
                      <div class="mb-2">
                        <v-select
                          id="form-coupon-effective-day"
                          :items="meta.itemDate"
                          single-line
                          outlined
                          hide-details="auto"
                          multiple
                          required
                          dense
                          chips
                          deletable-chips
                          :disabled="
                            form.coupon_effective_day_type !== 'custom'
                          "
                          v-model="form.coupon_effective_day"
                          :rules="rules.coupon_effective_day"
                        >
                        </v-select>
                      </div>
                      <div>
                        Ex. This coupon can be only redeemed on every Monday
                      </div>
                    </div>
                  </v-radio-group>
                </v-col>
                <v-col cols="12">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Effective
                    Time
                  </div>
                  <v-radio-group
                    id="form-coupon-effective-time-type"
                    v-model="form.coupon_effective_time_type"
                    :rules="rules.coupon_effective_time_type"
                    @change="
                      (val) => {
                        if (val === 'allDay') {
                          form.coupon_effective_time_start = '';
                          form.coupon_effective_time_end = '';
                        }
                      }
                    "
                  >
                    <v-radio
                      id="form-coupon-effective-time-type-allDay"
                      label="All day"
                      value="allDay"
                    />
                    <v-radio
                      id="form-coupon-effective-time-type-custom"
                      label="Custom"
                      value="custom"
                    />
                    <div class="ml-2 col-6">
                      <div class="d-flex">
                        <InputTime
                          id="form-coupon-effective-time-start"
                          v-model="form.coupon_effective_time_start"
                          :disabled="
                            form.coupon_effective_time_type !== 'custom'
                          "
                          :rules="rules.coupon_effective_time_start"
                        />
                        <span class="pt-2 px-2">-</span>
                        <InputTime
                          id="form-coupon-effective-time-end"
                          v-model="form.coupon_effective_time_end"
                          :disabled="
                            form.coupon_effective_time_type !== 'custom'
                          "
                          :rules="rules.coupon_effective_time_end"
                        />
                      </div>
                    </div>
                  </v-radio-group>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="12">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Redeem
                    limit per user per campaign
                  </div>
                  <v-radio-group
                    id="form-coupon-redeem-limit-type-per-campaign"
                    v-model="form.coupon_redeem_limit_type_per_campaign"
                    :rules="rules.coupon_redeem_limit_type_per_campaign"
                    @change="
                      (val) => {
                        if (val === 'infinity') {
                          form.coupon_redeem_limit_per_campaign = 0;
                        }
                      }
                    "
                  >
                    <v-radio
                      id="form-coupon-redeem-limit-type-per-campaign-infinity"
                      label="No limit"
                      value="infinity"
                    />
                    <v-radio
                      id="form-coupon-redeem-limit-type-per-campaign-limit"
                      label="Limit"
                      value="limit"
                    />

                    <div class="ml-5 col-4">
                      <InputNumber
                        id="form-coupon-redeem-limit-type-per-campaign"
                        labelName=""
                        v-model="form.coupon_redeem_limit_per_campaign"
                        :disabled="
                          form.coupon_redeem_limit_type_per_campaign !== 'limit'
                        "
                        :rules="rules.coupon_redeem_limit_per_campaign"
                      />
                    </div>
                  </v-radio-group>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="12">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">*</span>Redeem
                    limit per user
                  </div>
                </v-col>
                <v-col class="ml-7" cols="6">
                  <v-row no-gutters>
                    <v-col cols="3">
                      <SelectInput
                        id="form-coupon-redeem-limit-type"
                        v-model="form.coupon_redeem_limit_type"
                        :items="meta.limit"
                        item-text="text"
                        item-value="value"
                        @input="
                          (val) => {
                            if (val === 'noLimit') {
                              form.coupon_redeem_limit = 0;
                            }
                          }
                        "
                        :rules="rules.coupon_redeem_limit_type"
                      />
                    </v-col>
                    <v-col cols="9">
                      <InputNumber
                        id="form-coupon-redeem-limit"
                        v-model="form.coupon_redeem_limit"
                        labelName=""
                        :disabled="
                          !!form.coupon_redeem_limit_type &&
                          form.coupon_redeem_limit_type === 'noLimit'
                        "
                        :rules="rules.coupon_redeem_limit"
                      />
                    </v-col>
                  </v-row>
                </v-col>
              </v-row>

              <v-row>
                <v-col cols="12" class="mt-2">
                  <div>
                    <span class="red--text">*</span> Expire date after redeem
                  </div>
                </v-col>
                <v-col cols="12">
                  <v-radio-group
                    id="form-coupon-expire-after-redeem-type"
                    v-model="form.coupon_expire_after_redeem_type"
                    :rules="rules.coupon_expire_after_redeem_type"
                    @change="handleExpiredType"
                  >
                    <v-radio
                      id="form-coupon-expire-after-redeem-type-withinADay"
                      label="Within a day"
                      value="withinADay"
                    />

                    <div
                      v-if="
                        form.coupon_expire_after_redeem_type === 'withinADay'
                      "
                      class="d-flex ml-4 col-3"
                    >
                      <InputTime
                        id="form-coupon-expire-after-redeem-time"
                        v-model="form.coupon_expire_after_redeem_time"
                        :rules="rules.coupon_expire_after_redeem_time"
                      />
                    </div>

                    <v-radio
                      id="form-coupon-expire-after-redeem-type-custom"
                      label="Custom date"
                      value="custom"
                    />

                    <div
                      v-if="form.coupon_expire_after_redeem_type === 'custom'"
                      class="d-flex ml-4 col-6"
                    >
                      <InputDate
                        id="form-coupon-expire-after-redeem-date"
                        v-model="form.coupon_expire_after_redeem_date"
                        :rules="rules.coupon_expire_after_redeem_date"
                        :showTime="false"
                        :disabled="false"
                      />
                      <InputTime
                        class="ml-4"
                        id="form-coupon-expire-after-redeem-time"
                        v-model="form.coupon_expire_after_redeem_time"
                        :rules="rules.coupon_expire_after_redeem_time"
                      />
                    </div>

                    <v-radio label="Limit" value="limit" />
                    <div
                      v-if="form.coupon_expire_after_redeem_type === 'limit'"
                      class="d-flex ml-4 col-6"
                    >
                      <InputNumber
                        id="form-coupon-expire-after-redeem-day"
                        v-model="form.coupon_expire_after_redeem_day"
                        :rules="rules.coupon_expire_after_redeem_day"
                      />
                      <span class="pt-2 pl-2 pr-4">Days</span>
                    </div>
                    <div class="ml-7">
                      Ex. After redeem coupon code, It will be expired in 7 days
                    </div>
                  </v-radio-group>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="6">
                  <div class="font-size14 mb-2">
                    <span class="font-size14 red--text me-1">* </span> Term &
                    Condition
                  </div>
                  <div>
                    <TiptapEditor
                      id="form-coupon-remark"
                      v-model="form.coupon_remark"
                      :rules="rules.coupon_remark"
                    />
                  </div>
                </v-col>
              </v-row>
            </v-card-text>
          </v-tab-item>
        </v-tabs-items>
      </v-form>
    </v-card>

    <DialogCreate
      v-model="isDialogVisible"
      title="Create Coupon?"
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
  coupon_name_th: "",
  coupon_name_en: "",
  coupon_type: "",
  coupon_category: "",
  coupon_period: { start_date: "", end_date: "" }, //coupon_period instand coupon_start_date, coupon_end_date
  coupon_description_th: "",
  coupon_description_en: "",
  coupon_image: "",
  coupon_use_point: 0,
  coupon_quantity: 0,
  coupon_effective_day_type: "everyday",
  coupon_effective_day: [],
  coupon_redeem_limit_type_per_campaign: "",
  coupon_redeem_limit_per_campaign: 0,
  coupon_redeem_limit_type: "",
  coupon_redeem_limit: 0,
  coupon_expire_day_type: "custom",
  coupon_expire_date: "",
  coupon_expire_day: 0,
  coupon_naming_prefix_type: "none",
  coupon_naming_prefix: "CASA",
  coupon_code_digit_type: "default",
  coupon_code_digit: 8,
  coupon_remark: "เป็นไปตามที่บริษัทกำหนด",
  coupon_generate_type: '1',
  coupon_file_excel: "",
  //add
  // coupon_branch_type: "",
  // coupon_branch_id: [],
  // product_category: null,
  coupon_expire_after_redeem_type: "",
  coupon_expire_after_redeem_date: "",
  coupon_expire_after_redeem_time: "",
  coupon_expire_after_redeem_day: null,
  coupon_redeem_limit_type_per_campaign: "",
  coupon_redeem_limit_per_campaign: null,
};
import input from "~/components/input";
import editor from "~/components/editor";
import dialog from "~/components/dialog";
import select from "~/components/selectbox";
import ConfigCoupon from "~/configs/coupon";
import LoadingVue from "~/components/Loading.vue";
import snackbar from "~/components/snackbar";

const { Type, Limit } = ConfigCoupon;
const { InputDate, InputDatePeriod, InputText, InputNumber, InputFile } = input;
const { SelectInput } = select;
const { TiptapEditor } = editor;
const { DialogUpload, DialogCreate } = dialog;
const { SnackbarTimeout } = snackbar;

export default {
  components: {
    InputFile,
    InputDate,
    InputDatePeriod,
    InputText,
    InputNumber,
    SelectInput,
    TiptapEditor,
    DialogUpload,
    DialogCreate,
    LoadingVue,
    SnackbarTimeout,
  },
  data() {
    return {
      // dialog
      form: this.$helpers.clone(blankForm),
      meta: {
        couponCategoryList: [],
        typeList: Type,
        productCategoryList: [],
        branchList: [],
        limit: Limit,
        itemDate: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
      },
      rules: {
        coupon_code: [(val) => !!val || "กรุณากรอกข้อมูลรหัสคูปอง"],
        coupon_name_th: [(val) => !!val || "กรุณากรอกข้อมูลชื่อคูปองภาษาไทย"],
        coupon_name_en: [
          (val) => !!val || "กรุณากรอกข้อมูลชื่อคูปองภาษาอังกฤษ",
        ],
        coupon_file_excel: [
          (val) =>
            this.form.coupon_generate_type == "2"
              ? !!val || "กรุณาอัปโหลดไฟล์"
              : null,
        ],
        coupon_category: [(val) => !!val || "กรุณากรอกเลือกหมวดหมู่คูปอง"],
        coupon_type: [(val) => !!val || "กรุณาระบุประเภทคูปอง"],
        coupon_quantity: [(val) => !!val || "กรุณาระบุจำนวนคูปอง"],
        coupon_remark: [(val) => !!val || "กรุณาระบุหมายเหตุ"],
        coupon_period: [(val) => !!val || "กรุณาระบุช่วงเวลา"],
        coupon_generate_type: [(val) => !!val || "กรุณาระบุประเภท generate"],
        coupon_naming_prefix_type: [
          (val) => !!val || "กรุณาระบุประเภท Prefix ",
        ],
        coupon_code_digit_type: [(val) => !!val || "กรุณาระบุประเภทหลัก "],
        coupon_expire_day_type: [(val) => !!val || "กรุณาระบุประเภทวันหมดอายุ"],
        coupon_expire_date: [
          (val) =>
            this.form.coupon_expire_day_type !== "custom" ||
            !!val ||
            "กรุณาระบุช่วงเวลา",
        ],
        coupon_expire_day: [
          (val) =>
            this.form.coupon_expire_day_type !== "limit" ||
            !!val ||
            "กรุณาระบุจำนวนวัน",
        ],
        coupon_effective_day_type: [(val) => !!val || "กรุณาระบุประเภทวัน"],
        coupon_effective_day: [
          (val) =>
            this.form.coupon_effective_day_type !== "custom" ||
            val.length > 0 ||
            "กรุณาระบุวัน",
        ],
        coupon_effective_time_type: [(val) => !!val || "กรุณาระบุประเภทเวลา"],
        coupon_effective_time_start: [
          (val) =>
            this.form.coupon_effective_time_type !== "custom" ||
            !!val ||
            "กรุณาระบุเวลาเริ่มต้น",
        ],
        coupon_effective_time_end: [
          (val) =>
            this.form.coupon_effective_time_type !== "custom" ||
            !!val ||
            "กรุณาระบุเวลาสิ้นสุด",
        ],
        coupon_effective_time_start: [
          (val) =>
            this.form.coupon_effective_time_type !== "custom" ||
            !!val ||
            "กรุณาระบุเวลาเริ่มต้น",
        ],
        coupon_effective_time_end: [
          (val) =>
            this.form.coupon_effective_time_type !== "custom" ||
            !!val ||
            "กรุณาระบุเวลาสิ้นสุด",
        ],

        coupon_naming_prefix: [
          (val) =>
            this.form.coupon_naming_prefix_type !== "custom" ||
            !!val ||
            "กรุณาระบุ Prefix",
        ],
        coupon_code_digit: [
          (val) =>
            this.form.coupon_code_digit_type !== "custom" ||
            !!val ||
            "กรุณาระบุจำนวนหลักโค้ด",
        ],
        coupon_redeem_limit_type_per_campaign: [
          (val) => !!val || "กรุณาระบุประเภทลิมิต redeem คูปองต่อแคมเปญ",
        ],
        coupon_redeem_limit_type: [
          (val) => !!val || "กรุณาระบุประเภทลิมิต redeem คูปอง",
        ],
        coupon_redeem_limit_per_campaign: [
          (val) =>
            this.form.coupon_redeem_limit_type_per_campaign !== "limit" ||
            !!val ||
            "กรุณาระบุจำนวนลิมิตต่อแคมเปญ",
        ],
        coupon_redeem_limit: [
          (val) =>
            this.form.coupon_redeem_limit_type === "noLimit" ||
            !!val ||
            "กรุณาระบุจำนวนลิมิตต่อผู้ใช้",
        ],
        coupon_expire_after_redeem_type: [
          (val) => !!val || "กรุณาระบุประเภทการหมดอายุ redeem คูปอง",
        ],
        coupon_expire_after_redeem_time: [
          (val) =>
            (this.form.coupon_expire_after_redeem_type !== "withinADay" &&
              this.form.coupon_expire_after_redeem_type !== "custom") ||
            !!val ||
            "กรุณาระบุเวลาหมดอายุหลัง redeem คูปอง",
        ],
        coupon_expire_after_redeem_date: [
          (val) =>
            this.form.coupon_expire_after_redeem_type !== "custom" ||
            !!val ||
            "กรุณาระบุวันที่หมดอายุหลัง redeem คูปอง",
        ],
        coupon_expire_after_redeem_day: [
          (val) =>
            this.form.coupon_expire_after_redeem_type !== "limit" ||
            !!val ||
            "กรุณาระบุวันหมดอายุหลัง redeem คูปอง",
        ],
      },
      loading: false,
      error_image: "",

      isDialogVisible: false,
      fileName: null,
      imageUrl: null,

      selectionTabs: null,

      tabs: [
        {
          id: 1,
          title: "Information",
        },
      ],
      file_excel: null,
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
    removeFile() {
      this.form.coupon_image = null;
    },
    handleFileUpload(event) {
      const file = event.target.files[0]; // เลือกไฟล์แรกที่อัพโหลด
      this.imageUrl = null;
      this.form.coupon_image = null;
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            if (file.size > 10 * 1024 * 1024) {
              // 2MB in bytes
              this.error_image = "ขนาดไฟล์เกิน 10MB";
              // } else if (img.width > 160 || img.height > 90) {
              //   // Adjust dimensions to your requirement
              //   this.error_image =
              //     "ขนาดความละเอียดของภาพต้องไม่เกิน 160x90 พิกเซล";
            } else {
              this.form.coupon_image = file;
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
    handleDialogCreate() {
      if (!this.form.coupon_image) {
        this.error_image = "กรุณาอัปโหลดรูปภาพ";
      }
      if (this.$refs.form.validate() && this.form.coupon_image) {
        this.isDialogVisible = true;
      }
    },
    handleConfirm() {
      this.submit();
      this.isDialogVisible = false;
    },
    async submit() {
      if (this.$refs.form.validate()) {
        try {
          let formData = new FormData();
          //for add coupon items
          formData.append(
            "coupon_generate_type",
            this.form.coupon_generate_type
          );
          formData.append("coupon_file_excel", this.form.coupon_file_excel);
          //
          formData.append("coupon_code", this.form.coupon_code);
          formData.append("coupon_name_th", this.form.coupon_name_th);
          formData.append("coupon_name_en", this.form.coupon_name_en);
          formData.append("coupon_category", this.form.coupon_category);
          formData.append("coupon_type", this.form.coupon_type);
          //coupon_start_date, coupon_end_date from coupon_period
          formData.append(
            "coupon_start_date",
            this.form.coupon_period.start_date
          );
          formData.append("coupon_end_date", this.form.coupon_period.end_date);

          formData.append(
            "coupon_description_th",
            this.form.coupon_description_th
          );
          formData.append(
            "coupon_description_en",
            this.form.coupon_description_en
          );
          formData.append("coupon_image", this.form.coupon_image);
          formData.append("coupon_use_point", this.form.coupon_use_point);
          formData.append("coupon_quantity", this.form.coupon_quantity);
          formData.append(
            "coupon_effective_day_type",
            this.form.coupon_effective_day_type
          );
          formData.append(
            "coupon_effective_day",
            JSON.stringify(this.form.coupon_effective_day)
          );

          formData.append(
            "coupon_effective_time_type",
            this.form.coupon_effective_time_type
          );
          formData.append(
            "coupon_effective_time_start",
            this.form.coupon_effective_time_start
          );
          formData.append(
            "coupon_effective_time_end",
            this.form.coupon_effective_time_end
          );
          formData.append(
            "coupon_redeem_limit_type",
            this.form.coupon_redeem_limit_type
          );
          formData.append("coupon_redeem_limit", this.form.coupon_redeem_limit);
          formData.append(
            "coupon_expire_day_type",
            this.form.coupon_expire_day_type
          );
          formData.append(
            "coupon_expire_day",
            JSON.stringify(this.form.coupon_expire_day)
          );
          formData.append(
            "coupon_naming_prefix_type",
            this.form.coupon_naming_prefix_type
          );
          formData.append(
            "coupon_naming_prefix",
            this.form.coupon_naming_prefix
          );
          formData.append(
            "coupon_code_digit_type",
            this.form.coupon_code_digit_type
          );
          formData.append("coupon_code_digit", this.form.coupon_code_digit);
          formData.append("coupon_remark", this.form.coupon_remark);
          //add
          formData.append(
            "coupon_expire_after_redeem_type",
            this.form.coupon_expire_after_redeem_type
          );
          formData.append(
            "coupon_expire_after_redeem_date",
            this.form.coupon_expire_after_redeem_date
          );
          formData.append(
            "coupon_expire_after_redeem_time",
            this.form.coupon_expire_after_redeem_time
          );
          formData.append(
            "coupon_expire_after_redeem_day",
            this.form.coupon_expire_after_redeem_day
          );
          formData.append(
            "coupon_redeem_limit_type_per_campaign",
            this.form.coupon_redeem_limit_type_per_campaign
          );
          formData.append(
            "coupon_redeem_limit_per_campaign",
            this.form.coupon_redeem_limit_per_campaign
          );

          const res = await this.$axios.post("/coupon/create", formData);

          if (res.data.status) {
            this.snackbar = true;
            this.snackbar_color = `success`;
            this.snackbar_text = `สร้างสำเร็จ`;
            this.$router.push(`/coupon`);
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
      }
    },
    async downloadTemplate() {
      let res = await this.$axios.get(`/coupon/template_coupon_items`);
      const link_source = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${res.data.data}`;
      const download_link = document.createElement("a");
      const file_name = `template-coupon-codes`;

      download_link.href = link_source;
      download_link.download = file_name;
      download_link.click();
    },
    async initial() {
      await this.get_category();
    },
    async get_category() {
      try {
        let res = await this.$axios.get(`/coupon/category`);
        this.meta.couponCategoryList = res.data.data;
      } catch (error) {}
    },
    triggerFileInputExcel() {
      this.$refs.fileInputExcel.click();
    },
    handleFileUploadExcel(event) {
      const file = event.target.files[0];
      this.form.coupon_file_excel = null;
      if (file) {
        if (file.size > 50 * 1024 * 1024) {
          // 50MB in bytes
          this.errorMessage = "ขนาดไฟล์เกิน 50MB";
        } else {
          this.form.coupon_file_excel = file;
          this.errorMessage = "";
        }
      }
    },
    removeFileExcel() {
      this.form.coupon_file_excel = null;
    },
    handleChangeUppercase(value) {
      this.form.coupon_code = value ? value.toUpperCase() : "";
    },
    handleExpiredType() {
      this.form.coupon_expire_after_redeem_date = "";
      this.form.coupon_expire_after_redeem_time = "";
      this.form.coupon_expire_after_redeem_day = null;
    },
  },
  mounted() {
    this.initial();
    this.form.period = {
      start_date: `${new Date(
        Date.now() - new Date().getTimezoneOffset() * 60000
      )
        .toISOString()
        .substring(0, 10)} 00:00:00`,
      end_date: `${new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
        .toISOString()
        .substring(0, 10)} 23:59:59`,
    };

    this.form.coupon_expire_date = `${new Date(
      Date.now() - new Date().getTimezoneOffset() * 6000000
    )
      .toISOString()
      .substring(0, 10)} 23:59:59`;
  },
};
</script>
