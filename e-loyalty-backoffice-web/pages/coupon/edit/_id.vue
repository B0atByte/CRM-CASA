<template>
  <v-container grid-list-xs>
    <LoadingVue :visible="loading" />
    <v-card outlined>
      <v-card-text>
        <v-row no-gutters>
          <div class="text-h6">View detail</div>
        </v-row>
        <v-row no-gutters>
          <v-col cols="4">
            <div>Redeem</div>
            <div class="font-size14">
              {{ detail.COUPON_COUNT }}/{{ detail.COUPON_QUANTITY }}
            </div>
          </v-col>
          <v-col cols="4">
            <div>J Point</div>
            <div>
              <div class="font-size14">{{ detail.COUPON_USE_POINT }} Point</div>
            </div>
          </v-col>
          <v-col cols="4">
            <div>Status</div>
            <div>
              <div
                v-if="
                  detail.COUPON_STATUS === 'Published' &&
                  new Date(detail.COUPON_START_DATE) > new Date()
                "
                :class="statusClass('Schedule')"
              >
                Schedule
              </div>
              <div v-else :class="statusClass(detail.COUPON_STATUS)">
                {{ detail.COUPON_STATUS }}
              </div>
            </div>
          </v-col>
        </v-row>
        <v-row class="mt-1" no-gutters>
          <v-col cols="4">
            <div>Coupon Period</div>
            <div class="font-size14">
              {{
                detail.COUPON_START_DATE
                  ? $helpers.formatBuddhistDate(detail.COUPON_START_DATE)
                  : ""
              }}
              {{
                detail.COUPON_END_DATE
                  ? ` - ${$helpers.formatBuddhistDate(detail.COUPON_END_DATE)}`
                  : ""
              }}
            </div>
          </v-col>
          <v-col cols="4">
            <div>Created Date</div>
            <div>
              <div class="font-size14">
                {{
                  detail.CREATE_DATE
                    ? $helpers.formatBuddhistDate(detail.CREATE_DATE)
                    : ""
                }}
              </div>
            </div>
          </v-col>
          <v-col cols="4">
            <div>Updated Date</div>
            <div>
              <div class="font-size14">
                {{
                  detail.UPDATE_DATE
                    ? $helpers.formatBuddhistDate(detail.UPDATE_DATE)
                    : ""
                }}
              </div>
            </div>
          </v-col></v-row
        >
      </v-card-text>
    </v-card>
    <v-container grid-list-xs>
      <v-card>
        <v-form ref="form" @submit.prevent="handleDialogEdit">
          <v-card-text>
            <v-row cols="12" class="d-flex align-baseline" no-gutters>
              <v-col cols="10">
                <v-tabs v-model="selectionTabs" color="back">
                  <v-tab v-for="tab in tabs" :key="tab.id" :id="tab.id">{{
                    tab.title
                  }}</v-tab>
                </v-tabs>
              </v-col>
              <v-col
                cols="2"
                v-if="selectionTabs === 0 && is_disabled"
                class="text-right"
              >
                <v-btn dark @click="editForm">Edit</v-btn>
              </v-col>
              <v-col
                v-else-if="selectionTabs === 0 && !is_disabled"
                cols="2"
                class="d-flex text-right"
              >
                <v-btn id="coupon-cancel-form" outlined @click="cancelForm">
                  Cancel
                </v-btn>
                <v-btn id="coupon-update-form" dark @click="handleDialogEdit"
                  >Update</v-btn
                >
              </v-col>
            </v-row>
          </v-card-text>
          <v-divider />
          <v-tabs-items v-model="selectionTabs">
            <v-tab-item :key="1">
              <v-card-text class="text--primary">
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
                      <span class="font-size14 red--text me-1">*</span>Coupon
                      Code
                    </div>
                    <div class="d-flex">
                      <InputText
                        labelName=""
                        v-model="form.coupon_code"
                        :rules="rules.coupon_code"
                        :disabled="true"
                        @input="handleChangeUppercase"
                      />
                      <div class="ms-3">
                        <v-icon @click="download_qrcode()" large
                          >mdi-qrcode</v-icon
                        >
                      </div>
                    </div>
                  </v-col>
                </v-row>
                <v-row>
                  <v-col cols="4">
                    <div class="font-size14 mb-2">
                      <span class="font-size14 red--text me-1">*</span>Coupon
                      name (TH)
                    </div>
                    <InputText
                      labelName=""
                      v-model="form.coupon_name_th"
                      :rules="rules.coupon_name_th"
                      :disabled="true"
                    />
                  </v-col>
                  <v-col cols="4">
                    <div class="font-size14">
                      <span class="font-size14 red--text me-1">*</span>Coupon
                      name (EN)
                    </div>
                    <div class="mt-2">
                      <InputText
                        labelName=""
                        v-model="form.coupon_name_en"
                        :rules="rules.coupon_name_en"
                        :disabled="true"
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
                      :disabled="is_disabled"
                    />
                  </v-col>
                </v-row>
                <v-row>
                  <v-col cols="4">
                    <div class="font-size14 mb-2">
                      <span class="font-size14 red--text me-1">*</span>Coupon
                      type
                    </div>
                    <SelectInput
                      labelName=""
                      v-model="form.coupon_type"
                      :items="meta.typeList"
                      :rules="rules.coupon_type"
                      item-text="text"
                      item-value="value"
                      :disabled="is_disabled"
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
                      v-model="form.coupon_period"
                      :disabled="is_disabled"
                    />
                  </v-col>
                </v-row>
                <v-row>
                  <v-col cols="6">
                    <div class="font-size14 mb-2">Description (TH)</div>
                    <div>
                      <TiptapEditor
                        v-model="form.coupon_description_th"
                        :disabled="is_disabled"
                      />
                    </div>
                  </v-col>
                  <v-col cols="6">
                    <div class="font-size14 mb-2">Description (EN)</div>
                    <div>
                      <TiptapEditor
                        v-model="form.coupon_description_en"
                        :disabled="is_disabled"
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
                    <div
                      class="card-dropzone"
                      :class="{
                        'has-image': imageUrl,
                        'has-error': error_image,
                        'is-readonly': is_disabled,
                      }"
                      style="--dz-aspect: 160 / 90"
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
                          PNG / JPG · สูงสุด 10MB · แนะนำ 160 × 90 px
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
                        labelName=""
                        v-model="form.coupon_use_point"
                        :rules="rules.coupon_use_point"
                        :disabled="is_disabled || form.coupon_category == '1'"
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
                        labelName=""
                        v-model="form.coupon_quantity"
                        :rules="rules.coupon_quantity"
                        :disabled="true"
                        :hide-details="false"
                      />
                    </div>
                    <div class="ml-8">
                      Total usable coupon for all customers
                    </div>
                  </v-col>
                  <v-col cols="12">
                    <div class="font-size14 mb-2">
                      <span class="font-size14 red--text me-1">*</span>Effective
                      Day
                    </div>
                    <v-radio-group
                      v-model="form.coupon_effective_day_type"
                      :disabled="is_disabled"
                    >
                      <v-radio label="Everyday" value="everyday" />
                      <v-radio label="Custom" value="custom" />
                      <div class="ml-5 pr-3 col-6">
                        <span class="d-block font-size14 mb-2">days</span>
                        <div class="mb-2">
                          <v-select
                            :items="meta.itemDate"
                            single-line
                            outlined
                            hide-details
                            multiple
                            required
                            dense
                            chips
                            deletable-chips
                            :disabled="
                              form.coupon_effective_day_type !== 'custom' ||
                              is_disabled
                            "
                            v-model="form.coupon_effective_day"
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
                      v-model="form.coupon_effective_time_type"
                      @change="
                        (val) => {
                          if (val === 'allDay') {
                            form.coupon_effective_time_start = '';
                            form.coupon_effective_time_end = '';
                          }
                        }
                      "
                      :disabled="is_disabled"
                    >
                      <v-radio label="All day" value="allDay" />
                      <v-radio label="Custom" value="custom" />
                      <div class="ml-2 col-6">
                        <div class="d-flex">
                          <InputTime
                            v-model="form.coupon_effective_time_start"
                            :disabled="
                              form.coupon_effective_time_type !== 'custom' ||
                              is_disabled
                            "
                          />
                          <span class="pt-2 px-2">-</span>
                          <InputTime
                            v-model="form.coupon_effective_time_end"
                            :disabled="
                              form.coupon_effective_time_type !== 'custom' ||
                              is_disabled
                            "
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
                      v-model="form.coupon_redeem_limit_type_per_campaign"
                      @change="
                        (val) => {
                          if (val === 'infinity') {
                            form.coupon_redeem_limit_per_campaign = 0;
                          }
                        }
                      "
                      :disabled="is_disabled"
                    >
                      <v-radio label="No limit" value="infinity" />
                      <v-radio label="Limit" value="limit" />

                      <div class="ml-5 col-4">
                        <InputNumber
                          labelName=""
                          v-model="form.coupon_redeem_limit_per_campaign"
                          :disabled="
                            form.coupon_redeem_limit_type_per_campaign !==
                              'limit' || is_disabled
                          "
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
                          v-model="form.coupon_redeem_limit_type"
                          :items="meta.limit"
                          item-text="text"
                          item-value="value"
                          :disabled="is_disabled"
                          @input="
                            (val) => {
                              if (val === 'noLimit') {
                                form.coupon_redeem_limit = 0;
                              }
                            }
                          "
                        />
                      </v-col>
                      <v-col cols="9">
                        <InputNumber
                          v-model="form.coupon_redeem_limit"
                          labelName=""
                          :disabled="
                            (!!form.coupon_redeem_limit_type &&
                              form.coupon_redeem_limit_type === 'noLimit') ||
                            is_disabled
                          "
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
                      v-model="form.coupon_expire_after_redeem_type"
                      @change="handleExpiredType"
                      :disabled="is_disabled"
                    >
                      <v-radio label="Within a day" value="withinADay" />

                      <div
                        v-if="
                          form.coupon_expire_after_redeem_type === 'withinADay'
                        "
                        class="d-flex ml-4 col-3"
                      >
                        <InputTime
                          v-model="form.coupon_expire_after_redeem_time"
                        />
                      </div>

                      <v-radio label="Custom date" value="custom" />

                      <div
                        v-if="form.coupon_expire_after_redeem_type === 'custom'"
                        class="d-flex ml-4 col-6"
                      >
                        <InputDate
                          v-model="form.coupon_expire_after_redeem_date"
                          :showTime="false"
                          :disabled="is_disabled"
                        />
                        <InputTime
                          class="ml-4"
                          v-model="form.coupon_expire_after_redeem_time"
                          :disabled="is_disabled"
                        />
                      </div>

                      <v-radio label="Limit" value="limit" />
                      <div
                        v-if="form.coupon_expire_after_redeem_type === 'limit'"
                        class="d-flex ml-4 col-6"
                      >
                        <InputNumber
                          v-model="form.coupon_expire_after_redeem_day"
                          :disabled="is_disabled"
                        />
                        <span class="pt-2 pl-2 pr-4">Days</span>
                      </div>
                      <div class="ml-7">
                        Ex. After redeem coupon code, It will be expired in 7
                        days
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
                        v-model="form.coupon_remark"
                        :disabled="disabled_remark"
                      />
                    </div>
                    <div class="mt-2 text-right">
                      <v-btn
                        v-if="!disabled_remark"
                        outlined
                        @click="updateRemark"
                        >Save</v-btn
                      >
                      <v-btn
                        v-else
                        dark
                        @click="disabled_remark = !disabled_remark"
                        >EDIT</v-btn
                      >
                    </div>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-tab-item>
            <v-tab-item :key="2">
              <v-card-text class="text--primary">
                <v-form @submit.prevent="handleSearch">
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
                      />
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
                    <v-col cols="2">
                      <v-select
                        label="Select"
                        v-model="selectedPeriod"
                        :items="selectionPeriod"
                        item-text="label"
                        item-value="value"
                        outlined
                        single-line
                        dense
                        hide-details
                      ></v-select>
                    </v-col>
                    <v-col cols="3">
                      <InputDatePeriod
                        v-model="search.period"
                        :showTime="false"
                      />
                    </v-col>
                    <v-col cols="1" class="pl-4">Coupon status</v-col>
                    <v-col cols="3">
                      <v-select
                        label="Select"
                        v-model="search.status_used"
                        :items="selectionStatus"
                        item-text="text"
                        item-value="value"
                        outlined
                        single-line
                        dense
                        hide-details
                      ></v-select>
                    </v-col>
                    <v-col cols="3" class="text-right">
                      <v-btn class="ml-2" outlined @click="handleReport"
                        ><v-icon>mdi-microsoft-excel</v-icon> Export excel
                      </v-btn>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col cols="12" class="mb-2 text-right">
                      <v-btn
                        id="create-coupon-codes"
                        dark
                        @click="isDialogUploadAdd = true"
                        ><v-icon>mdi-plus</v-icon> Add
                      </v-btn>
                    </v-col>
                  </v-row>
                </v-form>
              </v-card-text>
              <v-divider />
              <v-card-text>
                <TableCouponItem
                  :headers="headers"
                  :items="items"
                  :page="pageData.page"
                  :totalPage="pageData.totalPage"
                  :limitPage="pageData.limitPage"
                  @page-change="handlePageChange"
                />
              </v-card-text>
            </v-tab-item>
          </v-tabs-items>
        </v-form>
      </v-card>

      <DialogUploadAddCouponCode
        v-model="isDialogUploadAdd"
        @confirm="addCouponCodeByFile"
        @downloadTemplate="downloadTemplate"
      />
      <DialogEdit
        v-model="isDialogVisible"
        title="Edit Coupon?"
        @confirm="handleConfirm"
      />
      <DialogReport
        v-model="isDialogDownload"
        :dataDownload="dataDownload"
        :fileName="`coupon-${$helpers.formatBuddhistDate(new Date())}`"
        :loading="loadingDownload"
      />
      <SnackbarTimeout
        v-model="snackbar"
        :color="snackbar_color"
        :text="snackbar_text"
      />
      <DialogAddCouponCode
        v-model="isDialogAddCouponCode"
        @add_coupon_code="add_coupon_code"
      />
    </v-container>
  </v-container>
</template>

<script>
const blankForm = {
  section: "",
  coupon_id: "",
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
  coupon_redeem_limit_type: "none",
  coupon_redeem_limit: 0,
  coupon_expire_day_type: "custom",
  coupon_expire_date: "",
  coupon_expire_day: 0,
  coupon_naming_prefix_type: "none",
  coupon_naming_prefix: "CASA",
  coupon_code_digit_type: "default",
  coupon_code_digit: 8,
  coupon_code: "",
  coupon_remark: "เป็นไปตามที่บริษัทกำหนด",
  coupon_generate_type: 1,
  coupon_file_excel: null,

  //add
  // product_category: null,
  // coupon_branch_type: "",
  // coupon_branch_id: [],
  coupon_effective_time_type: "",
  coupon_effective_time_start: "",
  coupon_effective_time_end: "",
  coupon_expire_after_redeem_type: "",
  coupon_expire_after_redeem_date: "",
  coupon_expire_after_redeem_time: "",
  coupon_expire_after_redeem_day: null,
  coupon_redeem_limit_type_per_campaign: "",
  coupon_redeem_limit_per_campaign: null,
};

import table from "~/components/table";
import input from "~/components/input";
import editor from "~/components/editor";
import dialog from "~/components/dialog";
import select from "~/components/selectbox";
import ConfigCoupon from "~/configs/coupon";
import LoadingVue from "~/components/Loading.vue";
import ConfigTable from "~/configs/table";
import snackbar from "~/components/snackbar";

const { Type, Limit, StatusUsed } = ConfigCoupon;
const { InputDate, InputDatePeriod, InputText, InputNumber } = input;
const { SelectInput } = select;
const { TiptapEditor } = editor;
const { TableCouponItem } = table;
const { CouponItem } = ConfigTable;
const { DialogUpload, DialogEdit, DialogReport, DialogAddCouponCode } = dialog;
const { SnackbarTimeout } = snackbar;

const defaultPagination = {
  page: 1,
  totalPage: 1,
  limitPage: 20,
  totalItem: 0,
};

const defaultSearchItem = {
  period: { start_date: "", end_date: "" },
  status_used: null,
  search_fields: ["PROFILE_ID", "COUPON_CODE"],
  search_string: "",
};

export default {
  components: {
    DialogReport,
    InputDate,
    InputDatePeriod,
    InputText,
    InputNumber,
    SelectInput,
    TiptapEditor,

    DialogEdit,
    LoadingVue,
    TableCouponItem,
    SnackbarTimeout,
    DialogAddCouponCode
  },
  data() {
    return {
      is_disabled: true, //disabled form update
      detail: {},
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
      // dialog
      isDialogUploadAdd: false,
      isDialogVisible: false,
      isDialogDownload: false,
      isDialogAddCouponCode: false,

      file: null,
      fileName: null,
      imageUrl: null,
      //
      selectionTabs: null,

      tabs: [
        {
          id: 1,
          title: "Information",
        },
        {
          id: 2,
          title: "Coupon codes",
        },
      ],
      disabled_remark: true,
      file_excel_name: null,
      url_pool: "",
      //Coupon Code
      headers: CouponItem,
      selectionSearch: [
        {
          label: "All",
          value: ["PROFILE_ID", "COUPON_CODE"],
        },
        { label: "Customer ID", value: ["PROFILE_ID"] },
        { label: "Coupon Code", value: ["COUPON_CODE"] },
      ],
      selectionPeriod: [
        { label: "Redeemed date", value: "redeemed_period" },
        { label: "Used date", value: "used_period" },
        { label: "Expired date", value: "expired_period" },
      ],
      selectionStatus: [...StatusUsed],
      pageData: { ...defaultPagination },
      search: { ...defaultSearchItem },
      items: [],
      selectedPeriod: "used_period",
      //Export
      dataDownload: [],
      loadingDownload: false,
      //snack bar
      snackbar: false,
      snackbar_text: "",
      snackbar_color: "",
    };
  },

  methods: {
    statusClass(status) {
      return {
        "div-status-green": status === "Published",
        "div-status-blue": status === "Schedule",
        "div-status-gray": status === "Unpublished",
      };
    },
    editForm() {
      this.is_disabled = !this.is_disabled;
    },
    cancelForm() {
      this.handleLoadCoupon();
      this.is_disabled = true;
    },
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
    handlePeriod(fill, val) {
      this.form = { ...this.form, [fill]: { ...val } };
    },
    handleDialogEdit() {
      if (!this.form.coupon_image) {
        this.error_image = "กรุณาอัปโหลดรูปภาพ";
      }
      if (this.$refs.form.validate() && this.form.coupon_image) {
        this.isDialogVisible = true;
      }
    },
    handleConfirm() {
      this.update();
      this.isDialogVisible = false;
    },
    async addCouponCodeByFile(file, data) {
      this.loading = true;
      try {
        let formData = new FormData();
        formData.append("coupon_id", this.$route.params.id);
        formData.append("coupon_file_excel", file);
        formData.append("add_coupon_quantity", data.add_coupon_quantity);
        const res = await this.$axios.post(
          `/coupon/add_upload_coupon_items`,
          formData
        );
        if (res.data.status) {
          this.snackbar = true;
          this.snackbar_color = `success`;
          this.snackbar_text = `อัปเดตสำเร็จ`;
          this.handleLoadCouponItem();
          this.handleLoadCoupon();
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
    async update() {
      if (this.$refs.form.validate()) {
        try {
          let formData = new FormData();
          formData.append("coupon_id", this.form.coupon_id);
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

          const res = await this.$axios.post("/coupon/update", formData);

          if (res.data.status) {
            this.snackbar = true;
            this.snackbar_color = `success`;
            this.snackbar_text = `อัปเดตสำเร็จ`;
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
    async updateRemark() {
      try {
        let formData = new FormData();
        formData.append("coupon_id", this.form.coupon_id);
        formData.append("coupon_remark", this.form.coupon_remark);
        const res = await this.$axios.post("/coupon/update", formData);
        if (res.data.status) {
          this.snackbar = true;
          this.snackbar_color = `success`;
          this.snackbar_text = `อัปเดตสำเร็จ`;
          this.disabled_remark = true;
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

    async add_coupon_code(file) {
      console.log('add_coupon_code');
      
      try {
        let formData = new FormData();
        formData.append("coupon_file_excel", file);
        const res = await this.$axios.post(
          `/coupon/add_coupon_code/${this.$route.params.id}`,
          formData
        );
        if (res.data.status) {
          this.snackbar = true;
          this.snackbar_color = `success`;
          this.snackbar_text = `อัปเดตสำเร็จ`;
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
    },
    async handleLoadCoupon() {
      try {
        let res = await this.$axios.get(
          `/coupon/detail/${this.$route.params.id}`
        );
        let _data = res.data.data;
        this.imageUrl = `${this.url_pool}/images/${_data.COUPON_IMAGE}`;
        this.form.coupon_code = _data.COUPON_CODE;
        this.form.coupon_id = _data.COUPON_ID;
        this.form.coupon_name_th = _data.COUPON_NAME_TH;
        this.form.coupon_name_en = _data.COUPON_NAME_EN;
        this.form.coupon_type = _data.COUPON_TYPE;
        this.form.coupon_category = _data.COUPON_CATAGORY
          ? _data.COUPON_CATAGORY.toString()
          : null;
        //coupon_period for form and data from COUPON_START_DATE, COUPON_END_DATE
        this.form.coupon_period.start_date = _data.COUPON_START_DATE
        this.form.coupon_period.end_date = _data.COUPON_END_DATE
        //
        this.form.coupon_expire_day_type = _data.COUPON_EXPIRE_DAY_TYPE
        this.form.coupon_expire_date = _data.COUPON_EXPIRE_DATE
        this.form.coupon_expire_day = _data.COUPON_EXPIRE_DAY

        this.form.coupon_naming_prefix_type = _data.COUPON_NAMING_PREFIX_TYPE
        this.form.coupon_naming_prefix = _data.COUPON_NAMING_PREFIX

        this.form.coupon_description_th = _data.COUPON_DESC_TH;
        this.form.coupon_description_en = _data.COUPON_DESC_EN;
        this.form.coupon_image = _data.COUPON_IMAGE;
        this.form.coupon_remark = _data.COUPON_REMARK;

        this.form.coupon_quantity = _data.COUPON_QUANTITY;
        this.form.coupon_use_point = _data.COUPON_USE_POINT

        this.form.coupon_code_digit_type = _data.COUPON_CODE_DIGIT_TYPE
        this.form.coupon_code_digit = _data.COUPON_CODE_DIGIT

        this.form.coupon_effective_day_type = _data.COUPON_EFFECTIVE_DAY_TYPE
        this.form.coupon_effective_day = JSON.parse(_data.COUPON_EFFECTIVE_DAY)

        this.form.coupon_effective_time_type = _data.COUPON_EFFECTIVE_TIME_TYPE
        this.form.coupon_effective_time_start = _data.COUPON_EFFECTIVE_TIME_START
        this.form.coupon_effective_time_end = _data.COUPON_EFFECTIVE_TIME_END

        this.form.coupon_expire_after_redeem_type = _data.COUPON_EXPIRE_DATE_AFTER_REDEEM_TYPE
        this.form.coupon_expire_after_redeem_date = _data.COUPON_EXPIRE_DATE_AFTER_REDEEM_DATE
        this.form.coupon_expire_after_redeem_time = _data.COUPON_EXPIRE_DATE_AFTER_REDEEM_TIME
        this.form.coupon_expire_after_redeem_day = _data.COUPON_EXPIRE_DATE_AFTER_REDEEM_DAY

        this.form.coupon_redeem_limit = _data.COUPON_REDEEM_LIMIT
        this.form.coupon_redeem_limit_type = _data.COUPON_REDEEM_LIMIT_TYPE
        this.form.coupon_redeem_limit_per_campaign = _data.COUPON_REDEEM_LIMIT_PER_COMPAIGN
        this.form.coupon_redeem_limit_type_per_campaign = _data.COUPON_REDEEM_LIMIT_TYPE_PER_CAMPAIGN
        this.detail = _data;
      } catch (error) {
        console.error("handleLoadCoupon error", error);
      }
    },
    async initial() {
      await this.get_category();
      await this.handleLoadCoupon();
    },
    async get_category() {
      try {
        let res = await this.$axios.get(`/coupon/category`);
        this.meta.couponCategoryList = res.data.data;
      } catch (error) {}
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
      let res = await this.$axios.get(`/coupon/template_coupon_items`);
      const link_source = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${res.data.data}`;
      const download_link = document.createElement("a");
      const file_name = `template-coupon-codes`;

      download_link.href = link_source;
      download_link.download = file_name;
      download_link.click();
    },
    //coupon code
    handleChangeUppercase(value) {
      this.form.coupon_code = value ? value.toUpperCase() : "";
    },
    async download_qrcode() {
      let res = await this.$axios.post(
        `/coupon/download_code/${this.form.coupon_code}`
      );
      const link_source = `data:image/png;base64;base64,${res.data.data}`;
      const download_link = document.createElement("a");
      const file_name = `qr-${this.form.coupon_code}.png`;

      download_link.href = link_source;
      download_link.download = file_name;
      download_link.click();
    },

    //Coupon Code
    async handleLoadCouponItem(page = 1) {
      try {
        let search = {
          coupon_id: this.$route.params.id,
          page,
          status_used: this.search.status_used,
          search_fields: this.search.search_fields,
          search_string: this.search.search_string,
          [this.selectedPeriod]: { ...this.search.period },
        };
        let res = await this.$axios.post("/coupon/search_coupon_items", search);
        //set data for pagination
        this.pageData.page = page;
        this.pageData.totalPage = res.data.data.total_page;
        this.pageData.limitPage = res.data.data.limit_page;
        this.pageData.totalItem = res.data.data.total_item;
        //set data for table
        this.items = res.data.data.items || [];
      } catch (error) {
        if (error) {
          this.pageData = { ...defaultPagination };
          this.items = [];
        }
      }
    },
    handleSearch() {
      this.handleLoadCouponItem();
    },
    handlePageChange(value) {
      this.handleLoadCouponItem(value);
    },
    handleResetSearch() {
      this.search = { ...defaultSearchItem };
    },
    //Export Data
    async handleDataDownload() {
      this.loadingDownload = true;
      try {
        let search = {
          coupon_id: this.$route.params.id,
          status_used: this.search.status_used,
          search_fields: this.search.search_fields,
          search_string: this.search.search_string,
          [this.selectedPeriod]: { ...this.search.period },
        };
        let res = await this.$axios.post("/coupon/report_coupon_items", search);
        //set data for table
        this.dataDownload = res.data.data.items || [];
      } catch (error) {
        this.dataDownload = [];
      } finally {
        this.loadingDownload = false;
      }
    },
    handleReport() {
      this.isDialogDownload = true;
      this.handleDataDownload();
    },

    handleExpiredType() {
      this.form.coupon_expire_after_redeem_date = "";
      this.form.coupon_expire_after_redeem_time = "";
      this.form.coupon_expire_after_redeem_day = null;
    },
  },
  watch: {
    selectionTabs(newValue) {
      if (newValue === 1) this.handleLoadCouponItem();
    },
  },
  mounted() {
    this.initial();
    this.url_pool = process.env.API_URL_POOL;
    this.form.coupon_id = this.$route.params.id;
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
