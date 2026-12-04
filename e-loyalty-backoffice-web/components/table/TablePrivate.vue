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
        <v-btn color="primary" small text @click="onClick(item)">Edit</v-btn>
      </template>
      <template v-slot:item.status="{ item }">
        <div class="d-flex justify-center">
          <v-switch color="success" v-model="item.status" inset />
        </div>
      </template>
    </v-data-table>
  </div>
</template>

<script>
export default {
  name: "TablePrivate",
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
};
</script>
