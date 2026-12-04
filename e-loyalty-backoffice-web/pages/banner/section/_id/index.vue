<template>
  <v-container grid-list-xs>
    <LoadingVue :visible="loading" />
    <v-card outlined>
      <v-card-text class="text--primary">
        <v-form @submit.prevent="handleSearch">
          <v-row align="center" no-gutters>
            <v-col cols="1"> Created date </v-col>
            <v-col cols="4">
              <InputDatePeriod
                v-model="search.create_period"
                :showTime="false"
              />
            </v-col>
            <v-col cols="3" offset="4">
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
            <v-col cols="1"> Type </v-col>
            <v-col cols="4">
              <v-select
                :items="actionSelection"
                v-model="search.banner_action"
                label="Type"
                item-text="text"
                item-value="value"
                single-line
                outlined
                dense
                hide-details
                required
              ></v-select>
            </v-col>
            <v-spacer></v-spacer>
          </v-row>
        </v-form>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-text>
        <v-row cols="12" align="center" class="mt-2" no-gutters>
          <v-col> {{ this.pageData.totalItem }} Results </v-col>
          <v-col class="text-right">
            <v-btn dark @click="gotoCreate()">+ Create banner</v-btn>
          </v-col>
        </v-row>
      </v-card-text>

      <v-card-text>
        <TableBanner
          :headers="headers"
          :items="items"
          :page="pageData.page"
          :totalPage="pageData.totalPage"
          :limitPage="pageData.limitPage"
          @page-change="handlePageChange"
          @onClickView="onClickView"
          @change_status="change_status"
        />
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import input from "~/components/input";
import table from "~/components/table/";
import ConfigTable from "~/configs/table";
import LoadingVue from "~/components/Loading.vue";
import ConfigBanner from "~/configs/banner";

const { Banner } = ConfigTable;
const { TableBanner } = table;
const { InputDatePeriod } = input;
const { Type } = ConfigBanner;

const defaultPagination = {
  page: 1,
  totalPage: 1,
  limitPage: 20,
  totalItem: 0,
};

const defaultSearch = {
  create_period: { start_date: "", end_date: "" },
  banner_action: "",
};

export default {
  components: {
    TableBanner,
    LoadingVue,
    InputDatePeriod,
  },
  name: "ViewDetailBanner",
  data() {
    return {
      headers: Banner,
      loading: false,
      actionSelection: Type,
      items: [],
      pageData: { ...defaultPagination },
      search: { ...defaultSearch },
    };
  },
  methods: {
    onClickView(id) {
      this.$router.push(
        `/banner/section/${this.$route.params.id}/edit/${id.BANNER_ID}`
      );
    },
    gotoCreate() {
      this.$router.push(`/banner/section/${this.$route.params.id}/create`);
    },
    async change_status(item) {
      this.loading = true;
      try {
        await this.$axios.patch("/banner/change_status", {
          banner_id: item.BANNER_ID,
          banner_status:
            item.STATUS === "Published" ? "Published" : "Unpublished",
        });
        await this.handleLoad();
      } catch (error) {
        console.error("banner change_status", error);
      } finally {
        this.loading = false;
      }
    },
    handleSearch() {
      this.handleLoad()
    },
    handlePageChange(value) {
      this.handleLoad(value)
    },
    async handleLoad(page = 1) {
      try {
        this.loading = true;
        let search = {
          page,
          section_id: this.$route.params.id,
          ...this.search,
        };
        let res = await this.$axios.post(
          "/banner/search_section_by_id",
          search
        );
        const _data = res.data.data;
        //set data for pagination
        this.pageData.page = page;
        this.pageData.totalPage = _data.total_page;
        this.pageData.limitPage = _data.limit_page;
        this.pageData.totalItem = _data.total_item;
        //set data for table
        this.items = _data.items || [];
      } catch (error) {
        if (error) {
          this.pageData = { ...defaultPagination };
          this.items = [];
        }
      } finally {
        this.loading = false;
      }
    },
    handleResetSearch() {
      this.search = { ...defaultSearch };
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
