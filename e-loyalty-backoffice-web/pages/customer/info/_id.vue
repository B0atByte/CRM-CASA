<template>
  <v-container grid-list-xs>
    <v-card>
      <v-card-text outlined>
        <v-card-title>
          <v-row align="center" no-gutters>
            <v-col cols="1">
              <h3>Profile</h3>
            </v-col>
            <v-divider vertical></v-divider>
            <v-col
              cols="1"
              class="d-flex justify-center align-center text-center ga-2 px-2"
            >
              <div class="mr-1">
                <svg
                  :class="userLevelClass(item.PROFILE_LEVEL)"
                  width="16"
                  height="17"
                  viewBox="0 0 16 17"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <g clip-path="url(#clip0_1232_82778)">
                    <path
                      d="M15.8568 7.20504C15.8337 6.54033 15.6721 5.91015 15.4117 5.30464C15.1425 4.50562 14.7389 3.78591 14.2078 3.14245C14.1311 3.02218 14.0554 2.96641 14.022 3.16521C14.0062 3.26082 14.0191 3.36098 14.0169 3.45924C13.9765 5.45184 14.1065 7.44634 13.9467 9.43704C13.8758 9.6495 13.8079 9.86272 13.8178 10.0923C13.6742 10.1651 13.7234 10.3207 13.6771 10.4352C13.1409 11.754 12.3348 12.8391 11.1346 13.5907C10.93 13.7185 10.6832 13.7717 10.5157 13.9633C9.65008 14.2759 8.77636 14.5316 7.8424 14.5009C7.54676 14.491 7.25992 14.4174 6.96501 14.4231C6.56286 14.3146 6.1607 14.2064 5.75855 14.0979C5.63992 14.0812 5.55288 13.9963 5.45005 13.9466C4.94542 13.703 4.50691 13.3532 4.0482 13.0352C3.87999 12.8547 3.70995 12.6756 3.54468 12.4927C3.08119 11.9805 2.71025 11.405 2.43113 10.7646C1.91219 9.57362 1.82037 8.33185 2.02751 7.06087C2.1656 6.21405 2.47925 5.43553 2.96771 4.73554C3.37023 4.15809 3.8238 3.63832 4.3802 3.20619C5.26127 2.52251 6.23305 2.09683 7.33264 2.02588C8.2519 1.96631 9.16529 2.0217 10.05 2.33129C10.2351 2.39617 10.349 2.34381 10.3424 2.101C10.3303 1.65369 10.328 1.20486 10.3457 0.757551C10.3585 0.43696 10.2046 0.29848 9.92663 0.255228C9.65559 0.213115 9.38895 0.149376 9.11828 0.103469C7.47955 -0.175388 5.92455 0.119783 4.45366 0.863783C2.92363 1.63775 1.76712 2.8283 0.956935 4.38459C0.334422 5.5797 0.0218807 6.85486 0.000946595 8.19982C-0.0163148 9.29704 0.202942 10.3601 0.622358 11.372C1.1009 12.5269 1.75831 13.5524 2.70291 14.3628C3.21451 14.9053 3.81682 15.3086 4.48891 15.6049C4.50875 15.6303 4.52344 15.6679 4.54915 15.6793C5.44086 16.075 6.35021 16.3997 7.33852 16.396C7.39508 16.4578 7.46926 16.4567 7.54308 16.4578C8.24603 16.4711 8.9453 16.446 9.63135 16.2639C9.89468 16.245 10.1415 16.1634 10.392 16.0784C12.1052 15.4953 13.4586 14.4341 14.5127 12.9192C15.393 11.6535 15.8029 10.2315 15.9622 8.71808C16.0148 8.21879 16.0368 7.69826 15.8572 7.20466L15.8568 7.20504Z"
                      fill="currentColor"
                    />
                    <path
                      d="M10.8954 9.82143C10.7661 9.98457 10.6243 10.1394 10.5799 10.356C10.368 10.5529 10.1564 10.7498 9.94451 10.9467C9.83212 10.9744 9.82515 11.1429 9.69477 11.1467C9.47771 11.1755 9.30033 11.3003 9.11376 11.4028C9.11376 11.4028 9.11376 11.4028 9.11339 11.4028C8.35499 11.6638 7.59622 11.6835 6.83745 11.405C6.49406 11.2408 6.1683 11.0476 5.88293 10.7878C5.77863 10.6929 5.68351 10.5977 5.53917 10.7528C5.1888 11.1296 4.82778 11.4961 4.46676 11.8622C4.37164 11.959 4.36062 12.039 4.46235 12.1339C5.00591 12.6385 5.59904 13.055 6.31741 13.2504C6.42465 13.3574 6.55429 13.3942 6.7001 13.3813C6.79411 13.4602 6.9098 13.483 7.02292 13.5001C7.96495 13.642 8.88605 13.5847 9.78805 13.2341C10.9835 12.7693 11.8535 11.9316 12.5047 10.8158C13.0769 9.83547 13.1661 8.74963 13.1739 7.649C13.186 5.892 13.179 4.13539 13.1764 2.3784C13.1764 2.2642 13.222 2.13672 13.1221 2.03732C13.0964 1.97586 13.0626 1.92161 12.999 1.89543C12.555 1.50579 12.0761 1.17078 11.5509 0.908234C11.4844 0.805038 11.3857 0.749646 11.2806 0.810349C11.1693 0.874467 11.2207 1.00839 11.2204 1.11083C11.2171 3.68922 11.2171 6.26761 11.2163 8.846C11.0522 9.01027 11.1164 9.25119 11.0287 9.44127C10.9842 9.56837 10.9398 9.69509 10.8957 9.82219L10.8954 9.82143ZM11.5054 7.05106C11.508 7.07041 11.5116 7.08976 11.5157 7.10987C11.5197 7.12846 11.5215 7.13643 11.5281 7.13301C11.5561 7.11784 11.5256 7.14895 11.5072 7.12391C11.5054 7.09887 11.505 7.07459 11.5054 7.05144V7.05106ZM11.4995 7.10608C11.4984 7.10228 11.4977 7.09811 11.4969 7.09356C11.4977 7.09773 11.4984 7.1019 11.4995 7.10608Z"
                      fill="currentColor"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_1232_82778">
                      <rect width="16" height="17" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
              </div>

              <div :class="userLevelClass(item.PROFILE_LEVEL)">
                {{ item.PROFILE_LEVEL }}
              </div>
            </v-col>
            <v-divider vertical></v-divider>
            <v-col cols="1" class="px-2">
              <!-- <div>VIP</div> -->
            </v-col>
            <v-spacer />
            <v-col class="text-right">
              <v-btn outlined @click="handleDialogDelete"> Delete </v-btn>
            </v-col>
          </v-row>
        </v-card-title>
        <div class="px-2">
          <v-divider></v-divider>
        </div>

        <v-card-text class="text--primary">
          <h3 class="py-3">Basic information</h3>
          <v-row class="py-2" v-for="(info, i) in infos" :key="i" no-gutters>
            <v-col cols="3">
              <div>{{ info.label }}</div>
            </v-col>
            <v-col v-if="info.label === 'Name'">
              <div class="font-weight-black">
                {{ item.FIRST_NAME }} {{ item.LAST_NAME }}
              </div>
            </v-col>
            <v-col v-else>
              <div
                v-if="info.type.includes('hidden')"
                class="font-weight-black"
              >
                {{
                  item?.[info.value]
                    ? info.hidden
                      ? info.type === "hidden-email"
                        ? $helpers.hiddenEmail(item[info.value])
                        : $helpers.hiddenStartString(item[info.value])
                      : item[info.value]
                    : ""
                }}
                <v-icon
                  v-if="!!item?.[info.value]"
                  class="pl-1"
                  size="16"
                  @click="() => toggleVisibility(info)"
                  >{{ info.hidden ? "mdi-eye-off" : "mdi-eye" }}</v-icon
                >
              </div>
              <div v-else-if="info.type === 'date'" class="font-weight-black">
                {{
                  item?.[info.value]
                    ? $helpers.formatBuddhistDate(item[info.value], false)
                    : ""
                }}
              </div>
              <div
                v-else-if="info.type === 'datetime'"
                class="font-weight-black"
              >
                {{
                  item?.[info.value]
                    ? $helpers.formatBuddhistDate(item[info.value])
                    : ""
                }}
              </div>
              <div v-else class="font-weight-black">
                {{ item?.[info.value] ? item[info.value] : "" }}
              </div>
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider />
        <v-card-text>
          <TableCustomerCardItem
            :headers="headers"
            :items="item.CARD_ITEMs || []"
          />
        </v-card-text>
      </v-card-text>
    </v-card>
    <DialogDelete
      v-model="isDialogVisible"
      title="Delete Customer?"
      @confirm="handleDeleteCustomer"
    />
  </v-container>
</template>

<script>
import table from "~/components/table";
import dialog from "~/components/dialog";
import ConfigTable from "~/configs/table";

const { CustomerCardItem } = ConfigTable;
const { TableCustomerCardItem } = table;
const { DialogDelete } = dialog;

export default {
  name: "info",
  components: { TableCustomerCardItem, DialogDelete },
  data() {
    return {
      headers: CustomerCardItem,
      loading: false,
      isDialogVisible: false,
      item: {},
      infos: [
        { label: "Name", value: "Name", type: "string" },
        {
          label: "Phone number",
          value: "MOBILE_NO",
          type: "hidden-string",
          hidden: true,
        },
        { label: "Email", value: "EMAIL", type: "hidden-email", hidden: true },
        { label: "Date of birth", value: "BIRTHDATE", type: "date" },
        {
          label: "ID card number",
          value: "ID_CARD",
          type: "hidden-string",
          hidden: true,
        },
        { label: "Gender", value: "GENDER", type: "string" },
        { label: "J Point member", value: "MEMBER_ID", type: "string" },
        { label: "UUID", value: "LINE_UUID", type: "string" },
        { label: "Registered date", value: "CREATE_DATE", type: "datetime" },
      ],
    };
  },
  methods: {
    userLevelClass(status) {
      return {
        "level-gold": status === "Gold",
        "level-silver": status === "Silver",
        "level-bronze": status === "Bronze",
      };
    },
    toggleVisibility(data) {
      this.infos = this.infos.map((info) =>
        info.value === data.value ? { ...info, hidden: !data.hidden } : info
      );
    },
    handleDialogDelete() {
      this.isDialogVisible = true;
    },
    async handleDeleteCustomer() {
      try {
        this.$router.go(-1);
        // this.loading = true;
        // const res = await this.$axios.get(
        //   `/customer/detail/${this.$route.params.id}`
        // );
        // const _data = res.data.data;
        // this.item = _data;
      } catch (err) {
        console.error(err);
      } finally {
        this.isDialogVisible = false;
      }
    },
    async handleLoad(page = 1) {
      try {
        this.loading = true;
        const res = await this.$axios.get(
          `/customer/detail/${this.$route.params.id}`
        );
        const _data = res.data.data;
        this.item = _data;
      } catch (err) {
        console.error(err);
      } finally {
        this.loading = false;
      }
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
