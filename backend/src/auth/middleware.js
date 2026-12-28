import { pool } from '../db/pool.js';
import { hashToken } from './crypto.js';
export const cookieName = 'onboarding_session';
export function readToken(req) {
  const part = (req.headers.cookie || '').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='));
  const token = part?.slice(cookieName.length+1);
  return /^[a-f0-9]{64}$/.test(token || '') ? token : null;
}
export async function requireAuth(req,res,next) {
  const token = readToken(req);
  if (!token) return res.status(401).json({message:'Необходимо войти в систему'});
  const {rows} = await pool.query(`SELECT u.id, u.role, e.id AS employee_id, e.name, e.email, e.position
      FROM sessions s JOIN users u ON u.id=s.user_id JOIN employees e ON e.id=u.employee_id
      WHERE s.token_hash=$1 AND s.expires_at>now()`, [hashToken(token)]);
  if (!rows.length) return res.status(401).json({message:'Сессия истекла. Войдите снова.'});
  req.user = rows[0]; next();
}
export const allowRoles = (...roles) => (req,res,next) => roles.includes(req.user.role) ? next() : res.status(403).json({message:'Недостаточно прав'});
export const cookieOptions = { httpOnly:true, sameSite:'strict', path:'/', secure:process.env.NODE_ENV==='production' && process.env.HTTPS==='true' };

