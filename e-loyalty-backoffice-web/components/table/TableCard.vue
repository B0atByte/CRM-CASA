<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="items"
      :items-per-page="limitPage"
      hide-default-footer
      class="elevation-1"
    >
      <template v-slot:item.no="{ index }">
        <div class="text-center align-center">
          {{ (currentPage - 1) * limitPage + 1 + index }}
        </div>
      </template>
      <template v-slot:item.CARD_NAME="{ item }">
        <v-row>
          <v-col>
            <div>{{ item.CARD_NAME_TH }}</div>
            <div>ID: {{ item.CARD_ID }}</div>
          </v-col>
        </v-row>
      </template>
      <template v-slot:item.CARD_EXPIRE_DATE="{ item }">
        <v-row>
          <v-col>
            <div>
              {{
                item.CARD_EXPIRE_DATE
                  ? $helpers.formatBuddhistDate(item.CARD_EXPIRE_DATE)
                  : "-"
              }}
            </div>
          </v-col>
        </v-row>
      </template>

      <template v-slot:item.TOTAL="{ item }">
        <div class="d-flex justify-center">
          <div class="progress-container">
            <div
              class="progress-bar"
              :style="{
                width: calculateProgress(0, item.TOTAL, item.ON_BOARDING) + '%',
              }"
            ></div>
          </div>
        </div>
        <span>{{ item.ON_BOARDING }}/{{ item.TOTAL }}</span>
      </template>

      <template v-slot:item.CARD_STATUS="{ item }">
        <div class="d-flex justify-center">
          <v-switch
            color="green"
            @click="change_status(item)"
            inset
            v-model="item.CARD_STATUS"
          />
        </div>
      </template>

      <template v-slot:item.btn="{ item }">
        <v-btn color="primary" small text @click="onClick(item)"
          >view detail</v-btn
        >
        <v-btn color="error" small text @click="onDelete(item)">
          <v-icon small left>mdi-delete</v-icon>ลบ
        </v-btn>
      </template>
    </v-data-table>
    <v-row no-gutters>
      <v-col cols="12">
        <div class="mt-2 w-full float-end">
          <v-pagination
            class="custom-pagination"
            v-model="currentPage"
            :length="totalPage"
            :total-visible="7"
          />
        </div>
      </v-col>
    </v-row>
  </div>
</template>

<script>
export default {
  name: "TableCard",
  props: {
    headers: {
      type: Array,
      required: true,
    },
    items: {
      type: Array,
      required: true,
    },
    page: {
      type: Number,
      required: true,
    },
    totalPage: {
      type: Number,
      required: true,
    },
    limitPage: {
      type: Number,
      required: true,
    },
  },
  data() {
    return {
    };
  },
  methods: {
    onClick(item) {
      this.$emit("edit", item);
    },
    onDelete(item) {
      this.$emit("delete", item);
    },
    calculateProgress(min, max, value) {
      if (max === min) return 0;
      return ((value - min) / (max - min)) * 100;
    },
    change_status(item) {
      this.$emit("change_status", item);
    },
  },
  computed: {
    currentPage: {
      get() {
        return this.page;
      },
      set(newValue) {
        // Optionally, you can emit an event to notify the parent
        this.$emit("page-change", newValue);
      },
    },
  },
};
</script>

<style>
.progress-container {
  display: flex;
  align-items: center;
  width: 50%;
  background-color: #f5f5f5; /* สีพื้นหลังของ container */
  border-radius: 10px;
  overflow: hidden;
  height: 8px;
}

.progress-bar {
  height: 8px;
  background-color: #2f54eb; /* สีแทบคงที่ไม่ต้องคำนวณ */
  border-radius: 10px;
  transition: width 0.3s ease-in-out;
}

.progress-text {
  margin-left: 10px;
  font-size: 14px;
}
.v-application--is-ltr .v-input--selection-controls__input {
  margin-right: 0 !important;
}
</style>
