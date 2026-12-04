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
      <template v-slot:item.type="{ item }">
        <div class="status">{{ item.type }}</div>
      </template>
      <template v-slot:item.description="{ item }">
        <div class="pa-2" style="max-width: 200px">
          <span
            style="
              overflow: hidden;
              display: -webkit-box;
              -webkit-line-clamp: 3;
              -webkit-box-orient: vertical;
            "
            v-html="item?.BLOG_DESC_TH"
          ></span>
        </div>
      </template>
      <template v-slot:item.period="{ item }">
        <v-row>
          <v-col>
            <div>
              {{
                item.PERIOD_FROM
                  ? $helpers.formatBuddhistDate(item.PERIOD_FROM)
                  : ""
              }}
              -
            </div>
            <div>
              {{
                item.PERIOD_TO
                  ? $helpers.formatBuddhistDate(item.PERIOD_TO)
                  : ""
              }}
            </div>
          </v-col>
        </v-row>
      </template>
      <template v-slot:item.STATUS="{ item }">
        <div :class="statusClass(item.STATUS)">{{ item.STATUS }}</div>
      </template>
      <template v-slot:item.btn="{ item }">
        <v-btn color="primary" small text @click="onClick(item)"
          >View detail</v-btn
        >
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
  name: "TableStory",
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
    return { };
  },
  methods: {
    onClick(val) {
      this.$emit("edit", val);
    },
    statusClass(status) {
      return {
        "div-status-green": status === "Published",
        "div-status-red": status === "Failed",
        "div-status-blue": status === "Scheduled",
        "div-status-gray": status === "Unpublished",
      };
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
.status {
  display: inline-block;
  background-color: #f0f5ff;
  padding: 5px 10px;
  border-radius: 5px;
  text-align: center;
}
.div-status-green {
  display: inline-block;
  background-color: #f0fff0;
  color: #00c853;
  border: 1px solid #00c853;
  padding: 5px 10px;
  border-radius: 5px;
  text-align: center;
}
.div-status-blue {
  display: inline-block;
  background-color: #f0f5ff;
  color: #2f54eb;
  border: 1px solid #2f54eb;
  padding: 5px 10px;
  border-radius: 5px;
  text-align: center;
}
.div-status-red {
  display: inline-block;
  background-color: #fff0f0;
  color: #d32f2f;
  border: 1px solid #d32f2f;
  padding: 5px 10px;
  border-radius: 5px;
  text-align: center;
}
.div-status-gray {
  display: inline-block;
  background-color: #f2f2fd;
  color: #757575;
  border: 1px solid #757575;
  padding: 5px 10px;
  border-radius: 5px;
  text-align: center;
}
.number-box {
  width: 50px;
  height: 30px;
  border-radius: 8px;
}
.ellipsis {
  width: 200px; /* กำหนดความกว้างของกล่องข้อความ */
  white-space: nowrap; /* ทำให้ข้อความอยู่ในบรรทัดเดียว */
  overflow: hidden; /* ซ่อนข้อความที่เกินออกไป */
  text-overflow: ellipsis; /* เพิ่ม ... เมื่อข้อความยาวเกิน */
}
</style>
