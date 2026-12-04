<template>
  <v-select
    :items="items"
    :label="labelName"
    :disabled="disabled"
    :rules="rules"
    :item-text="itemText" 
    :item-value="itemValue" 
    v-model="selectedOption"
    outlined
    single-line
    dense
  >
  </v-select>
</template>

<script>
export default {
  name: "SelectInput",
  props: {
    labelName: {
      type: String,
    },
    value: {
      type: String,
      default: "",
    },
    items: {
      type: Array,
      default: () => [],
      required: true,
    },
    rules: {
      type: Array,
      default: () => []
    },
    itemText: {
      type: String,
    },
    itemValue: {
      type: String,
    },

    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      selectedOption: this.value,
    };
  },
  watch: {
    value(newValue) {
      this.selectedOption = newValue;
    },
    selectedOption(newValue) {
      this.$emit("input", newValue);
    },
  },
};
</script>
