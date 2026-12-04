<template>
  <v-container grid-list-xs>
    <LoadingVue :visible="loading" />
    <v-card outlined>
      <v-card-text class="text--primary">
        <v-form @submit.prevent="handleClickSearch">
          <v-row align="center" no-gutters>
            <v-col cols="2">
              <v-select
                label="Select"
                v-model="search.search_fields"
                :items="dropdownSelected"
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
                v-model="search.search_string"
                label="Search"
                outlined
                single-line
                dense
                hide-details
              ></v-text-field>
            </v-col>
            <v-col cols="1" class="pl-4"> Period </v-col>
            <v-col cols="3">
              <InputDatePeriod v-model="search.period" :showTime="false" />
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
            <v-col cols="1"> Coupon type </v-col>
            <v-col cols="4">
              <v-select
                label="Select"
                v-model="search.coupon_type"
                :items="meta.type_list"
                item-text="text"
                item-value="value"
                outlined
                single-line
                dense
                hide-details
              ></v-select>
            </v-col>
            <v-col cols="1" class="pl-4"> Status </v-col>
            <v-col cols="3">
              <v-select
                v-model="search.coupon_status"
                :items="meta.status_list"
                label="Select"
                item-text="text"
                item-value="value"
                outlined
                single-line
                dense
                hide-details
              ></v-select>
            </v-col>
          </v-row>
        </v-form> </v-card-text
      ><v-divider></v-divider>
      <v-card-text>
        <v-row align="center" class="mt-2 justify-space-between" no-gutters>
          <div>{{ this.pageData.totalItem }} Results</div>
          <v-btn dark @click="goToCreate()">+ Create Coupon</v-btn>
        </v-row>
      </v-card-text>
      <v-card-text>
        <TableCoupon
          :headers="headers"
          :items="items"
          :page="pageData.page"
          :totalPage="pageData.totalPage"
          :limitPage="pageData.limitPage"
          @goToEdit="goToEdit"
          @pageChange="handlePageChange"
          @changeStatus="changeStatus"
          @update="handleUpdate"
        />
      </v-card-text>
    </v-card>
    <SnackbarTimeout
      v-model="snackbar"
      :color="snackbar_color"
      :text="snackbar_text"
    />
  </v-container>
</template>

<script>
import input from "~/components/input";
import table from "~/components/table";
import ConfigTable from "~/configs/table";
import LoadingVue from "~/components/Loading.vue";
import select from "~/components/selectbox";
import ConfigCoupon from "~/configs/coupon";
import snackbar from "~/components/snackbar/";

const { InputDatePeriod } = input;
const { Type, Status } = ConfigCoupon;
const { SelectInput } = select;
const { TableCoupon } = table;
const { Coupon } = ConfigTable;
const { SnackbarTimeout } = snackbar;

const defaultPagination = {
  page: 1,
  totalPage: 1,
  limitPage: 20,
  totalItem: 0,
};

const defaultSearch = {
  period: { start_date: "", end_date: "" },
  coupon_type: "",
  coupon_status: "",
  search_fields: ["COUPON_NAME_TH", "COUPON_NAME_EN"],
  search_string: "",
};

export default {
  components: {
    TableCoupon,
    LoadingVue,
    SelectInput,
    InputDatePeriod,
    SnackbarTimeout,
  },
  name: "Coupon",
  data() {
    return {
      dropdownSelected: [
        { label: "Coupon Name", value: ["COUPON_NAME_TH", "COUPON_NAME_EN"] },
        { label: "Coupon ID", value: ["COUPON_ID"] },
      ],
      headers: Coupon,
      items: [],
      loading: false,
      pageData: { ...defaultPagination },
      search: { ...defaultSearch },
      meta: {
        type_list: Type,
        status_list: Status,
      },
      //snack bar
      snackbar: false,
      snackbar_text: "",
      snackbar_color: "",
    };
  },
  methods: {
    goToEdit(val) {
      this.$router.push(`/coupon/edit/${val.COUPON_ID}`);
    },
    goToCreate() {
      this.$router.push("/coupon/create");
    },
    async handleMeta() {},
    async handleLoad(page = 1) {
      try {
        this.loading = true;
        let search = {
          page,
          period: this.search.period,
          coupon_type: this.search.coupon_type,
          coupon_status: this.search.coupon_status,
          search_fields: this.search.search_fields
            ? this.search.search_fields
            : [],
          search_string: this.search.search_string,
        };
        let res = await this.$axios.post("/coupon/search_coupon", search);
        //set data for pagination
        this.pageData.page = page;
        this.pageData.totalPage = res.data.data.total_page;
        this.pageData.limitPage = res.data.data.limit_page;
        this.pageData.totalItem = res.data.data.total_item;
        //set data for table
        this.items = res.data.data.items || [];
      } catch (error) {
        if (error) {
          this.pageData = { ...defaultPagination };
          this.items = [];
        }
      } finally {
        this.loading = false;
      }
    },
    async initial() {
      this.handleMeta();
      this.handleLoad();
    },
    async changeStatus(item) {
      try {
        await this.$axios.patch("/coupon/change_status", {
          coupon_id: item.COUPON_ID,
          coupon_status:
            item.COUPON_STATUS === "Published" ? "Published" : "Unpublished",
        });
        await this.handleLoad();
      } catch (error) {
        console.error("error change_status coupon", error);
      }
    },
    async handleUpdate(data) {
      try {
        const dataSave = {
          ...data,
        };
        const res = await this.$axios.post(`/coupon/update`, dataSave);
        if (res.data.status) {
          this.snackbar = true;
          this.snackbar_color = `success`;
          this.snackbar_text = `อัปเดตสำเร็จ`;
        } else {
          this.snackbar = true;
          this.snackbar_color = `error`;
          this.snackbar_text = `${res.data.message}`;
        }
      } catch (error) {
        this.snackbar = true;
        this.snackbar_color = `error`;
        this.snackbar_text = `เกิดข้อผิดพลาด ${error}`;
      }
    },
    handlePageChange(value) {
      this.handleLoad(value);
    },
    handleResetSearch() {
      this.search = { ...defaultSearch };
    },
    handleClickSearch() {
      this.handleLoad();
    },
  },
  mounted() {
    this.initial(); //initial data
  },
};
</script>
