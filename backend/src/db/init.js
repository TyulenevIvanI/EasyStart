import { readFile } from 'node:fs/promises';
import { pool } from './pool.js';
import { hashPassword } from '../auth/crypto.js';
const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query(await readFile(new URL('../../../database/schema.sql', import.meta.url), 'utf8'));
  const depts = ['Кадры','Разработка','Маркетинг','Продажи'];
  for (const name of depts) await client.query('INSERT INTO departments(name) VALUES($1) ON CONFLICT DO NOTHING',[name]);
  const people = [
    ['Елена Соколова','admin@demo.local','HR-менеджер','Кадры','admin'],
    ['Алексей Волков','mentor@demo.local','Руководитель команды','Разработка','mentor'],
    ['Анна Морозова','employee@demo.local','Младший разработчик','Разработка','employee'],
    ['Дмитрий Орлов','dmitry@demo.local','Менеджер проектов','Маркетинг',null],
    ['Мария Лебедева','maria@demo.local','Специалист по продажам','Продажи',null]
  ];
  for (const [name,email,position,dept,role] of people) {
    await client.query('INSERT INTO employees(name,email,position,department_id,hired_on) SELECT $1,$2,$3,id,CURRENT_DATE-7 FROM departments WHERE name=$4 ON CONFLICT(email) DO NOTHING',[name,email,position,dept]);
    if(role) await client.query('INSERT INTO users(employee_id,password_hash,role) SELECT id,$2,$3 FROM employees WHERE email=$1 ON CONFLICT(employee_id) DO NOTHING',[email,hashPassword('Demo12345!'),role]);
  }
  const plan = await client.query("INSERT INTO onboarding_plans(employee_id,mentor_id,title,starts_on) SELECT e.id,m.id,'Первые 30 дней',CURRENT_DATE-7 FROM employees e CROSS JOIN employees m WHERE e.email='employee@demo.local' AND m.email='mentor@demo.local' ON CONFLICT(employee_id) DO NOTHING RETURNING id");
  if(plan.rowCount) {
    const tasks = [
      ['Знакомство с командой','Познакомиться с коллегами и наставником',-4,true],
      ['Оформление документов','Проверить и подписать необходимые документы',-2,true],
      ['Изучить внутренние регламенты','Ознакомиться с правилами организации',2,false],
      ['Настроить рабочее окружение','Получить доступы к рабочим инструментам',5,false],
      ['Встреча с наставником','Обсудить результаты первой недели',7,false],
      ['Итог первой недели','Заполнить небольшую анкету',8,false]
    ];
    for(const [title,desc,days,done] of tasks) await client.query('INSERT INTO tasks(plan_id,title,description,due_on,completed) VALUES($1,$2,$3,CURRENT_DATE+$4::integer,$5)',[plan.rows[0].id,title,desc,days,done]);
  }
  await client.query('COMMIT'); console.log('PostgreSQL: схема и демонстрационные данные готовы.');
} catch(e) { await client.query('ROLLBACK'); console.error(e.message); process.exitCode=1; }
finally { client.release(); await pool.end(); }
