export function authorizeRoles(...roles) {
  const allowedRoles = new Set(roles.map((role) => String(role).trim().toLowerCase()));
  return (req, res, next) => {
    const userRole = typeof req.user?.role === 'string' ? req.user.role.trim().toLowerCase() : '';
    if (!allowedRoles.has(userRole)) {
      return res.status(403).json({ message: 'You do not have permission to perform this action' });
    }
    return next();
  };
}
