<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="items"
      :items-per-page="limitPage"
      hide-default-footer
      class="elevation-1"
    >
      <template v-slot:item.no="{ index }">
        <div class="text-center align-center">
          {{ (currentPage - 1) * limitPage + 1 + index }}
        </div>
      </template>
      <template v-slot:item.customer="{ item }">
        {{ item.PROFILE?.FIRST_NAME || "" }} {{ item.PROFILE?.LAST_NAME || "" }}
      </template>
      <template v-slot:item.REDEEM_DATE="{ item }">
        <div>
          {{
            item.REDEEM_DATE
              ? $helpers.formatBuddhistDate(item.REDEEM_DATE)
              : ""
          }}
        </div>
      </template>
      <template v-slot:item.COUPON_NAME="{ item }">
        <div>{{ item.COUPON?.COUPON_NAME_TH }}</div>
      </template>
      <template v-slot:item.USED_DATE="{ item }">
        <div v-if="!!item.PROFILE_ID && item.STATUS_USED === 'USED'">
          {{
            item.USED_DATE ? $helpers.formatBuddhistDate(item.USED_DATE) : ""
          }}
        </div>
      </template>

      <template v-slot:item.EXPIRE_DATE="{ item }">
        <div v-if="!!item.PROFILE_ID && item.STATUS_USED === 'EXPIRE_REDEEM'">
          {{
            item.UPDATE_DATE
              ? $helpers.formatBuddhistDate(item.UPDATE_DATE)
              : ""
          }}
        </div>
      </template>
      <template v-slot:item.STATUS_USED="{ item }">
        <div
          v-if="item.STATUS_USED === null && !item.PROFILE_ID"
          :class="statusClass('UNREDEEMED')"
        >
          {{ "UNREDEEMED" }}
        </div>
        <div
          v-else-if="item.STATUS_USED === null && !!item.PROFILE_ID"
          :class="statusClass('REDEEMED')"
        >
          {{ "REDEEMED" }}
        </div>
        <div
          v-else-if="item.STATUS_USED"
          :class="statusClass(item.STATUS_USED)"
        >
          {{ item.STATUS_USED }}
        </div>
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
export default {
  name: "TableCouponItem",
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
    };
  },
  methods: {
    statusClass(status) {
      return {
        "div-status-green": status === "UNREDEEMED",
        "div-status-blue": status === "REDEEMED",
        "div-status-gray": status === "USED",
        "div-status-red": status === "EXPIRE_REDEEM",
      };
    },
    calculateProgress(min, max, value) {
      if (max === min) return 0;
      return ((value - min) / (max - min)) * 100;
    },
    onClick(val) {
      this.$emit("goToEdit", val);
    },
    change_status(item) {
      this.$emit("change_status", item);
    },
  },
  computed: {
    currentPage: {
      get() {
        return this.page;
      },
      set(newValue) {
        // Optionally, you can emit an event to notify the parent
        this.$emit("page-change", newValue);
      },
    },
  },
};
</script>

<style></style>
