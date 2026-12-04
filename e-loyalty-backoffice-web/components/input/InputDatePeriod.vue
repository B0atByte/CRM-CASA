<template>
  <v-menu
    ref="menu"
    v-model="menu"
    :close-on-content-click="false"
    transition="scale-transition"
    offset-y
    min-width="auto"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-text-field
        class="custom-input"
        append-icon="mdi-calendar"
        :label="label"
        :value="dateRangeText"
        :rules="rules"
        :disabled="disabled"
        placeholder="Start Date - End Date"
        v-bind="attrs"
        v-on="on"
        single-line
        outlined
        dense
        readonly
      />
    </template>

    <v-card>
      <v-row no-gutters>
        <v-col>
          <v-date-picker
            locale="th"
            v-model="period"
            range
            no-title
            scrollable
            :max="max"
            :min="min"
          >
            <v-spacer />
            <template>
              <v-btn text color="primary" @click="confirmDateRange">OK</v-btn>
            </template>
          </v-date-picker>
        </v-col>
      </v-row>
    </v-card>
  </v-menu>
</template>

<script>
export default {
  name: "InputDatePeriod",
  props: {
    label: {
      type: String,
      default: "",
    },
    value: {
      type: Object,
      default: () => ({ start_date: null, end_date: null }),
      required: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    rules: { type: Array },
    showTime: {
      type: Boolean,
      default: true,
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
      selectedDates: [this.value.start_date, this.value.end_date],
      period: [this.value.start_date, this.value.end_date],
    };
  },
  computed: {
    dateRangeText() {
      const [start_date, end_date] = this.selectedDates;
      if (!start_date || !end_date) return "";
      const formattedValue =
        this.$helpers.formatBuddhistDate(
          `${start_date} 00:00:00`,
          this.showTime
        ) +
        " - " +
        this.$helpers.formatBuddhistDate(`${end_date} 23:59:59`, this.showTime);
      return formattedValue;
    },
  },
  methods: {
    confirmDateRange() {
      // Confirms the date range when OK button is clicked
      const [start_date, end_date] = this.checkCorrectDateRange(this.period);
      if (start_date && end_date) {
        const formattedValue = {
          start_date: `${start_date} 00:00:00`,
          end_date: `${end_date} 23:59:59`,
        };
        this.$emit("input", formattedValue);
      }
      this.menu = false; // Close the menu
    },
    checkCorrectDateRange(period_data) {
      const [start_date, end_date] = period_data;
      if (new Date(start_date) > new Date(end_date)) {
        return [end_date, start_date];
      }
      return [start_date, end_date];
    },
    formatPeriodToPicker(newValue) {
      let formatStart = "";
      let formatEnd = "";
      if (typeof newValue.start_date === "string") {
        if (newValue.start_date.includes(" "))
          formatStart = newValue.start_date.split(" ")?.[0];
        else if (newValue.start_date.includes("T"))
          formatStart = newValue.start_date.split("T")?.[0];
        else formatStart = newValue.start_date;
      }
      if (typeof newValue.end_date === "string") {
        if (newValue.end_date.includes(" "))
          formatEnd = newValue.end_date.split(" ")?.[0];
        else if (newValue.end_date.includes("T"))
          formatEnd = newValue.end_date.split("T")?.[0];
        else formatEnd = newValue.end_date;
      }

      return { formatStart, formatEnd };
    },
  },
  watch: {
    value: {
      handler(newValue) {
        const { formatStart, formatEnd } = this.formatPeriodToPicker(newValue);
        this.period = [formatStart || "", formatEnd || ""];
        this.selectedDates = [formatStart || "", formatEnd || ""];
      },
      deep: true,
    },
    menu: {
      handler(newValue) {
        if (!newValue) this.period = this.selectedDates;
      },
    },
  },
};
</script>
