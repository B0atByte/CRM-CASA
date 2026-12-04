<template>
  <v-container grid-list-xs>
    <v-card outlined>
      <v-card-text>
        <v-row cols="12" class="pa-2" align="center" no-gutters>
          <v-col cols="1">
            <SelectInput labelName="ID Card" :items="items"/>
          </v-col>
          <v-col cols="2">
            <InputText label="ID Card" />
          </v-col>
          <v-col class="text-center" cols="2">
            <div>User Status</div>
          </v-col>
          <v-col cols="3">
            <SelectInput :items="items"/>
          </v-col>
          <v-spacer></v-spacer>
          <v-btn color="success" outlined>
          <v-icon left>mdi-magnify</v-icon>
          Search
        </v-btn>
        <v-btn class="ml-2" color="" outlined>Reset</v-btn>
        </v-row>
        
        
      </v-card-text>
      <v-card-title primary-title>
        <v-tabs v-model="selectionTabs" color="back">
          <v-tab v-for="tab in tabsItem" :key="tab.id">{{ tab.title }}</v-tab>
        </v-tabs>
      </v-card-title>

      <v-card-text>
        <v-row class="justify-space-between" no-gutters>
          <div>3 Results</div>
          <v-btn dark @click="isDrawer = !isDrawer">+ Create</v-btn>
        </v-row>
      </v-card-text>
      <v-card-text>
        <div>
          <TableUser :headers="headers" :items="items" :items.sync="items"/>
        </div>
      </v-card-text>
    </v-card>

    <DrawerMenu v-model="isDrawer" :role="role"  @create="gotoCreateUser()"/>
    <v-dialog v-model="dialog" max-width="500">
      <v-card>
        <v-card-title class="headline">Create user</v-card-title>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="" outlined @click="dialog = false"> Cancel </v-btn>
          <v-btn color="" dark @click="dialog = false"> Create </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
import table from "~/components/table/";
import Input from "~/components/input/";
import selectbox from "~/components/selectbox/";
import drawer from "~/components/drawer";
const { TableUser } = table;
const { InputText } = Input;
const { SelectInput } = selectbox;
const { DrawerMenu } = drawer;
export default {
  components: {
    TableUser,
    InputText,
    SelectInput,
  },
  name: "UserManagement",
  data() {
    return {
      role: ["System admin", "Application admin"],
      isDrawer: false,
      dialog: false,
      selectionTabs: 0,
      tabsItem: [
        { id: 1, title: "All role" },
        { id: 2, title: "System admin" },
        { id: 3, title: "Application admin" },
        { id: 4, title: "User" },
      ],
      headers: [
        { text: "First name", align: "start", value: "fname" },
        { text: "Last name", value: "lname" },
        { text: "Phone number", value: "phone" },
        { text: "Email", value: "email" },
        { text: "Role", value: "role" },
        { text: "Created date", value: "created_date" },
        { text: "Update date", value: "update_date" },
        { text: "Active", value: "btn" },
      ],
      items: [
        {
          fname: "พิมลรัตน์",
          lname: "อัคคเดชโภคิน",
          phone: "099-999-9999",
          email: "pimll@pimll.com",
          role: "System admin",
          created_date: "2021-01-01",
          update_date: "2021-01-01",
        },
        {
          fname: "พิมลรัตน์",
          lname: "อัคคเดชโภคิน",
          phone: "009-999-9999",
          email: "pimll@pimll.com",
          role: "System admin",
          created_date: "2021-01-01",
          update_date: "2021-01-01",
        },
        {
          fname: "พิมลรัตน์",
          lname: "อัคคเดชโภคิน",
          phone: "009-999-9999",
          email: "pimll@pimll.com",
          role: "Application admin",
          created_date: "2021-01-01",
          update_date: "2021-01-01",
        },
        {
          fname: "พิมลรัตน์",
          lname: "อัคคเดชโภคิน",
          phone: "009-999-9999",
          email: "pimll@pimll.com",
          role: "User",
          created_date: "2021-01-01",
          update_date: "2021-01-01",
        },
      ],
    };
  },
  methods: {
    gotoDrawer() {
      this.isDrawer = !this.isDrawer;
    },
    gotoCreateUser() {
      this.dialog = true;
    },
    selectRole() {}
  },
  watch: {
    dialog(value) {
      if (value) {
        this.isDrawer = false;
      }
    },
  },
};
</script>
