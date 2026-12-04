<template>
  <v-container grid-list-xs>
    <LoadingVue :visible="loading" />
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
            <v-col cols="1" class="pl-4"> Status </v-col>
            <v-col cols="3">
              <v-select
                :items="selectionStatus"
                v-model="search.card_status"
                label="Select"
                item-text="label"
                item-value="value"
                outlined
                single-line
                dense
                hide-details
              ></v-select>
            </v-col>
            <v-spacer></v-spacer>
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
        </v-form>
      </v-card-text>
      <v-divider />
      <v-card-text>
        <v-row align="center" class="mt-2" no-gutters>
          <v-col> {{ this.pageData.totalItem }} Results </v-col>
          <v-spacer></v-spacer>
          <v-col class="text-right">
            <v-btn dark @click="gotoCreate()">+ Create Card</v-btn>
          </v-col>
        </v-row>
      </v-card-text>

      <v-card-text>
        <TableCard
          :headers="headers"
          :items="items"
          :page="pageData.page"
          :totalPage="pageData.totalPage"
          :limitPage="pageData.limitPage"
          @page-change="handlePageChange"
          @edit="gotoEdit"
          @change_status="change_status"
          @delete="delete_card"
        />
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import table from "~/components/table";
import ConfigTable from "~/configs/table";
import LoadingVue from "~/components/Loading.vue";

const { Card } = ConfigTable;
const { TableCard } = table;

const defaultSearch = {
  card_status: null,
  search_fields: ["CARD_NAME_TH", "CARD_NAME_EN"],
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
    TableCard,
    LoadingVue,
  },
  name: "CardManagement",
  data() {
    return {
      loading: false,
      headers: Card,
      items: [],
      selectionSearch: [
        { label: "Card Name", value: ["CARD_NAME_TH", "CARD_NAME_EN"] },
      ],
      selectionStatus: [
        { label: "Active", value: true },
        { label: "Inactive", value: false },
      ],
      search: { ...defaultSearch },
      pageData: { ...defaultPagination },
    };
  },
  methods: {
    gotoCreate() {
      this.$router.push("/card/create");
    },
    gotoEdit(item) {
      this.$router.push(`/card/edit/${item.CARD_ID}`);
    },
    async handleLoad(page = 1) {
      this.loading = true;
      try {
        let search = {
          page,
          ...this.search,
        };
        let res = await this.$axios.post("/card/search_card", search);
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
    async change_status(item) {
      try {
        await this.$axios.post("/card/update", {
          card_id: item.CARD_ID,
          card_status: item.CARD_STATUS,
        });
        await this.handleLoad();
      } catch (error) {
        console.error("card change_status", error);
      }
    },
    async delete_card(item) {
      const r = await this.$swal.fire({
        icon: "warning",
        title: "ลบการ์ดนี้?",
        html: `"${item.CARD_NAME_TH}"<br>สมาชิกในบัตร ${item.TOTAL || 0} รายการจะถูกลบด้วย<br><b>ลบแล้วกู้คืนไม่ได้</b>`,
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#2f7d57",
        confirmButtonText: "ลบ",
        cancelButtonText: "ยกเลิก",
      });
      if (!r.isConfirmed) return;
      try {
        await this.$axios.delete(`/card/delete/${item.CARD_ID}`);
        await this.handleLoad(this.pageData.page);
      } catch (error) {
        console.error("card delete", error);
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
