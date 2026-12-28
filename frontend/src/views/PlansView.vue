<script setup>
import {computed,onMounted,ref} from 'vue';
import {CheckCircle2,Circle,CalendarDays,UserRound,ClipboardList} from 'lucide-vue-next';
import {auth} from '../services/auth.js';
import {api} from '../services/api.js';
import {date,progress} from '../services/format.js';
import ProgressBar from '../components/ProgressBar.vue';
import StatusMessage from '../components/StatusMessage.vue';
const plans=ref([]),loading=ref(true),error=ref(''),actionError=ref(''),pending=ref(null),selected=ref(null);
const employee=computed(()=>auth.user.role==='employee');
const active=computed(()=>plans.value.find(p=>p.id===selected.value));
onMounted(async()=>{try{plans.value=await api('/plans');selected.value=plans.value[0]?.id;}catch(e){error.value=e.message;}finally{loading.value=false;}});
async function toggle(t){pending.value=t.id;actionError.value='';try{const saved=await api('/plans/tasks/'+t.id,{method:'PATCH',body:{completed:!t.completed}});t.completed=saved.completed;}catch(e){actionError.value=e.message;}finally{pending.value=null;}}
</script>
<template>
 <div class="page-heading"><div><div class="eyebrow">ИНДИВИДУАЛЬНАЯ АДАПТАЦИЯ</div><h1>{{employee?'Мой план адаптации':'Планы адаптации'}}</h1><p>{{employee?'Ваши задачи и этапы знакомства с организацией.':'Наблюдайте за выполнением индивидуальных планов.'}}</p></div></div>
 <StatusMessage :loading="loading" :error="error"/>
 <template v-if="!error&&!loading"><div v-if="!active" class="panel empty large"><ClipboardList :size="30"/> Нет доступных планов адаптации</div><template v-else>
 <div v-if="!employee" class="plan-select"><label>Выберите сотрудника<select v-model="selected"><option v-for="p in plans" :key="p.id" :value="p.id">{{p.employee_name}} — {{p.title}}</option></select></label></div>
 <section class="panel plan-summary"><div><span class="tag green-tag">Активный план</span><h2>{{active.title}}</h2><div class="metadata"><span><UserRound :size="17"/> Наставник: {{active.mentor_name||'Не назначен'}}</span><span><CalendarDays :size="17"/> Начало: {{date(active.starts_on)}}</span></div></div><div class="plan-progress"><span>Выполнено <strong>{{progress(active)}}%</strong></span><ProgressBar :value="progress(active)"/><small>{{active.tasks.filter(t=>t.completed).length}} из {{active.tasks.length}} задач</small></div></section>
 <div v-if="actionError" class="notice error">{{actionError}}</div>
 <section class="panel section-panel tasks-panel"><div class="section-title"><h2>Контрольный список</h2><span class="tag">{{active.tasks.length}} задач</span></div><p v-if="!employee" class="muted">Статусы меняет сотрудник в своём личном кабинете.</p><div v-for="t in active.tasks" :key="t.id" class="task-row" :class="{completed:t.completed}"><button v-if="employee" class="task-toggle" :class="{checked:t.completed}" :disabled="pending!==null" :aria-label="(t.completed?'Отменить выполнение: ':'Выполнить: ')+t.title" :aria-pressed="t.completed" @click="toggle(t)"><component :is="t.completed?CheckCircle2:Circle" :size="25"/></button><div v-else class="task-toggle" :class="{checked:t.completed}"><component :is="t.completed?CheckCircle2:Circle" :size="25"/></div><div class="task-copy"><strong>{{t.title}}</strong><small>{{t.description}}</small></div><div class="task-due"><CalendarDays :size="16"/> {{date(t.due_on)}}</div><span class="tag" :class="t.completed?'green-tag':'orange-tag'">{{t.completed?'Выполнено':'Ожидает'}}</span></div></section>
 </template></template>
</template>
