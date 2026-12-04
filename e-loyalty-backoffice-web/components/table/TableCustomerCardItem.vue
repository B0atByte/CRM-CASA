<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="items"
      :items-per-page="5"
      hide-default-footer
      class="elevation-1"
    >
      <template v-slot:item.no="{ index }">
        <div class="text-center align-center">
          {{ 1 + index }}
        </div>
      </template>
      <template v-slot:item.CARD_NAME="{ item }">
        <div>{{ item.CARD?.CARD_NAME_TH }}</div>
      </template>
    </v-data-table>
  </div>
</template>

<script>
export default {
  name: "TableCustomerCardItem",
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
      showPasswords: {},
    };
  },
  methods: {
    emitPage() {
      // Emit the current page to the parent component
      this.$emit("page-change", this.currentPage);
    },
    toggleIdentifyVisibility(index) {
      this.$set(this.showPasswords, index, !this.showPasswords[index]);
    },
  },
};
</script>

<style></style>
