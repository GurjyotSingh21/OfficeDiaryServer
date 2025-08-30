import { createUser } from '../services/user.service.js';

export const adminCreateUser = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can create users' });
    }

    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Missing fields' });
    }
    const VALID_ROLES = ['admin', 'hr', 'product manager', 'team leader', 'developer', 'ui-ux'];

if (!VALID_ROLES.includes(role)) {
  return res.status(400).json({ message: 'Invalid role value' });
}

    const user = await createUser(name, email, password, role);
    res.status(201).json({ message: 'User created', user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
