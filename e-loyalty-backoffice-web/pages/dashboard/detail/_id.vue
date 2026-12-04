<template>
  <v-container grid-list-xs>
    <v-card outlined>
      <v-row cols="12" align="center" class="pa-2" no-gutters>
        <v-col cols="1"> Created date </v-col>
        <v-col cols="2">
          <v-text-field
            label="label"
            single-line
            outlined
            dense
            hide-details
            required
          ></v-text-field>
        </v-col>
        <v-col cols="2">
          <v-text-field
            label="label"
            single-line
            outlined
            dense
            hide-details
            required
          ></v-text-field>
        </v-col>

        <v-col cols="1"> Upload </v-col>
        <v-col cols="2">
          <v-text-field
            label="label"
            single-line
            outlined
            dense
            hide-details
            required
          ></v-text-field>
        </v-col>
        <v-col cols="2">
          <v-text-field
            label="label"
            single-line
            outlined
            dense
            hide-details
            required
          ></v-text-field>
        </v-col>
      </v-row>

      <v-row cols="12" align="center" class="pa-2" no-gutters>
        <v-col cols="1"> type </v-col>
        <v-col cols="4">
          <v-select
            label="label"
            single-line
            outlined
            dense
            hide-details
            required
          ></v-select>
        </v-col>
        <v-spacer></v-spacer>

        <v-col class="text-right">
          <v-btn color="success" outlined>
            <v-icon left>mdi-magnify</v-icon>
            Search
          </v-btn>

          <v-btn class="ml-2" outlined>Reset</v-btn>
        </v-col>
      </v-row>

      <v-row cols="12" align="center" class="pa-2" no-gutters>
        <v-col> 10 Results </v-col>
        <v-col class="text-right">
          <v-btn dark @click="gotoCreate()">+ Create banner</v-btn>
        </v-col>
      </v-row>
      <v-card-text>
        <TableDetail :headers="headers" :items="items" @onChange="onChange"/>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import table from "~/components/table/";
const { TableDetail } = table;
export default {
  components: {
    TableDetail,
  },
  name: "ViewDetailBanner",
  data() {
    return {
      headers: [
        {
          text: "Test",
          align: "start",
          value: "test",
        },
        {
          text: "No",
          value: "no",
        },
        {
          text: "Image",
          value: "image",
        },
        {
          text: "Type",
          value: "type",
        },
        {
          text: "Period",
          value: "period",
        },
        {
          text: "Status",
          align: "center", 
          value: "status",
        },
        {
          text: "Created Date",
          value: "created_date",
        },
        {
          text: "Updated Date",
          value: "updated_date",
        },
        {
          text: "Action",
          value: "btn",
        },
      ],
      items: [
        {
          no: 1,
          image: "image",
          type: "Open web view",
          period: "13-01-2022 22:00 - 13-01-2022 23:00",
          status: "Published",
          created_date: "29/09/2021 08:30:59",
          updated_date: "29/09/2021 08:30:59",
          
        }
      ],
    }
  },
  methods: {
      onChange() {
        this.$router.push({ path: "/banner/detail/edit/1" });
      },
      gotoCreate() {
          this.$router.push({ path: "/banner/detail/create" });
      }
  },
};
</script>
