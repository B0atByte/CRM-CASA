<template>
  <v-container grid-list-xs>
    <LoadingVue :visible="loading" />
    <v-card outlined>
      <v-card-text>
        <TableSection
          :headers="headers"
          :items="items"
          @gotoSection="gotoSection"
        />
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import Table from "~/components/table/";
import ConfigTable from "~/configs/table";
import LoadingVue from "~/components/Loading.vue";

const { TableSection } = Table;
const { Section } = ConfigTable;

export default {
  components: {
    TableSection,
    ConfigTable,
    LoadingVue,
  },
  name: "Banner",
  data() {
    return {
      headers: Section,
      items: [],
      loading: false,
    };
  },
  methods: {
    gotoSection(val) {
      this.$router.push(`/banner/section/${val.SECTION_ID}`);
    },
    async initial() {
      this.loading = true;
      try {
        let res = await this.$axios.get("/section/get_section_banners");
        if (res && res.status) {
          this.items = res.data.data;
        }
      } catch (err) {
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
  },
  mounted() {
    this.initial();
  },
};
</script>
