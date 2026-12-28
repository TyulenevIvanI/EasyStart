import { Router } from 'express';
import { pool } from '../db/pool.js';
import { verifyPassword, newToken, hashToken } from '../auth/crypto.js';
import { cookieName, cookieOptions, readToken, requireAuth } from '../auth/middleware.js';
const router = Router();
router.post('/login', async (req,res) => {
  const { email, password } = req.body || {};
  if(typeof email!=='string' || typeof password!=='string' || email.length>254 || password.length>256) return res.status(400).json({message:'Укажите email и пароль'});
  const {rows} = await pool.query('SELECT u.id,u.role,u.password_hash,e.name,e.email,e.position,e.id AS employee_id FROM users u JOIN employees e ON e.id=u.employee_id WHERE lower(e.email)=$1',[email.trim().toLowerCase()]);
  const user = rows[0];
  if(!user || !verifyPassword(password,user.password_hash)) return res.status(401).json({message:'Неверный email или пароль'});
  const token = newToken();
  await pool.query("DELETE FROM sessions WHERE expires_at<=now()");
  await pool.query("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '8 hours')",[hashToken(token),user.id]);
  res.cookie(cookieName,token,{...cookieOptions,maxAge:8*60*60*1000});
  const {password_hash,...safe}=user; res.json(safe);
});
router.get('/me',requireAuth,(req,res)=>res.json(req.user));
router.post('/logout',async(req,res)=>{
  const token=readToken(req);
  if(token) await pool.query('DELETE FROM sessions WHERE token_hash=$1',[hashToken(token)]);
  res.clearCookie(cookieName,cookieOptions).status(204).end();
});
export default router;
