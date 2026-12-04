<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="items"
      hide-default-footer
      class="elevation-1"
    >
      <template v-slot:item.test="{ item }">
        <div>
            
        </div>
      </template>
      <template v-slot:item.image="{ item }">
        <img src="~/assets/icons/hq720_2.jpg" width="200px" height="50px" alt="">
      </template>
      <template v-slot:item.status="{ item }">
        <div :class="statusClass(item.status)" class="text-center align-center">
          {{ item.status }}
        </div>
      </template>
      <template v-slot:item.btn="{ item }">
        <v-btn color="primary" small text @click="onClick()">Edit</v-btn>
      </template>
    </v-data-table>
  </div>
</template>

<script>
export default {
  name: "TableDetailBanner",

  props: {
    headers: {
      type: Array,
      required: true,
    },
    items: {
      type: Array,
      required: true,
    },
  },

  methods: {
    statusClass(status) {
      return {
        "div-status-green": status === "Published",
        "div-status-blue": status === "Scheduled",
        "div-status-gray": status === "Expired",
      };
    },
    onClick() {
      this.$emit("onChange");
    },
  },
};
</script>
