export const state = () => ({
  show_dialog: false,
  message: ''
});

export const mutations = {
  SET_SHOW_DIALOG(state, payload) {
    console.log('mutations SET_SHOW_DIALOG', !state.show_dialog);
    state.show_dialog = true
    state.message = payload.message
  },
  SET_CLOSE_DIALOG(state) {
    console.log('mutations SET_CLOSE_DIALOG');
    state.show_dialog = false
    state.message = ''
  }
};

export const actions = {
  set_show_dialog({ commit }, payload) {
    console.log('payload ',payload);
    console.log('set_show_dialog');
    commit("SET_SHOW_DIALOG", payload);
  },
  set_close_dialog({ commit }, payload) {
    commit("SET_CLOSE_DIALOG");
  },
};

