<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="items"
      :items-per-page="5"
      hide-default-footer
      class="elevation-1"
    >
      <template v-slot:item.btn="{ item }">
        <v-btn color="primary" small text @click="gotoSection(item)">View detail</v-btn>
      </template>
    </v-data-table>
   
  </div>
</template>

<script>
export default {
  name: "TableSection",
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
  data() {
    return {
      page: 1,
    };
  },
  methods: {
    gotoSection(val) {
      this.$emit("gotoSection", val);
    },
  },
};
</script>
