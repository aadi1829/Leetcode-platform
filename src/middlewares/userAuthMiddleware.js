import jwt from 'jsonwebtoken';
import {client} from '../config/redis.js';
import {User} from '../models/user.model.js';

export const userAuthMiddleware = async (req, res, next) => {
  try {
    const { token } = req.cookies;
    if (!token) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    // Check if token is revoked
    const isRevoked = await client.exists(`token:${token}`);
    if (isRevoked) {
      return res.status(401).json({ message: 'Access denied. Token has been revoked.' });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET_KEY);
    } catch (err) {
      return res.status(401).json({ message: 'Access denied. Invalid token.' });
    }

    const { _id } = payload;
    if (!_id) {
      return res.status(401).json({ message: 'Access denied. Invalid token payload.' });
    }

    const user = await User.findById(_id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    req.user = user;
    next();
  } catch (error) {
    // For production, avoid leaking error details.
    return res.status(401).json({ message: 'Access denied.' });
  }
};

