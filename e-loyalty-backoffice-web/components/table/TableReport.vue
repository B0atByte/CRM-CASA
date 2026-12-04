<template>
  <div>
    <v-data-table
      :headers="headers"
      :items="items"
      :items-per-page="limitPage"
      hide-default-footer
      class="elevation-1"
    >
      <template v-slot:item.id_no="{ item }">
        <span>
          {{
            item.ID_TYPE === "idcard"
              ? hiddenString(item.ID_CARD)
              : hiddenString(item.PASSPORT_NO)
          }}
        </span>
      </template>

      <template v-slot:item.MOBILE_NO="{ item }">
        <span>
          {{ hiddenString(item.MOBILE_NO) }}
        </span>
      </template>

      <template v-slot:item.EMAIL="{ item }">
        <span>
          {{ hiddenEmail(item.EMAIL) }}
        </span>
      </template>
      <template v-slot:item.customer="{ item }">
        <v-row>
          <v-col>
            <div>{{ item.FIRST_NAME }} {{ item.LAST_NAME }}</div>
          </v-col>
        </v-row>
      </template>
      <template v-slot:item.CREATE_DATE="{ item }">
        <v-row>
          <v-col>
            <div>
              {{
                item.CREATE_DATE
                  ? $helpers.formatBuddhistDate(item.CREATE_DATE)
                  : ""
              }}
            </div>
          </v-col>
        </v-row>
      </template>

      <template v-slot:item.PRIVILEGE="{ item }">
        <div class="d-flex justify-center">
          <v-img
            v-if="item.PRIVILEGE"
            max-height="30"
            max-width="30"
            :src="require('@/assets/icons/pass.png')"
          />
          <v-img
            v-else
            max-height="30"
            max-width="30"
            :src="require('@/assets/icons/failed.png')"
          />
        </div>
      </template>
      <template v-slot:item.LAST_LOGIN="{ item }">
        {{
          item.LAST_LOGIN ? $helpers.formatBuddhistDate(item.LAST_LOGIN) : "-"
        }}
      </template>
    </v-data-table>
    <v-row no-gutters>
      <v-col cols="12">
        <div class="mt-2 w-full float-end">
          <v-pagination
            class="custom-pagination"
            v-model="currentPage"
            :length="totalPage"
            :total-visible="7"
          />
        </div>
      </v-col>
    </v-row>
  </div>
</template>

<script>
export default {
  name: "TableReport",
  props: {
    headers: {
      type: Array,
      required: true,
    },
    items: {
      type: Array,
      required: true,
    },
    page: {
      type: Number,
    },
    totalPage: {
      type: Number,
    },
    limitPage: {
      type: Number,
    },
  },
  data() {
    return {};
  },
  methods: {
    hiddenString(str, showLenght) {
      let _showLenght = showLenght || 4;
      // Check if string length is more than 4
      if (str.length > _showLenght) {
        // Replace all but the last 4 characters with 'x'
        return "x".repeat(str.length - _showLenght) + str.slice(-_showLenght);
      }
      // If string length is 4 or less, return the string as is
      return str;
    },
    hiddenEmail(email, showLenght) {
      if (email && email.includes("@")) {
        const [localPart, domain] = email.split("@");
        let _showLenght = showLenght || 3;
        // Check if localPart has more than 3 characters
        if (localPart.length > _showLenght) {
          // Show first 3 characters, hide the rest with 'x'
          return (
            localPart.slice(0, _showLenght) +
            "x".repeat(localPart.length - _showLenght) +
            "@" +
            domain
          );
        }
      }
      // If localPart has 3 or fewer characters, return as is
      return email;
    },
  },
  computed: {
    currentPage: {
      get() {
        return this.page;
      },
      set(newValue) {
        // Optionally, you can emit an event to notify the parent
        this.$emit("page-change", newValue);
      },
    },
  },
};
</script>
