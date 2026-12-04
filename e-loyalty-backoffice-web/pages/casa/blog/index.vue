<template>
  <v-container grid-list-xs>
    <v-card outlined>
      <v-card-text>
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

            <v-col cols="1" class="pl-4">
              <div>Period</div>
            </v-col>
            <v-col cols="3">
              <InputDatePeriod v-model="search.period" :showTime="false"/>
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
            <v-col cols="1"> Status </v-col>
            <v-col cols="3">
              <v-select
                :items="selectionStatus"
                v-model="search.status"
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
        </v-form>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-text>
        <v-row align="center" class="mt-2 justify-space-between" no-gutters>
          <div>{{ this.pageData.totalItem }} Results</div>
          <v-btn dark @click="gotoCreateStory()">
            <v-icon left>mdi-plus</v-icon>
            Create Blog
          </v-btn>
        </v-row>
      </v-card-text>
      <v-card-text>
        <TableStory
          :headers="headers"
          :items="items"
          :page="pageData.page"
          :totalPage="pageData.totalPage"
          :limitPage="pageData.limitPage"
          @edit="gotoEditStory"
          @page-change="handlePageChange"
        />
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import Table from "~/components/table/";
import ConfigTable from "~/configs/table";
import ConfigBlog from "~/configs/blog";
import selectbox from "~/components/selectbox/";
import input from "~/components/input/";
import LoadingVue from "~/components/Loading.vue";

const { TableStory } = Table;
const { SelectInput } = selectbox;
const { InputDatePeriod } = input;
const { Blog } = ConfigTable;
const { Status } = ConfigBlog;

const defaultSearch = {
  period: { start_date: "", end_date: "" },
  status: null,
  search_fields: ["BLOG_NAME_TH", "BLOG_NAME_EN"],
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
    TableStory,
    SelectInput,
    InputDatePeriod,
    LoadingVue,
  },
  name: "CasaLapinStory",
  data() {
    return {
      loading: false,
      headers: Blog,
      items: [],
      search: { ...defaultSearch },
      pageData: { ...defaultPagination },
      selectionSearch: [
        { label: "Blog Name", value: ["BLOG_NAME_TH", "BLOG_NAME_EN"] },
        { label: "Description", value: ["BLOG_DESC_TH", "BLOG_DESC_EN"] },
      ],
      selectionStatus: Status || [],
    };
  },
  methods: {
    gotoCreateStory() {
      this.$router.push({ path: "/casa/blog/create" });
    },
    gotoEditStory(val) {

      this.$router.push({
        path: `/casa/blog/edit/${val.BLOG_ID}`,
      });
    },

    async handleLoad(page = 1) {
      try {
        let search = {
          page,
          ...this.search,
        };
        let res = await this.$axios.post("/blog/search_blog", search);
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
    handlePageChange(value) {
      this.handleLoad(value)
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
  },
  mounted() {
    this.initial();
  },
};
</script>
