<template>
  <div>
    <v-data-table
      :headers="headersItems"
      :items="listItems"
      :page.sync="page"
      :items-per-page="itemsPerPage"
      hide-default-footer
      class="elevation-1"
      @page-count="pageCount = $event"
    >
      <template v-slot:item.status="{ item }">
        <div :class="statusClass(item.status)" class="text-center align-center">
          {{ item.status }}
        </div>
      </template>
      <template v-slot:item.btn="{ item }">
        <v-btn color="primary" small text>Edit</v-btn>
      </template>
    </v-data-table>
    <div class="text-center float-right pt-2">
      <v-pagination class="custom-pagination" v-model="page" :length="pageCount"/>
    </div>
  </div>
</template>

<script>
export default {
  name: "TableStatus",
  props: {
    headersItems: {
      type: Array,
      required: true,
    },
    listItems: {
      type: Array,
      required: true,
    },
    itemsPerPage: {
      type: Number,
      required: true,
    },
  },
  data() {
    return {
      page: 1,
      pageCount: 0,
      //   itemsPerPage: 5,
      //   headersItems: [
      //     {
      //       text: "Title",
      //       align: "start",
      //       value: "title",
      //     },
      //     { text: "Period", value: "period" },
      //     { text: "Status", value: "status" },
      //     { text: "Created date", value: "created_date" },
      //     { text: "Action", value: "action" },
      //   ],
      //   listItems: [
      //     {
      //       title: "JID Referal Program แนะนำเพื่อนรับเงินคืน 20%",
      //       period: "2020-01-01 - 2021-01-01",
      //       status: "Published",
      //       created_date: "2020-01-01",
      //     },
      //     {
      //       title: "JID Referal Program แนะนำเพื่อนรับเงินคืน 20%",
      //       period: "2020-01-01 - 2021-01-01",
      //       status: "Published",
      //       created_date: "2020-01-01",
      //     },
      //   ],
    };
  },

  methods: {
    statusClass(status) {
      return {
        "div-status-green": status === "Published",
        "div-status-blue": status === "Scheduled",
        "div-status-gray": status === "Expired",
      };
    },
  },
};
</script>

<style>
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
