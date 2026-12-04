export default function ({ $axios, $cookies, redirect }) {

  $axios.onRequest(config => {
    const token = $cookies.get('token');
    if (token) {
      config.headers.common['Authorization'] = `Bearer ${token}`;
    }
  });

  $axios.onError(async error => {
    const code = parseInt(error.response && error.response.status);
    if (code === 401) {
      $cookies.remove('token');
      // redirect('/login');
    }
    return Promise.reject(error);
  });
}
