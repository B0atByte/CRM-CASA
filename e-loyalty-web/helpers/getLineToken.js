// Helper function สำหรับดึง LINE token
export function getLineToken() {
  // ลองจาก LIFF ก่อน (แหล่งที่เชื่อถือได้ที่สุด)
  if (this.$liff && this.$liff.isLoggedIn()) {
    const token = this.$liff.getIDToken();
    if (token) {
      // อัปเดต store และ localStorage ให้ตรงกัน
      this.$store.commit('user/SET_LINE_TOKEN', token);
      if (process.browser) {
        localStorage.setItem('line_token', token);
      }
      return token;
    }
  }
  
  // ลองจาก localStorage (backup)
  if (process.browser) {
    const token = localStorage.getItem('line_token');
    if (token) {
      // อัปเดต store ให้ตรงกัน
      this.$store.commit('user/SET_LINE_TOKEN', token);
      return token;
    }
  }
  
  // ลองจาก Vuex store (backup)
  const token = (this.$store && this.$store.state && this.$store.state.user) ? this.$store.state.user.line_token : null;
  if (token) {
    return token;
  }
  
  return null;
}
