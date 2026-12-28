import { Router } from 'express';
import { allowRoles } from '../auth/middleware.js';
import { listEmployees,listDepartments } from '../repositories/employees.js';
import { upsertEmployee } from '../services/employees.js';
const router=Router();
router.get('/',allowRoles('admin','mentor'),async(req,res)=>res.json(await listEmployees(req.user)));
router.get('/departments',allowRoles('admin'),async(req,res)=>res.json(await listDepartments()));
router.post('/',allowRoles('admin'),async(req,res)=>{
 const result=await upsertEmployee(req.body); res.status(result.status).json(result.item||{message:result.message});
});
router.patch('/:id',allowRoles('admin'),async(req,res)=>{
 const id=Number(req.params.id); if(!Number.isSafeInteger(id)||id<1) return res.status(400).json({message:'Некорректный ID'});
 const result=await upsertEmployee(req.body,id); res.status(result.status).json(result.item||{message:result.message});
});
export default router;
