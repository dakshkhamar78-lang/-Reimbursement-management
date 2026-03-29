const jwt = require('jsonwebtoken');

const signToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      companyId: user.companyId,
      role: user.role,
      email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

module.exports = { signToken };

