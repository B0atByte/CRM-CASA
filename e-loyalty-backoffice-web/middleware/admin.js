export default ({ store, redirect, route }) => {
  if (!store.state.user) {
    redirect('/', { url: 'dashboard/customer'})
  }
}
