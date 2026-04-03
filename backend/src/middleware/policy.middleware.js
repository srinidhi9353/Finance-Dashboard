import { ApiError } from "../utils/ApiError.js";

/**
 * Higher-order middleware to enforce RBAC based on dynamic policies.
 * @param {Function} policyFunc - Function that takes (user, resource, req) and returns boolean | Promise<boolean>.
 * @param {Function} getResource - Optional function to fetch the resource being accessed.
 */
export const authorize = (policyFunc, getResource = null) => {
  return async (req, res, next) => {
    try {
      let resource = null;
      if (getResource) {
        resource = await getResource(req);
        const idParam = req.params?.recordId || req.params?.userId;
        if (idParam && resource == null) {
          throw new ApiError(404, "Resource not found");
        }
      }

      const isAuthorized = await policyFunc(req.user, resource, req);

      if (!isAuthorized) {
        throw new ApiError(403, "You do not have permission to perform this action");
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
