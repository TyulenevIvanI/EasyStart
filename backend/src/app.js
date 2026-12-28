import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pool } from './db/pool.js';
import { requireAuth } from './auth/middleware.js';
import auth from './routes/auth.js';
import employees from './routes/employees.js';
import plans from './routes/plans.js';
const app=express();
app.disable('x-powered-by');
app.use(express.json({limit:'32kb'}));
app.get('/api/health',async(req,res)=>{await pool.query('SELECT 1');res.json({status:'ok',database:'PostgreSQL'});});
app.use('/api/auth',auth);
app.use('/api/employees',requireAuth,employees);
app.use('/api/plans',requireAuth,plans);
app.use('/api',(req,res)=>res.status(404).json({message:'API-маршрут не найден'}));
const dist=fileURLToPath(new URL('../../frontend/dist',import.meta.url));
if(existsSync(dist)){
 app.use(express.static(dist));
 app.get(/.*/, (req,res)=>res.sendFile(dist+'/index.html'));
}
app.use((err,req,res,next)=>{
 console.error(err.message);
 const status=err.status===400?400:err.status===413?413:500;
 res.status(status).json({message:status===400?'Некорректный JSON':status===413?'Слишком большой запрос':'Ошибка сервера. Проверьте подключение к PostgreSQL.'});
});
export default app;
