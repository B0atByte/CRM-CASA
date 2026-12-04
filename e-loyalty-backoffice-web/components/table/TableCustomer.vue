<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="items"
      :items-per-page="limitPage"
      hide-default-footer
      class="elevation-1"
    >
      <template v-slot:item.IDENTITY="{ item, index }">
        <div class="d-flex">
          <span>
            {{
              item.ID_TYPE === "idcard"
                ? showPasswords[index]
                  ? item.ID_CARD
                  : $helpers.hiddenStartString(item.ID_CARD)
                : showPasswords[index]
                ? item.PASSPORT_NO
                : $helpers.hiddenStartString(item.PASSPORT_NO)
            }}
          </span>

          <v-icon
            v-if="!!item.ID_CARD || !!item.PASSPORT_NO"
            class="pl-1"
            size="16"
            @click="() => toggleIdentifyVisibility(index)"
            >{{ showPasswords[index] ? "mdi-eye" : "mdi-eye-off" }}</v-icon
          >
        </div>
      </template>

      <template v-slot:item.MOBILE_NO="{ item, index }">
        <div class="d-flex">
          <span>
            {{
              showMobileNo[index]
                ? item.MOBILE_NO
                : $helpers.hiddenStartString(item.MOBILE_NO)
            }}
          </span>

          <v-icon
            v-if="!!item.MOBILE_NO"
            class="pl-1"
            size="16"
            @click="() => toggleMobileNoVisibility(index)"
            >{{ showMobileNo[index] ? "mdi-eye" : "mdi-eye-off" }}</v-icon
          >
        </div>
      </template>

      <template v-slot:item.EMAIL="{ item, index }">
        <div class="d-flex">
          <span>
            {{
              showEmail[index] ? item.EMAIL : $helpers.hiddenEmail(item.EMAIL)
            }}
          </span>

          <v-icon
            v-if="!!item.EMAIL"
            class="pl-1"
            size="16"
            @click="() => toggleEmailVisibility(index)"
            >{{ showEmail[index] ? "mdi-eye" : "mdi-eye-off" }}</v-icon
          >
        </div>
      </template>

      <template v-slot:item.CUSTOMER="{ item }">
        <span class="table-body-text"></span>
        <span class="table-body-text"
          >{{ item.FIRST_NAME }} {{ item.LAST_NAME }}</span
        >
      </template>

      <template v-slot:item.customer="{ item }">
        <v-row no-gutters>
          <v-col>
            <div>{{ item.customer }}</div>
            <div>{{ item.customer_id }}</div>
          </v-col>
        </v-row>
      </template>

      <template v-slot:item.CREATE_DATE="{ item }">
        {{
          item.CREATE_DATE ? $helpers.formatBuddhistDate(item.CREATE_DATE) : "-"
        }}
      </template>
      <template v-slot:item.LAST_LOGIN="{ item }">
        {{
          item.LAST_LOGIN ? $helpers.formatBuddhistDate(item.LAST_LOGIN) : "-"
        }}
      </template>

      <template v-slot:item.PRIVILEGE="{ item }">
        <div class="d-flex justify-center">
          <v-img
            v-if="item.PRIVILEGE"
            max-height="30"
            max-width="30"
            :src="require('@/assets/icons/pass.png')"
          />
          <v-img
            v-else
            max-height="30"
            max-width="30"
            :src="require('@/assets/icons/failed.png')"
          />
        </div>
      </template>
      <template v-slot:item.btn="{ item }">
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
export default {
  name: "TableCustomer",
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
      showEye: false,
      
      showPasswords: {},
      showMobileNo: {},
      showEmail: {},
    };
  },
  methods: {
    toggleIdentifyVisibility(index) {
      this.$set(this.showPasswords, index, !this.showPasswords[index]);
    },
    toggleMobileNoVisibility(index) {
      this.$set(this.showMobileNo, index, !this.showMobileNo[index]);
    },
    toggleEmailVisibility(index) {
      this.$set(this.showEmail, index, !this.showEmail[index]);
    },
    togglePhone(item) {
      item.hide_phone = !item.hide_phone;
    },
    onClick(val) {
      this.$emit("viewDetail", val);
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
