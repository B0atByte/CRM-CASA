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
      <template v-slot:item.BANNER_IMAGE="{ item }">
        <div style="width: 200px" class="py-2">
          <img
            :src="`${url_pool}/banners/${item.BANNER_IMAGE}`"
            crossorigin="anonymous"
            alt=""
            style="width: 100%"
          />
        </div>
      </template>
      <template v-slot:item.PERIOD="{ item }">
        {{
          item.PERIOD_FROM ? $helpers.formatBuddhistDate(item.PERIOD_FROM) : ""
        }}
        -
        {{ item.PERIOD_TO ? $helpers.formatBuddhistDate(item.PERIOD_TO) : "" }}
      </template>
      <template v-slot:item.STATUS="{ item }">
        <div class="d-flex justify-center">
          <v-switch
            color="green"
            @click="change_status(item)"
            inset
            value="Published"
            v-model="item.STATUS"
          />
        </div>
      </template>
      <template v-slot:item.CREATE_DATE="{ item }">
        {{
          item.CREATE_DATE ? $helpers.formatBuddhistDate(item.CREATE_DATE) : "-"
        }}
      </template>
      <template v-slot:item.UPDATE_DATE="{ item }">
        {{
          item.UPDATE_DATE ? $helpers.formatBuddhistDate(item.UPDATE_DATE) : "-"
        }}
      </template>
      <template v-slot:item.btn="{ item }">
        <v-btn color="primary" small text @click="onClickView(item)"
          >View detail</v-btn
        >
      </template>
      <template v-slot:item.BANNER_ACTION="{ item }">
        <div v-if="item.BANNER_ACTION" class="div-status">
          {{ item.BANNER_ACTION }}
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
  name: "TableBanner",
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
    },
    totalPage: {
      type: Number,
    },
    limitPage: {
      type: Number,
    },
  },
  data() {
    return {
      url_pool: "",
    };
  },
  methods: {
    onClickView(item) {
      this.$emit("onClickView", item);
    },
    change_status(item) {
      this.$emit("change_status", item);
    },
  },
  async mounted() {
    this.url_pool = process.env.API_URL_POOL;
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
