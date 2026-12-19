import { createRemoteJWKSet, jwtVerify } from 'jose';
import { User } from '../modules/user/user.model.js';

let jwks;
const getJwks = () => (jwks ||= createRemoteJWKSet(new URL(process.env.AUTH_JWKS_URL)));

// Token na thakle ba vul hole 401
export async function verifyToken(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).send({ message: 'Unauthorized: token missing' });

  try {
    const { payload } = await jwtVerify(token, getJwks());
    req.user = { email: payload.email };
    next();
  } catch (err) {
    return res.status(401).send({ message: 'Unauthorized: invalid token' });
  }
}

// Role mile na gele 403. Email shobsomoy token theke, body/url theke na
const checkRole = (role) => async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.user.email }).lean();
    if (!user || user.role !== role) return res.status(403).send({ message: 'Forbidden' });
    req.dbUser = user;
    next();
  } catch (err) {
    next(err);
  }
};

export const verifyUser = checkRole('user');
export const verifyOperator = checkRole('operator');
export const verifyAdmin = checkRole('admin');

// verifyOperator er pore, batch create/update e lagbe
export function requireVerified(req, res, next) {
  if (!req.dbUser?.isVerified) return res.status(403).send({ message: 'Your account is not verified yet' });
  next();
}