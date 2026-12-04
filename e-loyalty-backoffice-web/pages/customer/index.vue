<template>
  <v-container grid-list-xs>
    <LoadingVue :visible="loading" />
    <v-card outlined>
      <v-card-text class="text--primary">
        <v-form @submit.prevent="handleSearch">
          <v-row align="center" no-gutters>
            <v-col cols="2">
              <v-select
                label="Select"
                v-model="search.search_fields"
                :items="selectionSearch"
                item-text="label"
                item-value="value"
                outlined
                single-line
                dense
                hide-details
              ></v-select>
            </v-col>
            <v-col cols="3">
              <v-text-field
                label="Search"
                v-model="search.search_string"
                single-line
                outlined
                dense
                hide-details
              ></v-text-field>
            </v-col>
            <v-col class="pl-2 text-center" cols="1"> Birth Month </v-col>
            <v-col cols="3">
              <v-select
                :items="selectionMonth"
                v-model="search.birth_month"
                label="Select"
                item-text="label"
                item-value="value"
                single-line
                outlined
                dense
                hide-details
                required
              ></v-select>
            </v-col>
            <v-col cols="3">
              <div class="d-flex justify-end ga-2">
                <v-btn color="success" type="submit" outlined>
                  <v-icon left>mdi-magnify</v-icon>
                  Search
                </v-btn>
                <v-btn class="ml-2" outlined @click="handleResetSearch"
                  >Reset</v-btn
                >
              </div>
            </v-col>
          </v-row>
          <v-row align="center" class="mt-2" no-gutters>
            <v-col cols="1"> Register date </v-col>
            <v-col cols="3">
              <InputDatePeriod
                v-model="search.register_period"
                :showTime="false"
              />
            </v-col>
            <v-col cols="1" offset="1" class="pl-4">Last login date</v-col>
            <v-col cols="3">
              <InputDatePeriod
                v-model="search.last_login_period"
                :showTime="false"
              />
            </v-col>
            <v-col cols="3">
              <div class="d-flex justify-end ga-2">
                <v-btn class="ml-2" outlined @click="handleReport"
                  ><v-icon>mdi-microsoft-excel</v-icon> Export excel</v-btn
                >
              </div>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-text>
        <TableCustomer
          :headers="headers"
          :items="items"
          :page="pageData.page"
          :totalPage="pageData.totalPage"
          :limitPage="pageData.limitPage"
          @viewDetail="gotoInfo"
          @page-change="handlePageChange"
        />
      </v-card-text>
    </v-card>

    <DialogReport
      v-model="isDialogDownload"
      :dataDownload="dataDownload"
      :fileName="`customer-${$helpers.formatBuddhistDate(new Date())}`"
      :loading="loadingDownload"
    />
  </v-container>
</template>

<script>
import input from "~/components/input";
import table from "~/components/table";
import dialog from "~/components/dialog";
import ConfigTable from "~/configs/table";
import LoadingVue from "~/components/Loading.vue";

const { DialogReport } = dialog;
const { InputDatePeriod } = input;
const { TableCustomer } = table;
const { Customer } = ConfigTable;

const defaultSearch = {
  birth_month: "",
  register_period: { start_date: "", end_date: "" },
  last_login_period: { start_date: "", end_date: "" },
  search_fields: ["ID_CARD", "PASSPORT_NO"],
  search_string: "",
};

const defaultPagination = {
  page: 1,
  totalPage: 1,
  limitPage: 20,
  totalItem: 0,
};

export default {
  components: {
    InputDatePeriod,
    TableCustomer,
    DialogReport,
    LoadingVue,
  },
  name: "Customer",
  data() {
    return {
      selectionSearch: [
        { label: "ID card/Passport No.", value: ["ID_CARD", "PASSPORT_NO"] },
        { label: "First name", value: ["FIRST_NAME"] },
        { label: "Last name", value: ["LAST_NAME"] },
        { label: "Phone number", value: ["MOBILE_NO"] },
        { label: "Email", value: ["EMAIL"] },
      ],
      selectionMonth: [
        { label: "มกราคม", value: "1" },
        { label: "กุมภาพันธ์", value: "2" },
        { label: "มีนาคม", value: "3" },
        { label: "เมษายน", value: "4" },
        { label: "พฤษภาคม", value: "5" },
        { label: "มิถุนายน", value: "6" },
        { label: "กรกฏาคม", value: "7" },
        { label: "สิงหาคม", value: "8" },
        { label: "กันยายน", value: "9" },
        { label: "ตุลาคม", value: "10" },
        { label: "พฤศจิกายน", value: "11" },
        { label: "ธันวาคม", value: "12" },
      ],
      headers: Customer,
      items: [],
      loading: false,
      search: { ...defaultSearch },
      pageData: { ...defaultPagination },

      //Export Data
      isDialogDownload: false,
      dataDownload: [],
      loadingDownload: false,
    };
  },
  methods: {
    statusClass(status) {
      return {
        "level-gold": status === "Gold",
        "level-silver": status === "Silver",
        "level-bronze": status === "Bronze",
      };
    },
    handlePageChange(value) {
      // Update selected page
      this.handleLoad(value);
    },
    gotoInfo(val) {
      this.$router.push(`/customer/info/${val.PROFILE_ID}`);
    },
    async handleLoad(page = 1) {
      this.loading = true;
      try {
        let search = {
          page,
          ...this.search,
          register_period: this.search.register_period
            ? this.search.register_period
            : null,
        };
        let res = await this.$axios.post("/customer/search_customer", search);
        const _data = res.data.data;
        //set data for pagination
        this.pageData.page = page;
        this.pageData.totalPage = _data.total_page;
        this.pageData.limitPage = _data.limit_page;
        this.pageData.totalItem = _data.total_item;
        //set data for table
        this.items = _data.items || [];
      } catch (err) {
        this.pageData = { ...defaultPagination };
        this.items = [];
      } finally {
        this.loading = false;
      }
    },
    handleSearch() {
      this.handleLoad();
    },
    handleResetSearch() {
      this.search = { ...defaultSearch };
    },
    //Export Data
    async handleDataDownload() {
      this.loadingDownload = true;
      try {
        let search = {
          ...this.search,
          register_period: this.search.register_period
            ? this.search.register_period
            : null,
        };
        let res = await this.$axios.post("/customer/report_customer", search);
        const _data = res.data.data;
        //set data for table
        this.dataDownload = _data.items || [];
      } catch (error) {
        console.error(error);
        this.dataDownload = [];
      } finally {
        this.loadingDownload = false;
      }
    },
    handleReport() {
      this.isDialogDownload = true;
      this.handleDataDownload();
    },
    initial() {
      this.handleLoad();
    },
  },
  mounted() {
    this.initial();
  },
};
</script>

<style>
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
</style>
