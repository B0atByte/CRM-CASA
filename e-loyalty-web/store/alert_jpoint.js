export const namespaced = true

export const state = () => ({
  show_success_dialog: false,
  show_error_dialog: false,
  message: ''
});

export const mutations = {
  SET_SHOW_SUCCESS_DIALOG(state, payload) {
    console.log('mutations SET_SHOW_SUCCESS_DIALOG', true);
    state.show_success_dialog = true
  },
  SET_CLOSE_SUCCESS_DIALOG(state) {
    console.log('mutations SET_CLOSE_SUCCESS_DIALOG');
    state.show_success_dialog = false
  },
  SET_SHOW_ERROR_DIALOG(state, payload) {
    console.log('mutations SET_SHOW_ERROR_DIALOG', true);
    state.show_error_dialog = true
  },
  SET_CLOSE_ERROR_DIALOG(state) {
    console.log('mutations SET_CLOSE_ERROR_DIALOG');
    state.show_error_dialog = false
  }
};

export const actions = {
  set_show_success_dialog_jpoint({ commit }, payload) {
    commit("SET_SHOW_SUCCESS_DIALOG");
  },
  set_close_success_dialog_jpoint({ commit }, payload) {
    commit("SET_CLOSE_SUCCESS_DIALOG");
  },
  set_show_error_dialog_jpoint({ commit }, payload) {
    commit("SET_SHOW_ERROR_DIALOG");
  },
  set_close_error_dialog_jpoint({ commit }, payload) {
    commit("SET_CLOSE_ERROR_DIALOG");
  },
};

