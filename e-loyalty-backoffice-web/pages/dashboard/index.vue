<template>
  <v-container grid-list-xs>
    <v-card outlined>
      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="items"
          hide-default-footer
          class="elevation-1"
        >
          <template v-slot:item.btn="{ item }">
            <v-btn color="primary" small text @click="onClickView(item)"
              >View detail</v-btn
            >
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import Table from "~/components/table/";
const { TableBanner } = Table;
export default {
  components: {
    TableBanner,
  },
  name: "Banner",
  data() {
    return {
      page: 1,
      headers: [
        {
          text: "Page",
          align: "start",
          value: "page",
        },
        {
          text: "Section Name",
          value: "name",
        },
        {
          text: "No. of Item",
          value: "item",
        },
        {
          text: "Action",
          align: "center",
          value: "btn",
        },
      ],

      items: [
        {
          page: "Home",
          name: "Promotion",
          item: "30",
        },
        {
          page: "Home",
          name: "News",
          item: "42",
        },
        {
          page: "Home",
          name: "Promotion",
          item: "30",
        },
        {
          page: "Home",
          name: "News",
          item: "42",
        },
        {
          page: "Home",
          name: "Promotion",
          item: "30",
        },
        {
          page: "Home",
          name: "News",
          item: "42",
        },
      ],
    };
  },
  methods: {
    onClickView(item) {
      this.$router.push({ path: `/banner/detail/1` });
    },
  },
};
</script>
