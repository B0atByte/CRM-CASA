<template>
  <div>
    <v-card class="file-upload" outlined @click="triggerFileInput">
      <v-card-text class="d-flex flex-column align-center">
        <div v-if="videoUrl" class="video-container">
          <video :src="videoUrl" controls width="300" height="200" />
        </div>
        <div v-else class="text-center">
          <p>Upload Video</p>
        </div>
      </v-card-text>

      <input
        type="file"
        ref="fileInput"
        @change="handleFileUpload"
        accept="video/*"
        style="display: none"
      />
    </v-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      videoUrl: null,
      fileName: null,
    };
  },
  methods: {
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    handleFileUpload(event) {
      const file = event.target.files[0];
      if (file) {
        this.videoFile = file; // Store the uploaded file
        this.videoUrl = URL.createObjectURL(file); // Generate URL for the uploaded video
        this.$emit('uploaded', this.videoFile); // Emit the file to parent component
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.file-upload {
  height: 200px;
  width: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 8px;
}

.video-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>
