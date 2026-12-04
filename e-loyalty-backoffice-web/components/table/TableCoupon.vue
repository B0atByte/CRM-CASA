<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="items"
      :items-per-page="limitPage"
      hide-default-footer
      class="elevation-1"
    >
      <template v-slot:[`item.no`]="{ index }">
        <div class="text-center align-center">
          {{ (currentPage - 1) * limitPage + 1 + index }}
        </div>
      </template>
      <template v-slot:[`item.COUPON_TYPE`]="{ item }">
        <div class="div-status text-center align-center">
          {{ meta.coupon_type.find((v) => v.value == item.COUPON_TYPE)?.text }}
        </div>
      </template>
      <template v-slot:[`item.COUPON_NAME`]="{ item }">
        <div>{{ item.COUPON_NAME_TH }}</div>
        <div class="grey--text">ID: {{ item.COUPON_ID }}</div>
      </template>

      <template v-slot:[`item.COUPON_USE_POINT`]="{ item }">
        <div>
          {{
            item.COUPON_USE_POINT === 0
              ? "Free"
              : `${item.COUPON_USE_POINT} JPoint`
          }}
        </div>
      </template>

      <template v-slot:[`item.COUPON_CATAGORY`]="{ item }">
        <div class="div-status text-center align-center">
          {{ item.COUPON_CATAGORY == 1 ? "แลกรับสิทธิ์" : "แลกรับคะแนน" }}
        </div>
      </template>

      <template v-slot:[`item.HIGHTLIGHT`]="{ item }">
        <div class="d-flex justify-center">
          <v-switch
            color="green"
            @click="handleChangeHighlight(item)"
            inset
            :value="true"
            v-model="item.HIGHTLIGHT"
          />
        </div>
      </template>
      <template v-slot:[`item.COUPON_STATUS`]="{ item }">
        <div class="d-flex justify-center">
          <v-switch
            color="green"
            @click="handleChangeStatus(item)"
            inset
            value="Published"
            v-model="item.COUPON_STATUS"
          />
        </div>
      </template>
      <template v-slot:[`item.COUPON_NO`]="{ item }">
        <div class="d-flex justify-center text-center align-center">
          <v-text-field
            v-model="item.COUPON_NO"
            @change="handleChangeOrder(item)"
            type="number"
            min="1"
            single-line
            outlined
            dense
            hide-details
            :disabled="!item.RECOMMENDED"
          />
        </div>
      </template>

      <template v-slot:[`item.COUPON_PERIOD`]="{ item }">
        {{
          item.COUPON_START_DATE
            ? $helpers.formatBuddhistDate(item.COUPON_START_DATE)
            : ""
        }}
        {{
          item.COUPON_END_DATE
            ? ` - ${$helpers.formatBuddhistDate(item.COUPON_END_DATE)}`
            : ""
        }}
      </template>

      <template v-slot:[`item.remaining`]="{ item }">
        <div class="d-flex justify-center">
          <div class="progress-container">
            <div
              class="progress-bar"
              :style="{
                width:
                  calculateProgress(
                    0,
                    item.COUPON_QUANTITY,
                    item.COUPON_COUNT
                  ) + '%',
              }"
            ></div>
          </div>
        </div>
        <span>{{ item.COUPON_COUNT }}/{{ item.COUPON_QUANTITY }}</span>
      </template>

      <template v-slot:[`item.RECOMMENDED`]="{ item }">
        <div class="d-flex justify-center">
          <v-checkbox
            v-model="item.RECOMMENDED"
            :value="true"
            @change="handleChangeRecommended(item)"
          />
        </div>
      </template>
      <template v-slot:[`item.btn`]="{ item }">
        <v-btn color="primary" small text @click="onClick(item)"
          >View detail</v-btn
        >
      </template>
    </v-data-table>

    <v-row no-gutters>
      <v-col cols="12">
        <div class="mt-2 w-full float-end">
          <v-pagination
            class="custom-pagination"
            v-model="currentPage"
            :length="totalPage"
            :total-visible="7"
          />
        </div>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import ConfigCoupon from "~/configs/coupon";

const { Type } = ConfigCoupon;

export default {
  name: "TableCoupon",
  props: {
    headers: {
      type: Array,
      required: true,
    },
    items: {
      type: Array,
      required: true,
    },
    page: {
      type: Number,
      required: true,
    },
    totalPage: {
      type: Number,
      required: true,
    },
    limitPage: {
      type: Number,
      required: true,
    },
  },
  data() {
    return {
      value: 500,
      max: 1000,
      min: 0,
      meta: { coupon_type: Type },
    };
  },
  methods: {
    statusClass(status) {
      return {
        "div-status-green": status === "Published",
        "div-status-gray": status === "Unpublished",
      };
    },
    calculateProgress(min, max, value) {
      if (max === min) return 0;
      return ((value - min) / (max - min)) * 100;
    },
    onClick(val) {
      this.$emit("goToEdit", val);
    },
    handleChangeStatus(val) {
      this.$emit("update", {
        coupon_id: val.COUPON_ID,
        coupon_status:
          val.COUPON_STATUS === "Published" ? "Published" : "Unpublished",
        ...(val.COUPON_STATUS !== "Published" && {
          coupon_no: null,
          recommended: false,
          highlight: false,
        }),
      });
    },
    handleChangeOrder(val) {
      this.$emit("update", {
        coupon_id: val.COUPON_ID,
        coupon_no: val.COUPON_NO,
      });
    },
    handleChangeHighlight(val) {
      this.$emit("update", {
        coupon_id: val.COUPON_ID,
        highlight: !!val.HIGHTLIGHT,
        // ...(!val.HIGHTLIGHT && { coupon_no: null }),
      });
    },
    handleChangeRecommended(val) {
      this.$emit("update", {
        coupon_id: val.COUPON_ID,
        recommended: !!val.RECOMMENDED,
        ...(!val.RECOMMENDED && { coupon_no: null }),
      });
    },
  },
  computed: {
    currentPage: {
      get() {
        return this.page;
      },
      set(newValue) {
        // Optionally, you can emit an event to notify the parent
        this.$emit("pageChange", newValue);
      },
    },
  },
};
</script>

<style>
.div-status {
  display: inline-block;
  background-color: #f0f5ff;
  padding: 5px 10px;
  border-radius: 5px;
  text-align: center;
}
.progress-container {
  display: flex;
  align-items: center;
  width: 50%;
  background-color: #f5f5f5; /* สีพื้นหลังของ container */
  border-radius: 10px;
  overflow: hidden;
  height: 8px;
}

.progress-bar {
  height: 8px;
  background-color: #2f54eb; /* สีแทบคงที่ไม่ต้องคำนวณ */
  border-radius: 10px;
  transition: width 0.3s ease-in-out;
}

.progress-text {
  font-size: 14px;
}
</style>
