import { Router } from 'express';
import { pool } from '../db/pool.js';
import { allowRoles } from '../auth/middleware.js';
const router=Router();
router.get('/',async(req,res)=>{
 const {role,employee_id}=req.user;
 const condition=role==='employee'?'WHERE p.employee_id=$1':role==='mentor'?'WHERE p.mentor_id=$1':'';
 const {rows}=await pool.query(`SELECT p.id,p.employee_id,p.mentor_id,p.title,p.starts_on::text AS starts_on,e.name AS employee_name,m.name AS mentor_name,
   COALESCE(json_agg(json_build_object('id',t.id,'title',t.title,'description',t.description,'due_on',t.due_on,'completed',t.completed) ORDER BY t.id) FILTER(WHERE t.id IS NOT NULL),'[]') AS tasks
   FROM onboarding_plans p JOIN employees e ON e.id=p.employee_id LEFT JOIN employees m ON m.id=p.mentor_id LEFT JOIN tasks t ON t.plan_id=p.id
   ${condition} GROUP BY p.id,e.name,m.name ORDER BY p.id`,condition?[employee_id]:[]);
 res.json(rows);
});
router.patch('/tasks/:id',allowRoles('employee'),async(req,res)=>{
 const id=Number(req.params.id), completed=req.body?.completed;
 if(!Number.isSafeInteger(id)||id<1||typeof completed!=='boolean') return res.status(400).json({message:'Некорректные данные'});
 const {rows}=await pool.query('UPDATE tasks t SET completed=$1 FROM onboarding_plans p WHERE t.plan_id=p.id AND t.id=$2 AND p.employee_id=$3 RETURNING t.id,t.completed',[completed,id,req.user.employee_id]);
 if(!rows.length) return res.status(404).json({message:'Задача не найдена или недоступна'});
 res.json(rows[0]);
});
export default router;
