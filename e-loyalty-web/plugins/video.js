import Vue from 'vue'
import VueVideoPlayer from 'vue-video-player'

// require videojs style
import 'video.js/dist/video-js.css'
// import 'vue-video-player/src/custom-theme.css'

Vue.component('vue-video-player', VueVideoPlayer, /* {
  options: global default options,
  events: global videojs events
} */)