<template>
  <v-menu
    v-model="menu"
    :close-on-content-click="false"
    :nudge-right="40"
    transition="scale-transition"
    offset-y
    min-width="auto"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-text-field
        v-model="date"
        :label="labelValue"
        append-icon="mdi-calendar"
        readonly
        v-bind="attrs"
        v-on="on"
        outlined
        :rule="rule"
      ></v-text-field>
    </template>
    <v-date-picker locale="th"  v-model="date" @input="menu = false"></v-date-picker>
  </v-menu>
</template>

<script>
export default {
  name: "DateForm",
  props: {
    labelValue: {
      type: String,
      default: "",
    },
    type: {
      type: String,
    },
  },
  data() {
    return {
      menu: false,
      date: null
    };
  },
  watch : {
    date() {
      this.onChageDate()
    }
  },
  methods: {
    onChageDate() {
      this.$emit("onChageDate", this.type, this.date);
    }
  }
};
</script>
