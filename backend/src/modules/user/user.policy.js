export const userPolicy = {
  canManageUsers: (user) => {
    return user.role === "admin";
  },
  canToggleStatus: (user) => {
    return user.role === "admin";
  },
};
