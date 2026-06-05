const adminPanelAuth = (req, res, next) => {
  if (req.session && req.session.admin) {
    return next();
  }
  return res.redirect("/admin-panel/login");
};

module.exports = adminPanelAuth;
