<template>
  <v-container grid-list-xs>
    <v-card outlined>
      <v-card-text class="pa-5 text--primary">
        <v-row class="pa-2 text-right" no-gutters>
          <v-col>
            <v-btn outlined>Cancel</v-btn>
            <v-btn dark @click="dialog = true">Create</v-btn>
          </v-col>
        </v-row>
        <v-divider></v-divider>
        <v-row cols="12" no-gutters>
          <v-col cols="4">
            <div>* Banner Period</div>
            <v-radio-group>
              <v-radio label="label" value="value"></v-radio>
              <v-radio label="label" value="value"></v-radio>
              <div class="ml-7">
                <v-text-field
                  label="label"
                  single-line
                  outlined
                  dense
                  hide-details
                ></v-text-field>
              </div>
              <v-radio label="label" value="value"></v-radio>
              <div class="ml-7">
                <v-text-field
                  label="label"
                  single-line
                  outlined
                  dense
                  hide-details
                ></v-text-field>
              </div>
            </v-radio-group>
          </v-col>
        </v-row>
        <v-row cols="12" no-gutters>
          <v-col cols="4">
            <div>Title (TH)</div>
            <div>
              <v-text-field
                label="label"
                single-line
                outlined
                dense
                hide-details
              ></v-text-field>
            </div>
          </v-col>
          <v-col cols="4">
            <div>Title (EN)</div>
            <div>
              <v-text-field
                label="label"
                single-line
                outlined
                dense
                hide-details
              ></v-text-field>
            </div>
          </v-col>
        </v-row>
        <v-row cols="12" class="py-4" no-gutters>
          <v-col cols="6">
            <div>* Banner Image</div>
            <div>
              <v-card
                class="file-upload-card"
                outlined
                @click="triggerFileInput"
              >
                <v-card-text class="d-flex flex-column align-center">
                  <v-icon size="50" class="mb-4"
                    >mdi-folder-upload-outline</v-icon
                  >
                  <div class="text-center">
                    <p>Click or drag file to this area to upload</p>
                  </div>
                </v-card-text>
                <input
                  type="file"
                  ref="fileInput"
                  @change="handleFileUpload"
                  style="display: none"
                />
              </v-card>
              <p>Max image: 1, Max file size: 2MB, Resolution: 1372x1030 px</p>

              <div>
                <v-card v-if="file" class="uploaded-file-card">
                  <v-card-text class="d-flex align-center">
                    <v-img
                      v-if="imageUrl"
                      :src="imageUrl"
                      max-height="100"
                      accept="image/*"
                      max-width="100"
                    ></v-img>
                    <!-- <v-icon>mdi-attachment</v-icon> -->
                    <!-- <v-btn text @click="downloadFile">{{ file.name }}</v-btn> -->
                    <!-- <v-spacer></v-spacer>
                    <v-btn icon @click="removeFile">
                      <v-icon>mdi-delete</v-icon>
                    </v-btn> -->
                  </v-card-text>
                </v-card>
              </div>
            </div>
          </v-col>
        </v-row>
        <v-row cols="12" no-gutters>
          <v-col cols="4">
            <div>* Action</div>
            <v-select
              :items="itemSelection"
              v-model="selection"
              label="Select"
              single-line
              @input="selectionOption()"
              outlined
              dense
              hide-details
            ></v-select>
          </v-col>
        </v-row>
        <v-row
          v-if="selection === 'Open web view'"
          cols="12"
          class="py-4"
          no-gutters
        >
          <v-col cols="4">
            <v-row class="justify-lg-space-between" no-gutters>
              <div>* Url</div>
              <a href="#">open link</a>
            </v-row>

            <div>
              <v-text-field
                label="label"
                single-line
                outlined
                dense
                hide-details
              ></v-text-field>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-dialog v-model="dialog" max-width="500">
      <v-card>
        <v-card-title>Create Banner?</v-card-title>
        <v-card-actions>
          <v-spacer></v-spacer>
          <div class="text-right">
            <v-btn outlined @click="dialog = false">Cancel</v-btn>
            <v-btn dark @click="gotoCreate">Create</v-btn>
          </div>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
export default {
  name: "CreateBanner",
  data() {
    return {
      file: null,
      selection: null,
      itemSelection: ["Open web view","Open in app view", "No Active"],
      dialog: false,
      imageUrl: null,
    };
  },
  methods: {
    selectionOption() {
      console.log(this.selection);
    },
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    handleFileUpload(event) {
      this.file = event.target.files[0]; // เลือกไฟล์แรกที่อัพโหลด
      if (this.file) {
        this.imageUrl = URL.createObjectURL(this.file); // สร้าง URL สำหรับแสดงรูปภาพ
      } else {
        this.imageUrl = null; // ถ้าไม่มีไฟล์, ล้างค่า imageUrl
      }
    },
    removeFile() {
      this.file = null;
      //   this.$refs.fileInput.value = ""; // รีเซ็ต input file
    },
    downloadFile() {
      // ฟังก์ชันสำหรับดาวน์โหลดไฟล์ที่อัปโหลด (จำลอง)
      alert("Downloading " + this.file.name);
    },
    gotoCreate() {
      this.$router.go(-1);
    },
  },
};
</script>

<style>
.file-upload-card {
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 8px;
}

.file-upload-card .v-icon {
  color: #757575;
}

.uploaded-file-card {
  border-radius: 8px;
  padding: 8px;
}

.uploaded-file-card .v-icon {
  margin-right: 8px;
}

.uploaded-file-card .v-btn {
  text-transform: none;
}
</style>
