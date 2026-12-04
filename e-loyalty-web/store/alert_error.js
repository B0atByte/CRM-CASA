export const state = () => ({
  show_dialog_error: false,
  message: ''
});

export const mutations = {
  SET_SHOW_DIALOG(state) {
    console.log('Dialog Error mutations SET_SHOW_DIALOG', !state.show_dialog_error);
    state.show_dialog_error = true
  },
  SET_CLOSE_DIALOG(state) {
    console.log('Dialog Error mutations SET_CLOSE_DIALOG');
    state.show_dialog_error = false
  }
};

export const actions = {
  set_show_dialog({ commit }, payload) {
    commit("SET_SHOW_DIALOG");
  },
  set_close_dialog({ commit }, payload) {
    commit("SET_CLOSE_DIALOG");
  },
};

