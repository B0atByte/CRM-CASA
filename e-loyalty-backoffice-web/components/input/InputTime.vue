<template>
  <v-text-field
    v-model="time"
    class="custom-input"
    type="time"
    :rules="rules"
    single-line
    outlined
    dense
    :disabled="disabled"
    :max="max"
    :min="min"
    v-bind="timeAttributes"
  />
</template>

<script>
export default {
  name: "InputTime",
  props: {
    value: {
      type: [String],
      default: "",
      required: true,
    },
    rules: {
      type: Array,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    max: {
      type: String,
    },
    min: {
      type: String,
    },
  },
  data() {
    return {
      menu: false,
      isEditing: false,
    };
  },
  computed: {
    time: {
      get() {
        return this.value || "";
      },
      set(val) {
        this.$emit("input", val);
      },
    },
    timeAttributes() {
      return {
        min: this.min,
        max: this.max,
      };
    },
  },
};
</script>
