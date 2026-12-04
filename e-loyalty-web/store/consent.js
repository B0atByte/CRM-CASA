export const state = () => ({
  bundle_selections: {},
  consent_list: [] // สำหรับเก็บ consent ที่ดึงมาแล้ว
})

export const mutations = {
  SET_SELECTION(state, { key, status }) {
    state.bundle_selections = {
      ...state.bundle_selections,
      [key]: status
    }
  },
  CLEAR_SELECTIONS(state) {
    state.bundle_selections = {}
  },
  SET_CONSENT_LIST(state, list) {
    state.consent_list = list
  }
}

export const actions = {
  updateSelection({ commit }, payload) {
    commit('SET_SELECTION', payload)
  },
  resetSelections({ commit }) {
    commit('CLEAR_SELECTIONS')
  },
  setConsentList({ commit }, list) {
    commit('SET_CONSENT_LIST', list)
  }
}
