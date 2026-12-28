import { pool } from '../db/pool.js';
const base = `SELECT e.id,e.name,e.email,e.position,e.department_id,e.hired_on::text AS hired_on,d.name AS department,u.role,
  COALESCE((SELECT round(100.0*count(*) FILTER(WHERE t.completed)/NULLIF(count(*),0))::int FROM onboarding_plans p JOIN tasks t ON t.plan_id=p.id WHERE p.employee_id=e.id),0) AS progress
  FROM employees e JOIN departments d ON d.id=e.department_id LEFT JOIN users u ON u.employee_id=e.id`;
export async function listEmployees(user) {
  const filtered = user.role==='mentor';
  const {rows}=await pool.query(base+(filtered?' WHERE e.id IN (SELECT employee_id FROM onboarding_plans WHERE mentor_id=$1)':'')+' ORDER BY e.name',filtered?[user.employee_id]:[]);
  return rows;
}
export async function listDepartments(){return (await pool.query('SELECT id,name FROM departments ORDER BY name')).rows;}
export async function saveEmployee(data,id) {
 const args=[data.name,data.email,data.position,data.department_id,data.hired_on];
 const sql=id?'UPDATE employees SET name=$1,email=$2,position=$3,department_id=$4,hired_on=$5 WHERE id=$6 RETURNING id':'INSERT INTO employees(name,email,position,department_id,hired_on) VALUES($1,$2,$3,$4,$5) RETURNING id';
 return (await pool.query(sql,id?[...args,id]:args)).rows[0];
}

