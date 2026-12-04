<template>
  <v-container grid-list-xs>
    <v-card outlined>
      <v-card-text>
        <div>Announcement period</div>
        <v-row cols="12" no-gutters>
          <v-col cols="4">
            <v-radio-group v-model="radioList" :mandatory="false" dense>
              <v-radio label="No period (Publish instantly)" value="radio-1"> </v-radio>
              <v-radio label="Only start date" value="radio-2"> </v-radio>
              <div class="ml-8">
                <v-text-field
                  label="Date"
                  :disabled="radioList !== 'radio-2'"
                  single-line
                  outlined
                  dense
                  hide-details
                  required
                ></v-text-field>
              </div>
              <v-radio label="Period" value="radio-3"> </v-radio>
              <v-row>
                <v-col>
                  <div class="ml-8">
                    <v-text-field
                      label="Start"
                      :disabled="radioList !== 'radio-3'"
                      single-line
                      outlined
                      dense
                      hide-details
                      required
                    ></v-text-field>
                  </div>
                </v-col>
                <v-col>
                  <div class="ml-8">
                    <v-text-field
                      label="Start"
                      :disabled="radioList !== 'radio-3'"
                      single-line
                      outlined
                      dense
                      hide-details
                      required
                    ></v-text-field>
                  </div>
                </v-col>
              </v-row>
            </v-radio-group>
          </v-col>
        </v-row>
        <v-row no-gutters>
          <v-col cols="4">
            <div>Title(TH)</div>
            <v-text-field single-line outlined dense hide-details required></v-text-field>
          </v-col>
          <v-col cols="4" class="ml-4">
            <div>Title(EN)</div>
            <v-text-field single-line outlined dense hide-details required></v-text-field>
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <div class="text--primary">Import file</div>
            <v-card class="add-agenda-box" outlined @click="triggerFileUpload">
              <div class="justify-center align-center">
                <v-icon class="mb-2">mdi-plus</v-icon>
                <span>Import file</span>
              </div>
            </v-card>
            <input
              type="file"
              ref="fileInput"
              @change="handleFileUpload"
              style="display: none"
            />
          </v-col>
        </v-row>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn outlined> Preview </v-btn>
        <v-btn outlined> Cancel </v-btn>
        <v-btn dark @click="popup"> Create </v-btn>
      </v-card-actions>
    </v-card>

    <v-dialog v-model="dialog" width="500">
      <v-card class="pa-5">
        <div>Create Announcement?</div>
        <div class="mt-5 text-right">
          <v-btn color="" outlined @click="dialog = false">Cancel</v-btn>
          <v-btn color="" dark @click="goToBackPage()">Create</v-btn>
        </div>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
export default {
  name: "CreateAnnouncement",
  data() {
    return {
      radioList: null,
      dialog: false,
    };
  },
  methods: {
    popup() {
      this.dialog = true;
    },
    triggerFileUpload() {
      this.$refs.fileInput.click();
    },
    handleFileUpload(event) {
      const file = event.target.files[0];
      if (file) {
        if (file.size > 5 * 1024 * 1024) {
          // 5 MB in bytes
          console.log("File size exceeds 5 MB. Please select a smaller file.");
          // You can use sweetalert2 or Vuetify's snackbar to alert the user
          this.$nextTick(() => {
            this.$refs.fileInput.value = null; // Reset the file input
          });
        } else {
          console.log("File selected:", file.name);
          this.fileName = file.name;
          // Add code to upload the file to the server here
        }
      }
    },
    goToCreateAnnouncement() {
      this.$router.push("/announcement/careate/announcement");
    },
    goToBackPage() {
      this.$router.go(-1);
    }
  },
};
</script>

<style>
.radio-size {
  transform: scale(0.8); /* ลดขนาด radio button */
}
.add-agenda-box {
  height: 200px; /* ปรับขนาดความสูงตามที่ต้องการ */
  width: 60%; /* ปรับขนาดความกว้างตามที่ต้องการ */
  border: 2px dashed #ccc; /* เส้นขีดรอบกล่อง */
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
}
.add-agenda-box .v-icon {
  font-size: 24px;
  color: #6c757d; /* สีไอคอน */
}
.add-agenda-box span {
  color: #6c757d; /* สีข้อความ */
}
.d-none {
  display: none;
}
.v-expansion-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 200px;
  padding: 0 16px;
}
</style>
