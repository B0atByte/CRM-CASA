<template>
  <v-text-field
    class="textIsDisabled"
    :label="labelName"
    v-model="inputValue"
    :disabled="disabled"
    @input="onInput"
    :rules="rules"
    type="number"
    :hide-details="hideDetails"
    :min="min"
    single-line
    outlined
    dense
  />
</template>

<script>
export default {
  name: "InputNumber",
  props: {
    labelName: {
      type: String,
      default: "",
    },
    value: {
      type: [Number, String], // Allow both number and string inputs
      default: 0,
    },
    rules: {
      type: Array,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    hideDetails: {
      type: Boolean,
      default: false,
    },
    min: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      inputValue: this.formatToNumber(this.value),
    };
  },
  watch: {
    value(newValue) {
      this.inputValue = this.formatToNumber(newValue);
    },
    inputValue(newValue) {
      this.$emit("input", this.formatToNumber(newValue));
    },
  },
  methods: {
    formatToNumber(value) {
      const num = Number(value);
      return isNaN(num) ? 0 : num;
    },
    onInput(value) {
      this.inputValue = this.formatToNumber(value);
      this.$emit("input", this.inputValue);
    },
  },
};
</script>

<style>
.textIsDisabled:disabled {
  background-color: #000000;
}
</style>
