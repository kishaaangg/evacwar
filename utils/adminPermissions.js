/**
 * Admin vs Super Admin permission helper.
 * Monette Bisenio (monettes@gmail.com / user id 2) is the sole Super Admin with delete privileges.
 * Secondary/newly added admins have the standard `Admin` role (alerts & monitoring only, no deletes).
 */
function isSuperAdminUser(userOrRow) {
  if (!userOrRow || typeof userOrRow !== 'object') return false;
  const role = String(userOrRow.role || 'admin').toLowerCase().trim();
  if (role !== 'admin') return false;

  if (userOrRow.isSuperAdmin === true || userOrRow.is_super_admin === true) {
    return true;
  }

  const email = String(userOrRow.email || '').toLowerCase().trim();
  if (email === 'monettes@gmail.com') return true;

  const uid = Number(userOrRow.id || userOrRow.user_id || userOrRow.userId || 0);
  if (uid === 2) return true;

  const fullName = String(
    userOrRow.name ||
    userOrRow.full_name ||
    `${userOrRow.first_name || userOrRow.firstName || ''} ${userOrRow.last_name || userOrRow.lastName || ''}`
  ).toLowerCase().trim();

  if (fullName.includes('monette') && fullName.includes('bisenio')) {
    return true;
  }

  return false;
}

function requireSuperAdmin(req, res, next) {
  const user = (res && res.locals && res.locals.user) ? res.locals.user : (req && req.session ? req.session.userProfile?.user : null);
  if (isSuperAdminUser(user)) {
    return next();
  }

  const msg = 'Access denied. Only Super Admin (Monette Bisenio) can delete records.';
  const isJson = Boolean(
    req.xhr ||
    (req.headers.accept && req.headers.accept.includes('application/json')) ||
    (req.headers['content-type'] && req.headers['content-type'].includes('application/json')) ||
    (req.originalUrl && req.originalUrl.startsWith('/api/'))
  );
  if (isJson) {
    return res.status(403).json({ success: false, message: msg, error: msg });
  }
  const ref = (req.get('referer') || '/admin').split('?')[0];
  return res.redirect(ref + '?error=' + encodeURIComponent(msg));
}

module.exports = {
  isSuperAdminUser,
  requireSuperAdmin
};
