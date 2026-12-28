<script setup>
import { computed,onMounted,ref } from 'vue';
import { Users,ClipboardCheck,Clock,CheckCircle2,ArrowUpRight,CalendarDays,BookOpen,ArrowRight } from 'lucide-vue-next';
import {auth,roleNames} from '../services/auth.js';
import {api} from '../services/api.js';
import {progress,date} from '../services/format.js';
import ProgressBar from '../components/ProgressBar.vue';
import StatusMessage from '../components/StatusMessage.vue';
const plans=ref([]),employees=ref([]),error=ref(''),loading=ref(true);
const isEmployee=computed(()=>auth.user.role==='employee');
const allTasks=computed(()=>plans.value.flatMap(p=>p.tasks));
const total=computed(()=>allTasks.value.length);
const done=computed(()=>allTasks.value.filter(t=>t.completed).length);
const percent=computed(()=>total.value?Math.round(done.value/total.value*100):0);
const firstName=computed(()=>auth.user.name.split(' ')[0]);
const upcoming=computed(()=>allTasks.value.filter(t=>!t.completed).sort((a,b)=>a.due_on.localeCompare(b.due_on)).slice(0,4));
const stats=computed(()=>[
 {label:isEmployee.value?'Всего задач':'Сотрудники в реестре',value:isEmployee.value?total.value:employees.value.length,icon:isEmployee.value?ClipboardCheck:Users,tone:'green'},
 {label:'Выполнено задач',value:done.value,icon:CheckCircle2,tone:'blue'},
 {label:'Осталось задач',value:total.value-done.value,icon:Clock,tone:'orange'},
 {label:'Прогресс адаптации',value:percent.value+'%',icon:ClipboardCheck,tone:'purple'}
]);
onMounted(async()=>{try{const results=await Promise.all([api('/plans'),isEmployee.value?Promise.resolve([]):api('/employees')]);plans.value=results[0];employees.value=results[1];}catch(e){error.value=e.message;}finally{loading.value=false;}});
</script>
<template>
 <div class="page-heading"><div><div class="eyebrow">АДАПТАЦИЯ СОТРУДНИКОВ</div><h1>Здравствуйте, {{firstName}}!</h1><p>Ваше рабочее пространство для комфортной адаптации.</p></div><div class="date-label"><CalendarDays :size="17"/> {{new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})}}</div></div>
 <StatusMessage :error="error" :loading="loading"/>
 <template v-if="!loading&&!error">
  <section class="welcome-banner"><div><span class="banner-tag">ВАШ ПУТЬ К УСПЕХУ</span><h2>{{isEmployee?'Осваивайтесь шаг за шагом.':'Адаптация под контролем.'}}</h2><p>{{isEmployee?'Выполняйте задачи своего плана, чтобы уверенно начать работу.':'Следите за прогрессом участников и помогайте новичкам освоиться.'}}</p><RouterLink class="banner-button" to="/plans">Открыть планы <ArrowUpRight :size="17"/></RouterLink></div><div class="banner-graphic" aria-hidden="true"><div class="orbit o1"></div><div class="orbit o2"></div><div class="orbit o3"></div><div class="graphic-card"><ClipboardCheck :size="34"/><span></span><span></span><span></span></div><div class="graphic-check"><CheckCircle2 :size="25"/></div></div></section>
  <div class="stat-grid"><div v-for="s in stats" :key="s.label" class="panel stat"><div class="stat-icon" :class="s.tone"><component :is="s.icon" :size="22"/></div><span>{{s.label}}</span><strong>{{s.value}}</strong></div></div>
  <div class="dashboard-grid"><section class="panel section-panel"><div class="section-title"><h2>Прогресс адаптации</h2><RouterLink to="/plans">Все планы <ArrowRight :size="16"/></RouterLink></div><div v-if="!plans.length" class="empty">Нет назначенных планов.</div><div v-for="p in plans" :key="p.id" class="plan-row"><div><strong>{{isEmployee?p.title:p.employee_name}}</strong><small>{{p.tasks.filter(t=>t.completed).length}} из {{p.tasks.length}} задач выполнено</small></div><b>{{progress(p)}}%</b><ProgressBar :value="progress(p)"/></div></section>
  <section class="panel section-panel"><div class="section-title"><h2>Ближайшие задачи</h2><RouterLink to="/plans">Все задачи <ArrowRight :size="16"/></RouterLink></div><div v-if="!upcoming.length" class="empty">Нет невыполненных задач.</div><div v-for="t in upcoming" :key="t.id" class="upcoming-row"><div class="task-icon"><Clock :size="19"/></div><div><strong>{{t.title}}</strong><small>До {{date(t.due_on)}}</small></div></div></section></div>
  <section class="panel quick-panel"><div class="stat-icon green"><BookOpen :size="22"/></div><div><h3>База знаний</h3><p>Демонстрационные материалы для знакомства с компанией.</p></div><RouterLink class="secondary" to="/learning">Перейти <ArrowRight :size="17"/></RouterLink></section>
 </template>
</template>
