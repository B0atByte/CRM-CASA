export default [
  {
    text: "Dashboard",
    icon: "icon_dashboard.svg",
    items: [
      {
        text: "Customer Dashboard",
        href: "/dashboard/customer",
        auth: ["SUPER ADMIN", "APPLICATION ADMIN", "USER"],
      },
      {
        text: "Redemption Dashboard",
        href: "/dashboard/redemption",
        auth: ["SUPER ADMIN", "APPLICATION ADMIN", "USER"],
      },
    ],
    auth: ["SUPER ADMIN", "APPLICATION ADMIN", "USER"],
  },
  {
    text: "Customer Information",
    href: "/customer",
    icon: "icon_customer.svg",
    auth: ["SUPER ADMIN", "APPLICATION ADMIN"],
  },
  {
    text: "Coupon Management",
    href: "/coupon",
    icon: "icon_coupon.svg",
    auth: ["SUPER ADMIN", "APPLICATION ADMIN"],
  },
  {
    text: "Banner Management",
    href: "/banner",
    icon: "icon_banner.svg",
    auth: ["SUPER ADMIN", "APPLICATION ADMIN"],
  },
  {
    text: "User Management",
    href: "/user",
    icon: "icon_user.svg",
    auth: ["SUPER ADMIN", "APPLICATION ADMIN"],
  },
  {
    text: "Report",
    icon: "icon_report.svg",
    items: [
      {
        text: "Customer Report",
        href: "/report/customer",
        auth: ["SUPER ADMIN", "APPLICATION ADMIN", "USER"],
      },
      {
        text: "Redemption Report",
        href: "/report/redemption",
        auth: ["SUPER ADMIN", "APPLICATION ADMIN", "USER"],
      },
    ],
    auth: ["SUPER ADMIN", "APPLICATION ADMIN", "USER"],
  },
  {
    text: "CASA Story",
    icon: "icon_casa.svg",
    items: [
      {
        text: "Blog",
        href: "/casa/blog",
        auth: ["SUPER ADMIN", "APPLICATION ADMIN"],
      },
    ],
    auth: ["SUPER ADMIN", "APPLICATION ADMIN"],
  },
  {
    text: "Card Management",
    href: "/card",
    icon: "icon_card.svg",
    auth: ["SUPER ADMIN", "APPLICATION ADMIN"],
  }
];
