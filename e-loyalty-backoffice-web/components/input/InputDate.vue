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
        :value="dateText"
        :rules="rules"
        :disabled="disabled"
        placeholder="Date"
        v-bind="attrs"
        v-on="on"
        single-line
        outlined
        dense
        readonly
      />
    </template>

    <!-- Date Picker and Time Selectors -->
    <v-card>
      <v-row no-gutters>
        <v-col>
          <v-date-picker
            locale="th"
            v-model="date"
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
  name: "InputDate",
  props: {
    label: {
      type: String,
      default: "",
    },
    value: {
      type: String,
      default: "",
      required: true,
    },
    disabled: {
      type: Boolean,
      default: true,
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
      date: this.value,
      selectedDate: this.value,
      menu: false,
    };
  },
  computed: {
    dateText() {
      if (!this.selectedDate) return "";
      const format = this.selectedDate ? this.selectedDate.split(" ")?.[0] : "";
      const formattedValue = this.$helpers.formatBuddhistDate(
        `${format} 23:59:59`,
        this.showTime
      );
      return formattedValue;
    },
  },
  methods: {
    confirmDateRange() {
      if (this.date) {
        this.$emit("input", `${this.date} 23:59:59`);
      }
      this.menu = false;
    },
  },
  watch: {
    value: {
      handler(newValue) {
        const format = newValue ? newValue.split(" ")?.[0] : "";
        this.date = format;
        this.selectedDate = format;
      },
      deep: true,
    },
    menu: {
      handler(newValue) {
        if (!newValue) this.date = this.selectedDate;
      },
    },
  },
};
</script>

<style lang="scss" scoped>
.input-container {
  display: flex;
  border: 1px solid #ccc; /* ขอบที่ครอบคลุมทั้งสองช่อง */
  border-radius: 5px;
  overflow: hidden; /* ซ่อนส่วนที่เกินออกมา */
}

.input-container input {
  width: 100%;
  padding: 8px;
  border: none; /* เอาขอบออก */
  font-size: 16px;
  outline: none;
}

.input-left {
  border-right: 1px solid #ccc; /* ขอบระหว่างสองช่อง */
}

.input-container input:focus {
  border-color: #007bff; /* สีของขอบเมื่อถูกคลิก */
}
.input-container input:disabled {
  background-color: #f5f5f5; /* สีพื้นหลังเมื่อถูกคลิก */
}
</style>
