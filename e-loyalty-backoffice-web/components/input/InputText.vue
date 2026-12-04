<template>
  <v-text-field
    class="custom-input"
    :label="label"
    :value="value"
    @input="$emit('input', $event)"
    :rules="rules"
    :disabled="disabled"
    hide-details="auto"
    v-bind="$attrs"
    v-on="$listeners"
    single-line
    outlined
    dense
  />
</template>

<script>
export default {
  name: "InputText",
  props: {
    label: {
      type: String,
      default: "",
    },
    value: {
      type: [String, Number],
      default: "",
    },
    rules: {
      type: Array,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  // data() {
  //   return {
  //     inputValue: this.value,
  //   };
  // },
  // watch: {
  //   value(newValue) {
  //     this.inputValue = newValue;
  //   },
  //   inputValue(newValue) {
  //     this.$emit("input", newValue);
  //   },
  // },
  // methods: {
  //   onInput(value) {
  //     this.$emit("input", value);
  //   },
  // },
};
</script>

<style>
.custom-input.v-input.v-input__slot--is-focused {
  border-color: #007bff !important;
}
.custom-input.v-input__slot {
  border: 1px solid #ccc !important;
  background-color: #f5f5f5 !important;
}
.custom-input.v-input.v-input__slot--is-disabled {
  border: 1px solid #ccc;
  background-color: #f5f5f5;
}
.custom-input.v-input__control.v-input__slot {
  background-color: red !important;
}
</style>
