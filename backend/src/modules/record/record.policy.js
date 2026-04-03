export const recordPolicy = {
  canCreate: (user) => user.role === "admin",

  canView: (user) => ["admin", "analyst", "viewer"].includes(user.role),

  canUpdate: (user, resource) => {
    if (!resource) return false;
    return user.role === "admin";
  },

  canDelete: (user, resource) => {
    if (!resource) return false;
    return user.role === "admin";
  },

  canViewAnalytics: (user) => ["admin", "analyst"].includes(user.role),
};
