// SweetAlert2 feedback for every action, wired once via the axios interceptor.
// Success on a mutating call -> top-right toast; any error -> popup.
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

const ACCENT = "#2f7d57";

function lang() {
  try { return localStorage.getItem("ui-lang") || "th"; } catch (e) { return "th"; }
}
const T = {
  success: { th: "สำเร็จ", en: "Success" },
  error: { th: "เกิดข้อผิดพลาด", en: "Something went wrong" },
  ok: { th: "ตกลง", en: "OK" },
};
function t(k) { return T[k][lang()] || T[k].th; }

// urls that represent an action (mutation), not a data load
const ACTION = /(create|update|delete|redeem|upload|accept|add_|import|promotion|reset|register|connect)/i;
// reads that happen to be POST (search/report/dashboard) -> never toast
const READ = /(search|report|dashboard|login|get_|list|category|section|profile)/i;

const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2000,
  timerProgressBar: true,
  iconColor: ACCENT,
});

export default function ({ $axios }, inject) {
  inject("swal", Swal);

  $axios.onResponse((res) => {
    try {
      const cfg = res.config || {};
      const method = (cfg.method || "get").toLowerCase();
      const url = cfg.url || "";
      const isMutation = ["post", "put", "delete", "patch"].includes(method);
      if (!isMutation) return res;
      if (READ.test(url) || !ACTION.test(url)) return res;
      const body = res.data || {};
      if (body.status === false) {
        Swal.fire({ icon: "error", title: t("error"), text: body.message || "", confirmButtonColor: ACCENT, confirmButtonText: t("ok") });
      } else {
        Toast.fire({ icon: "success", title: body.message && body.message !== "success" ? body.message : t("success") });
      }
    } catch (e) { /* never block the response */ }
    return res;
  });

  $axios.onError((error) => {
    try {
      const status = error.response && error.response.status;
      if (status === 401) return Promise.reject(error); // handled by auth flow
      const msg = (error.response && error.response.data && error.response.data.message) || error.message || "";
      Swal.fire({ icon: "error", title: t("error"), text: msg, confirmButtonColor: ACCENT, confirmButtonText: t("ok") });
    } catch (e) {}
    return Promise.reject(error);
  });
}
