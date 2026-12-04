<template>
  <v-container grid-list-xs>
    <v-card>
      <v-card-text class="text--primary">
        <v-row>
          <v-col cols="2" class="align-self-center">
            <div>Created date</div>
          </v-col>
          <v-col cols="3">
            <v-text-field
              label="Date"
              single-line
              outlined
              dense
              hide-details
              required
            ></v-text-field>
          </v-col>
          <v-col cols="2" class="align-self-center">
            <div>Condition</div>
          </v-col>
          <v-col cols="3">
            <v-text-field
              label="Date"
              single-line
              outlined
              dense
              hide-details
              required
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="2" class="align-self-center">
            <div>Name</div>
          </v-col>
          <v-col cols="3">
            <v-text-field
              label="Date"
              single-line
              outlined
              dense
              hide-details
              required
            ></v-text-field>
          </v-col>
          <v-spacer></v-spacer>
          <v-btn class="align-self-center" color="success" outlined>Search</v-btn>
          <v-btn class="align-self-center ml-2" outlined>Reset</v-btn>
        </v-row>
        <v-row class="align-self-cente justify-space-between">
          <v-col>
            <div>3 Results</div>
          </v-col>
          <v-col class="text-right">
            <v-btn dark @click="gotoAdd()">+ Add Privilege member</v-btn>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-text>
        <TablePrivate :headers="header" :items="items" />
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import table from "~/components/table/";
const { TablePrivate } = table;
export default {
  components: {
    TablePrivate,
  },
  data() {
    return {
      header: [
        {
          text: "First name",
          value: "fname",
        },
        {
          text: "Last name",
          value: "lname",
        },
        {
          text: "Phone number",
          value: "phone",
        },
        {
          text: "ID card",
          value: "idcard",
        },
        {
          text: "Privilege Member",
          value: "privilege",
        },
        {
          text: "Action",
          value: "btn",
        },
        {
          text: "Status Ative",
          value: "status",
        },
      ],

      items: [
        {
          fname: "พิมลรัตน์",
          lname: "อัคคเดชโภคิน",
          phone: "084-333-3333",
          idcard: "3487457843865",
          privilege: "JMB,CEO",
          status: true,
        },
      ],
    };
  },
  methods: {
    gotoAdd() {
      this.$router.push("/private/add");
    },
  },
};
</script>
