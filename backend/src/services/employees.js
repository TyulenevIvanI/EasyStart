import { saveEmployee } from '../repositories/employees.js';
export function validateEmployee(body) {
  const d=body || {};
  const name=typeof d.name==='string'?d.name.trim():'';
  const email=typeof d.email==='string'?d.email.trim().toLowerCase():'';
  const position=typeof d.position==='string'?d.position.trim():'';
  const department_id=Number(d.department_id), hired_on=d.hired_on;
  const validDate=typeof hired_on==='string' && /^\d{4}-\d{2}-\d{2}$/.test(hired_on) && !Number.isNaN(Date.parse(hired_on)) && new Date(hired_on).toISOString().slice(0,10)===hired_on;
  if(!name || name.length>150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254 || !position || position.length>150 || !Number.isInteger(department_id) || department_id<1 || !validDate) return null;
  return {name,email,position,department_id,hired_on};
}
export async function upsertEmployee(body,id) {
 const data=validateEmployee(body);
 if(!data) return {status:400,message:'Проверьте имя, email, должность, отдел и дату'};
 try {
  const item=await saveEmployee(data,id);
  return item?{status:id?200:201,item}:{status:404,message:'Сотрудник не найден'};
 } catch(e) {
  if(e.code==='23505') return {status:409,message:'Email уже используется'};
  if(e.code==='23503') return {status:400,message:'Такой отдел не существует'};
  throw e;
 }
}
