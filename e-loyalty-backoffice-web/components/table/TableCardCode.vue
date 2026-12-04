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
      <template v-slot:item.MOBILE="{ item, index }">
        <div class="d-flex">
          <span>
            {{
              showMobileNo[index]
                ? item.MOBILE
                : $helpers.hiddenStartString(item.MOBILE)
            }}
          </span>

          <v-icon
            v-if="!!item.MOBILE"
            class="pl-1"
            size="16"
            @click="() => toggleMobileNoVisibility(index)"
            >{{ showMobileNo[index] ? "mdi-eye" : "mdi-eye-off" }}</v-icon
          >
        </div>
      </template>
      <template v-slot:item.STATUS="{ item }">
        <div class="d-flex justify-center">
          <v-switch
            color="green"
            @click="change_status(item)"
            inset
            v-model="item.STATUS"
          />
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
  name: "TableCardCode",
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
      showMobileNo: {},
    };
  },
  methods: {
    toggleMobileNoVisibility(index) {
      this.$set(this.showMobileNo, index, !this.showMobileNo[index]);
    },
    change_status(item) {
      this.$emit("change_status", item);
    },
  },
  mounted() {
    this.currentPage = this.page;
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
