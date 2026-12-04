<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="items"
      hide-default-footer
      class="elevation-1"
      :items-per-page="limitPage"
    >
      <template v-slot:item.role="{ item }">
        <div class="div-status">{{ item.role }}</div>
      </template>
      <template v-slot:item.btn="{ item, index }">
        <v-btn color="primary" small text @click="handleEditForm(item)"
          >View detail</v-btn
        >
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
      <template v-slot:item.UPDATE_DATE="{ item }">
        <!-- <span class="table-body-text">{{ item.UPDATED_DATE}}</span> -->
        {{ `${$helpers.formatBuddhistDate(item.UPDATED_DATE)}` }}
      </template>
      <template v-slot:item.CREATE_DATE="{ item }">
        <!-- <span class="table-body-text">{{ item.CREATED_DATE}}</span> -->
        {{ `${$helpers.formatBuddhistDate(item.CREATED_DATE)}` }}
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
  name: "TableUser",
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
      textLog: "",
      listItem: {},

      showMobileNo: {},
      showEmail: {},
    };
  },
  methods: {
    toggleMobileNoVisibility(index) {
      this.$set(this.showMobileNo, index, !this.showMobileNo[index]);
    },
    toggleEmailVisibility(index) {
      this.$set(this.showEmail, index, !this.showEmail[index]);
    },
    handleEditForm(val) {
      this.$emit("goToEdit", val);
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

<style>
.div-status {
  display: inline-block;
  background-color: #f0f5ff;
  padding: 5px 10px;
  border-radius: 5px;
  text-align: center;
}
</style>
