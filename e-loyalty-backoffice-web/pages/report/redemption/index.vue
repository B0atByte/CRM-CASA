<template>
  <v-container grid-list-xs>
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
              />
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

            <v-col class="text-right">
              <v-btn color="success" type="submit" outlined>
                <v-icon left>mdi-magnify</v-icon>
                Search
              </v-btn>
              <v-btn class="mr-2" outlined @click="handleResetSearch"
                >Reset</v-btn
              >
            </v-col>
          </v-row>
          <v-row align="center" class="mt-2" no-gutters>
            <v-col cols="2">
              <v-select
                label="Select"
                v-model="selectedPeriod"
                :items="selectionPeriod"
                item-text="label"
                item-value="value"
                outlined
                single-line
                dense
                hide-details
              ></v-select>
            </v-col>
            <v-col cols="3">
              <InputDatePeriod v-model="search.period" :showTime="false" />
            </v-col>
            <v-col cols="1" class="pl-4">Coupon status</v-col>
            <v-col cols="3">
              <v-select
                label="Select"
                v-model="search.status_used"
                :items="selectionStatus"
                item-text="text"
                item-value="value"
                outlined
                single-line
                dense
                hide-details
              ></v-select>
            </v-col>
            <v-col cols="3" class="text-right">
              <v-btn class="ml-2" outlined @click="handleReport"
                ><v-icon>mdi-microsoft-excel</v-icon> Export excel
              </v-btn>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-text>
        <TableReportRedemption
          :headers="headers"
          :items="items"
          :page="pageData.page"
          :totalPage="pageData.totalPage"
          :limitPage="pageData.limitPage"
          @page-change="handlePageChange"
        />
      </v-card-text>
    </v-card>
    <!-- <DialogSend v-model="dialogSend" /> -->
    <DialogReport
      v-model="isDialogDownload"
      :dataDownload="dataDownload"
      :fileName="`coupon-${$helpers.formatBuddhistDate(new Date())}`"
      :loading="loadingDownload"
    />
  </v-container>
</template>

<script>
import table from "~/components/table";
import dialog from "~/components/dialog";
import Input from "~/components/input/";
import selectbox from "~/components/selectbox";
import ConfigTable from "~/configs/table";
import ConfigCoupon from "~/configs/coupon";

const { TableReportRedemption } = table;
const { DialogSend, DialogReport } = dialog;
const { InputDatePeriod } = Input;
const { SelectInput } = selectbox;
const { ReportRedemption } = ConfigTable;
const { StatusUsed } = ConfigCoupon;

const defaultSearch = {
  period: { start_date: "", end_date: "" },
  status_used: null,
  search_fields: ["COUPON_NAME"],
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
    TableReportRedemption,
    DialogSend,
    DialogReport,
    InputDatePeriod,
    SelectInput,
  },
  name: "redemption",
  data() {
    return {
      selectedPeriod: "used_period",
      selectionSearch: [
        { label: "Coupon Name", value: ["COUPON_NAME"] },
        { label: "Coupon ID", value: ["COUPON_ID"] },
        { label: "Customer ID", value: ["PROFILE_ID"] },
        { label: "Coupon Code", value: ["COUPON_CODE"] },
      ],
      selectionPeriod: [
        { label: "Redeemed date", value: "redeemed_period" },
        { label: "Used date", value: "used_period" },
        { label: "Expired date", value: "expired_period" },
      ],
      selectionStatus: [...StatusUsed],
      headers: [...ReportRedemption],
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
    async handleLoad(page = 1) {
      this.loading = true;
      try {
        let search = {
          coupon_id: this.$route.params.id,
          page,
          status_used: this.search.status_used,
          search_fields: this.search.search_fields,
          search_string: this.search.search_string,
          [this.selectedPeriod]: { ...this.search.period },
        };

        let res = await this.$axios.post("/coupon/search_coupon_items", search);
        if (res && res.status) {
          const _data = res.data.data;
          //set data for pagination
          this.pageData.page = page;
          this.pageData.totalPage = _data.total_page;
          this.pageData.limitPage = _data.limit_page;
          this.pageData.totalItem = _data.total_item;
          //set data for table
          this.items = _data.items || [];
        }
      } catch (err) {
        this.pageData = { ...defaultPagination };
        this.items = [];
        console.error(err)
      } finally {
        this.loading = false;
      }
    },
    handlePageChange(value) {
      this.handleLoad(value);
    },
    handleSearch() {
      this.handleLoad();
    },
    handleResetSearch() {
      this.search = { ...defaultSearch };
    },
    initial() {
      this.handleLoad();
    },
    //Export Data
    async handleDataDownload() {
      this.loadingDownload = true;
      try {
        let search = {
          coupon_id: this.$route.params.id,
          status_used: this.search.status_used,
          search_fields: this.search.search_fields,
          search_string: this.search.search_string,
          [this.selectedPeriod]: { ...this.search.period },
        };
        let res = await this.$axios.post("/coupon/report_coupon_items", search);
        //set data for table
        this.dataDownload = res.data.data.items || [];
      } catch (error) {
        this.dataDownload = [];
      } finally {
        this.loadingDownload = false;
      }
    },
    handleReport() {
      this.isDialogDownload = true;
      this.handleDataDownload();
    },
  },
  mounted() {
    this.initial();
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
</style>
