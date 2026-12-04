export default ({ store }) => {
    if (process.client) {
      const role = localStorage.getItem('role');
      if (role) {
        store.commit('SET_ROLE_FROM_STORAGE', role);
      }
    }
  };
  