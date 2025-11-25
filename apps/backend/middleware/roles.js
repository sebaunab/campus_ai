// middleware/roles.js
export const authorize = (...roles) => {
  return (req, res, next) => {
    // req.user lo setea el middleware protect
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: "No tienes permisos para esta acción" });
    }
    next();
  };
};
