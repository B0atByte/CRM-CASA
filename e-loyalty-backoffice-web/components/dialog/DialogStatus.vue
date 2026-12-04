<template>
  <v-dialog
    v-model="dialogStatus"
    scrollable
    :overlay="false"
    max-width="500px"
    transition="dialog-transition"
  >
    <v-card>
      <v-card-title primary-title>
      {{ title }}
      </v-card-title>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn text @click="dialogStatus">Cancel</v-btn>
        <v-btn dark @click="save">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "DialogStatus",
  props: {
    title: {
      type: String,
      default: "Create Card",
    },
    value: {
        type: Boolean,
        default: false,
      },
  },
  data() {
    return {
      
    };
  },
  computed: {
    dialogStatus: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit("input", val);
      },
    },
  },
  methods: {
    closeDialog() {
      this.$emit("input", false);
    },
    save() {
      this.$emit("save");
      this.closeDialog();
    },
  },
};
</script>
