// Run after db:init, with the backend running. Uses the real demo database.
import assert from 'node:assert/strict';
const base='http://127.0.0.1:3000/api';
async function req(path,{method='GET',body,cookie}={}){
 const response=await fetch(base+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined});
 return {status:response.status,data:response.status===204?null:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0]};
}
const cookies=[];
async function login(email,role){
 const r=await req('/auth/login',{method:'POST',body:{email,password:'Demo12345!'}});
 assert.equal(r.status,200);assert.equal(r.data.role,role);assert.ok(r.cookie);cookies.push(r.cookie);return r.cookie;
}
try{
 assert.equal((await req('/health')).status,200);
 assert.equal((await req('/plans')).status,401);
 assert.equal((await req('/auth/login',{method:'POST',body:{email:'employee@demo.local',password:'incorrect'}})).status,401);
 const admin=await login('admin@demo.local','admin'),mentor=await login('mentor@demo.local','mentor'),employee=await login('employee@demo.local','employee');
 assert.equal((await req('/auth/me',{cookie:employee})).data.role,'employee');
 assert.equal((await req('/employees',{cookie:employee})).status,403);
 assert.equal((await req('/employees',{method:'POST',cookie:mentor,body:{}})).status,403);
 const all=await req('/employees',{cookie:admin});assert.equal(all.status,200);assert.ok(all.data.length>=5);
 const assigned=await req('/employees',{cookie:mentor});assert.equal(assigned.status,200);assert.ok(assigned.data.some(p=>p.email==='employee@demo.local'));assert.ok(assigned.data.every(p=>p.email!=='admin@demo.local'));
 const plans=await req('/plans',{cookie:employee});assert.equal(plans.status,200);assert.equal(plans.data.length,1);
 const task=plans.data[0].tasks[0];assert.ok(task);
 assert.equal((await req('/plans/tasks/'+task.id,{method:'PATCH',cookie:mentor,body:{completed:!task.completed}})).status,403);
 assert.equal((await req('/plans/tasks/'+task.id,{method:'PATCH',cookie:employee,body:{completed:!task.completed}})).status,200);
 try{
  const fresh=await req('/plans',{cookie:employee});assert.equal(fresh.data[0].tasks.find(t=>t.id===task.id).completed,!task.completed);
 }finally{
  assert.equal((await req('/plans/tasks/'+task.id,{method:'PATCH',cookie:employee,body:{completed:task.completed}})).status,200);
 }
 await req('/auth/logout',{method:'POST',cookie:employee});
 assert.equal((await req('/auth/me',{cookie:employee})).status,401);
 console.log('OK: login, ownership, role checks, persistence, logout');
}finally{await Promise.allSettled(cookies.map(cookie=>req('/auth/logout',{method:'POST',cookie})));}

