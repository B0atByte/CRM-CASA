export const state = () => ({
  user: null,
  token: null,
  role: null,
  items: [{ id: 1, value: "" }],
});

export const mutations = {
  SET_AUTH(state, { token, role }) {
    state.token = token;
    state.role = role;
    if (process.client) {
      localStorage.setItem('role', role); // เก็บค่า role ใน localStorage
    }
  },
  SET_ROLE_FROM_STORAGE(state, role) {
    state.role = role;
  },
  SET_USER(state, user) {
    state.user = user;
  },
  SET_ROLE(state, role) {
    state.role = role;
  },
  SET_TOKEN(state, token) {
    state.token = token;
  },
  SET_ITEMS(state, items) {
    state.items = items;
  },
  UPDATE_ITEM(state, { id, value }) {
    const item = state.items.find((item) => item.id === id);
    if (item) {
      item.value = value;
    }
  },
  ADD_ITEM(state, item) {
    item.id = state.items.length + 1;
    state.items.push(item);
  },
  LOGOUT(state) {
    state.token = null;
    state.role = null;
    state.user = null;
    if (process.client) {
      localStorage.removeItem('role'); // ลบค่า role จาก localStorage
    }
  }
};

export const actions = {
  nuxtClientInit({ commit }) {
    if (process.client) {
      const role = localStorage.getItem('role');
      if (role) {
        commit('SET_ROLE_FROM_STORAGE', role);
      }
    }
  },
  async loginTest({ commit }, { email }) {
    if (email === 'admin') {
      console.log("state admin");
      commit('SET_AUTH', { token: 'exampleToken', role: 'admin' });
    } else if (email === 'superAdmin') {
      console.log("state superAdmin");
      commit('SET_AUTH', { token: 'exampleToken', role: 'superAdmin' });
    } else {
      throw new Error('Invalid credentials');
    }
  },

  async login({ commit, dispatch }, access_token) {
    console.log("actions login");
    this.$axios.setToken(access_token, "Bearer");
    console.log("actions login");
    try {
      const result = await this.$axios.$get('/admin/profile')
      console.log("result --->", result);
      commit("SET_USER", result.data);
    } catch (error) {
      console.log(error);
      dispatch("logout");
    }
  },
  logout({ commit }) {
    console.log('logout');
    this.$axios.setToken(false);
    sessionStorage.removeItem("access_token");
    this.$router.push("/");
    commit("SET_USER", null);
  },
  saveItem({ commit }, item) {
    commit("UPDATE_ITEM", item);
  },
  addItem({ commit }, item) {
    commit("ADD_ITEM", item);
  },
};

export const getters = {
  role: (state) => state.role,
};
