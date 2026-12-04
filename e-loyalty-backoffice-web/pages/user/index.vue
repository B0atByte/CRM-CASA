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
              ></v-select>
            </v-col>
            <v-col cols="3">
              <v-text-field
                label="Search"
                v-model="search.search_string"
                single-line
                outlined
                dense
              ></v-text-field>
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
            <v-col cols="1"> <div>User Status</div></v-col>
            <v-col cols="4">
              <v-select
                :items="selectionStatus"
                v-model="search.is_active"
                label="Select"
                item-text="label"
                item-value="value"
                outlined
                single-line
                dense
              ></v-select>
            </v-col>
            <v-spacer></v-spacer>
          </v-row>
        </v-form>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-title primary-title>
        <v-tabs v-model="search.role" color="black">
          <v-tab v-for="tab in tabsItem" :key="tab.id">{{ tab.title }}</v-tab>
        </v-tabs>
      </v-card-title>

      <v-card-text>
        <v-row class="justify-space-between" no-gutters>
          <div>{{ this.pageData.totalItem }} Results</div>
          <v-btn dark @click="handleDrawer('create')"
            ><v-icon>mdi-plus</v-icon> Create User</v-btn
          >
        </v-row>
      </v-card-text>
      <v-card-text>
        <div>
          <TableUser
            :headers="headers"
            :items="items"
            :items.sync="items"
            :page="pageData.page"
            :totalPage="pageData.totalPage"
            :limitPage="pageData.limitPage"
            @page-change="handlePageChange"
            @goToEdit="(item) => handleDrawer('edit', item)"
          />
        </div>
      </v-card-text>
    </v-card>

    <DrawerUser
      :defaultForm="dataForm"
      v-model="showDrawer"
      @create="handleCreate"
      @update="handleUpdate"
    />

    <SnackbarTimeout
      v-model="snackbar"
      :color="snackbar_color"
      :text="snackbar_text"
    />
  </v-container>
</template>

<script>
import table from "~/components/table/";
import ConfigTable from "~/configs/table";
import LoadingVue from "~/components/Loading.vue";
import input from "~/components/input";
import drawer from "~/components/drawer";
import snackbar from "~/components/snackbar";

const { DrawerUser } = drawer;
const { User } = ConfigTable;
const { TableUser } = table;
const { InputText, InputNumber } = input;
const { SnackbarTimeout } = snackbar;

const defaultSearch = {
  is_active: null,
  search_fields: ["FIRST_NANE"],
  search_string: "",
  role: "all",
};

const defaultPagination = {
  page: 1,
  totalPage: 1,
  limitPage: 20,
  totalItem: 0,
};

const blankForm = {
  username: "",
  password: "",
  first_name: "",
  last_name: "",
  email: "",
  mobile_no: "",
  role: "",
  active: false,
};

export default {
  components: {
    DrawerUser,
    InputNumber,
    InputText,
    TableUser,
    LoadingVue,
    SnackbarTimeout,
  },
  name: "UserManagement",
  data() {
    return {
      loading: false,
      rules: {
        first_name: [(val) => !!val || "กรุณากรอกชื่อจริง"],
        last_name: [(val) => !!val || "กรุณากรอกนามสกุล"],
        email: [(val) => !!val || "กรุณากรอกอีเมล"],
        mobile_no: [(val) => !!val || "กรุณากรอกเบอร์โทรศัพท์"],
        role: [(val) => !!val || "กรุณาระบุหน้าที่"],
      },
      tabsItem: [
        { id: "all", title: "All role" },
        // { id: "USER", title: "User" },
        { id: "SYSTEM ADMIN", title: "System admin" },
        { id: "APPLICATION ADMIN", title: "Application admin" },
      ],
      headers: User,
      selectionSearch: [
        { label: "First name", value: ["FIRST_NANE"] },
        { label: "Last name", value: ["LAST_NAME"] },
        { label: "Phone number", value: ["MOBILE_NO"] },
        { label: "Email", value: ["EMAIL"] },
      ],
      selectionStatus: [
        { label: "Active", value: true },
        { label: "Inactive", value: false },
      ],
      items: [],
      search: { ...defaultSearch },
      pageData: { ...defaultPagination },
      //drawer add/edit data
      showDrawer: null,
      dataForm: this.$helpers.clone(blankForm),
      //snack bar
      snackbar: false,
      snackbar_text: "",
      snackbar_color: "",
    };
  },
  methods: {
    //drawer add/edit data
    setDataForm(data) {
      const _dataForm = {
        user_id: data.USER_ID,
        first_name: data.FIRST_NANE,
        last_name: data.LAST_NAME,
        email: data.EMAIL,
        mobile_no: data.MOBILE_NO,
        role: data.ROLE,
        active: !!data.ACTIVE,
      };
      return _dataForm;
    },
    handleDrawer(type, item) {
      if (type === "create") {
        this.dataForm = this.$helpers.clone(blankForm);
      } else if (type === "edit") {
        const _dataForm = this.setDataForm(item);
        this.dataForm = { ..._dataForm };
      }
      this.showDrawer = true;
    },
    async handleCreate(data) {
      try {
        let formData = {
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          mobile_no: data.mobile_no,
          role: data.role,
          active: !!data.active,
        };
        const res = await this.$axios.post("/admin/create", formData);

        if (res.data.status) {
          this.snackbar = true;
          this.snackbar_color = `success`;
          this.snackbar_text = `สร้างสำเร็จ`;
          this.handleLoad();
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
    async handleUpdate(data) {
      try {
        let formData = {
          user_id: data.user_id,
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          mobile_no: data.mobile_no,
          role: data.role,
          active: !!data.active,
        };
        const res = await this.$axios.post("/admin/update", formData);
        if (res.data.status) {
          this.snackbar = true;
          this.snackbar_color = `success`;
          this.snackbar_text = `อัปเดตสำเร็จ`;
          this.handleLoad();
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
    //
    async handleLoad(page = 1) {
      this.loading = true;
      try {
        let search = {
          page,
          ...this.search,
          role:
            this.search.role == 1
              ? "SYSTEM ADMIN"
              : this.search.role == 2
              ? "APPLICATION ADMIN"
              : this.search.role == 3
              ? "USER"
              : "",
        };
        let res = await this.$axios.post("/admin/search_admin", search);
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
    handlePageChange(value) {
      this.handleLoad(value);
    },
    initial() {
      this.handleLoad();
    },
  },
  watch: {
    "search.role": "handleLoad",
  },
  mounted() {
    this.initial();
  },
};
</script>
