export const initial = name => (name||'').trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase();
export const date = value => value ? new Date(String(value).slice(0,10)+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'}) : '—';
export const progress = plan => plan?.tasks?.length ? Math.round(plan.tasks.filter(t=>t.completed).length / plan.tasks.length * 100) : 0;

