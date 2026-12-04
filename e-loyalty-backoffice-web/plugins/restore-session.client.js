// Local fix (2026-11-27): rehydrate the logged-in admin from the token in
// sessionStorage on every client boot, so a hard refresh / direct URL does not
// bounce to login (middleware/admin.js only checks in-memory store.state.user).
export default async ({ store }) => {
  try {
    const token = typeof sessionStorage !== 'undefined' && sessionStorage.getItem('access_token');
    if (token && !store.state.user) {
      await store.dispatch('login', token);
    }
  } catch (e) {
    /* invalid/expired token -> stay logged out */
  }
};
