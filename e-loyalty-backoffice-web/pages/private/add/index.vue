<template>
  <v-container grid-list-xs>
    <v-card outlined>
      <v-card-text>
        <v-row>
          <v-col>
            <div class="text--primary font-weight-bold">
              Template form for import data
            </div>
            <div>นำเข้าไฟล์ของคุณ</div>
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-btn outlined>Download</v-btn>
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <div class="text--primary"><span class="red--text">*</span> Import Image</div>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="6">
            <v-card class="file-upload-card" outlined @click="triggerFileInput">
              <v-card-text class="d-flex flex-column align-center">
                <v-icon size="50" class="mb-4">mdi-folder-upload-outline</v-icon>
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
            <p>Max image: 1, Max file size: 10MB</p>
          </v-col>
        </v-row>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn outlined> Cancel </v-btn>
        <v-btn dark @click="dialogimage = true"> Create </v-btn>
      </v-card-actions>
    </v-card>

    <DialogUploadImage v-model="dialogimage"/>
  </v-container>
</template>

<script>
import Dialog from "~/components/dialog";
const { DialogUploadImage } = Dialog;
export default {
  components: {
    DialogUploadImage,
  },
  data() {
    return {
      dialogimage: false,
      file: null,
      fileName: null,
    };
  },
  methods: {
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    handleFileUpload(event) {
      this.file = event.target.files[0];
      this.fileName = this.file.name;
    },
    popup(data) {

      console.log(data);
      this.fileName = data;

      this.uploadfile = true;
    },
  },
};
</script>

<style>
.file-upload-card {
  height: 200px;
  width: 300px;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 8px;
}

.file-upload-card .v-icon {
  color: #757575;
}
</style>
