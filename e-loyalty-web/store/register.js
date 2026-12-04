const blank_form = {
  first_name: '',
  last_name: '',
  gender: '',
  birth_date: null,
  email: '',
  id_type: 'idcard',
  id_card: '',
  passport: '',
  phone_number: '',
  ref_code: '',
  shop_id: '',
  uuid: '',
  need_register_jpoint: false
}

export const state = () => ({
  form: { ...blank_form }
})

export const mutations = {
  SET_FORM(state, form) {
    state.form = { ...state.form, ...form }
  },
  RESET_FORM(state) {
    state.form = { ...blank_form }
  }
}

export const actions = {
  setForm({ commit }, form) {
    commit('SET_FORM', form)
  },
  resetForm({ commit }) {
    commit('RESET_FORM')
  }
}
