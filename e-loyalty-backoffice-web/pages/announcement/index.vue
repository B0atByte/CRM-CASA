<template>
  <v-container grid-list-xs>
    <v-card outlined>
      <v-card-text>
        <v-row align="center">
          <v-col cols="1">
            <div>Created date</div>
          </v-col>

          <v-col cols="3">
            <v-text-field
              label="Date"
              single-line
              outlined
              dense
              hide-details
              required
            ></v-text-field>
          </v-col>

          <v-col cols="1">
            <div>Title</div>
          </v-col>

          <v-col cols="3">
            <v-text-field
              label="Search"
              single-line
              outlined
              dense
              hide-details
            ></v-text-field>
          </v-col>
          <v-spacer></v-spacer>
          <v-row no-gutters class="text-right" cols="4">
            <v-btn color="success" outlined>
              <v-icon left>mdi-magnify</v-icon>
              Search
            </v-btn>

            <v-btn class="ml-2" outlined>Reset</v-btn>
          </v-row>
        </v-row>
      </v-card-text>
      <v-card-text>
        <v-tabs v-model="selectionTabs" color="back">
          <v-tab v-for="tab in tabs" :key="tab.id">{{ tab.title }}</v-tab>
        </v-tabs>
        <!-- <v-tabs-items v-model="selectionTabs">
          <v-tab-item v-for="item in tabs" :key="item.tab">
            <v-card flat>
              <v-card-text>{{ item.title }}</v-card-text>
            </v-card>
          </v-tab-item>
        </v-tabs-items> -->
      </v-card-text>
      <v-card-text>
        <v-row class="justify-space-between" no-gutters>
          <div>3 Results</div>
          <v-btn dark @click="gotoCareate()">+ Create</v-btn>
        </v-row>
      </v-card-text>
      <v-card-text>
        <TableStatus
          :headersItems="headersItems"
          :listItems="listItems"
          :page.sync="page"
          :items-per-page="itemsPerPage"
        />
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import table from "~/components/table/";
const { TableStatus } = table;
export default {
  components: {
    TableStatus,
  },
  name: "announcement",
  data() {
    return {
      selectionTabs: 0,
      page: 1,
      pageCount: 0,
      itemsPerPage: 5,
      tabs: [
        {
          id: 1,
          title: "All Status",
        },
        {
          id: 2,
          title: "Scheduled",
        },
        {
          id: 3,
          title: "Published",
        },
        {
          id: 4,
          title: "Unpublished",
        },
        {
          id: 5,
          title: "Expired",
        },
      ],
      headersItems: [
        {
          text: "Title",
          align: "start",
          value: "title",
        },
        { text: "Period", value: "period" },
        { text: "Status", align: "center", value: "status" },
        { text: "Created date", value: "created_date" },
        { text: "Action", align: "center", value: "btn" },
      ],
      listItems: [
        {
          title: "JID Referal Program แนะนำเพื่อนรับเงินคืน 20%",
          period: "2020-01-01 - 2021-01-01",
          status: "Published",
          created_date: "2020-01-01",
        },
        {
          title: "JID Referal Program แนะนำเพื่อนรับเงินคืน 20%",
          period: "2020-01-01 - 2021-01-01",
          status: "Scheduled",
          created_date: "2020-01-01",
        },
        {
          title: "JID Referal Program แนะนำเพื่อนรับเงินคืน 20%",
          period: "2020-01-01 - 2021-01-01",
          status: "Expired",
          created_date: "2020-01-01",
        },
      ],
    };
  },
  methods: {
    gotoCareate() {
      this.$router.push("/announcement/careate");
    },
  },
};
</script>
