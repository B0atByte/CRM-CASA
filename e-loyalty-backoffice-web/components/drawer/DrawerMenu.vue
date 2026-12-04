<template>
  <div>
    <v-navigation-drawer v-model="isDrawer" app temporary right width="600px">
      <v-list-item>
        <v-list-item-content>
          <v-list-item-title>Create user</v-list-item-title>
        </v-list-item-content>
      </v-list-item>
      <v-divider></v-divider>

      <v-list-item two-line>
        <v-list-item-content>
          <v-list-item-title><span class="red--text">*</span> First name</v-list-item-title>
          <v-list-item-title>
            <InputText v-model="firstName"/>
          </v-list-item-title>
        </v-list-item-content>
      </v-list-item>

      <v-list-item three-line>
        <v-list-item-content>
          <v-list-item-title><span class="red--text">*</span> Last name</v-list-item-title>
          <v-list-item-title>
            <InputText v-model="lastName"/>
          </v-list-item-title>
        </v-list-item-content>
      </v-list-item>
      <v-list-item>
        <v-list-item-content>
          <v-list-item-title><span class="red--text">*</span> Email</v-list-item-title>
          <v-list-item-title>
            <InputText v-model="email"/>
          </v-list-item-title>
        </v-list-item-content>
      </v-list-item>

      <v-list-item>
        <v-list-item-content>
          <v-list-item-title><span class="red--text">*</span> Phone number</v-list-item-title>
          <v-list-item-title>
            <InputText v-model="phoneNumber"/>
          </v-list-item-title>
        </v-list-item-content>
      </v-list-item>

      <v-list-item>
        <v-list-item-content>
          <v-list-item-title><span class="red--text">*</span> Role</v-list-item-title>
          <v-list-item-title>
          <SelectInput v-model="selection" :items="role"/>
          </v-list-item-title>
        </v-list-item-content>
      </v-list-item>

      <v-list-item>
        <v-col>
          <v-list-item-title>Active</v-list-item-title>
          <v-switch color="green" inset></v-switch>
        </v-col>
      </v-list-item>
      <v-divider></v-divider>
      <v-list-item>
        <v-spacer></v-spacer>
        <v-btn outlined @click="closeDialog">Cancel</v-btn>
        <v-btn dark @click="openDialog">Create</v-btn>
      </v-list-item>
    </v-navigation-drawer>
  </div>
</template>

<script>
import input from "~/components/input/";
import selectbox from "~/components/selectbox/";
const { InputText } = input;
const { SelectInput } = selectbox;
export default {
  components: {
    InputText,
    SelectInput,
  },
  name: "DrawerMenu",
  props: {
    role: {
      type: Array,
      required: true,
    },
    value: {
      type: Boolean,
      default: false,
    },
    role: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      selection: "",
      dialog: false,
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      
    };
  },
  computed: {
    isDrawer: {
      get() {
        return this.value;
      },
      set(value) {
        this.$emit("input", value);
      },
    },
  },
  methods: {
    closeDialog() {
      this.dialog = false;
      this.$emit("input", false);
    },
    openDialog() { 
      this.$emit('create',);
    },
  },
};
</script>
