export const state = () => ({
    storyTypes: ""
})

export const mutations = {
    SET_STORY_TYPES(state, storyTypes) {
        state.storyTypes = storyTypes;
    }
}

export const actions = {
    stateStoryTypes({ commit }) {
        commit('SET_STORY_TYPES', commit)
    }
}

export const getters = {
    getStoryTypes: (state) => state.storyTypes
}