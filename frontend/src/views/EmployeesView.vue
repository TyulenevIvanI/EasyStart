<script setup>
import { computed,onMounted,ref } from 'vue';
import { Search,Plus,Pencil,X,Users } from 'lucide-vue-next';
import { api } from '../services/api.js';
import { auth,roleNames } from '../services/auth.js';
import {initial,date} from '../services/format.js';
import ProgressBar from '../components/ProgressBar.vue';
import StatusMessage from '../components/StatusMessage.vue';
const employees=ref([]),departments=ref([]),loading=ref(true),error=ref(''),search=ref(''),department=ref(''),editing=ref(null),form=ref(null),formError=ref(''),saving=ref(false);
const admin=computed(()=>auth.user.role==='admin');
const names=computed(()=>[...new Set(employees.value.map(e=>e.department))].sort());
const filtered=computed(()=>employees.value.filter(e=>(!department.value||e.department===department.value)&&[e.name,e.email,e.position].some(v=>v.toLowerCase().includes(search.value.toLowerCase()))));
async function load(){loading.value=true;error.value='';try{[employees.value,departments.value]=await Promise.all([api('/employees'),admin.value?api('/employees/departments'):Promise.resolve([])]);}catch(e){error.value=e.message;}finally{loading.value=false;}}
function open(e=null){editing.value=e?.id||null;formError.value='';form.value=e?{name:e.name,email:e.email,position:e.position,department_id:e.department_id,hired_on:String(e.hired_on).slice(0,10)}:{name:'',email:'',position:'',department_id:departments.value[0]?.id||'',hired_on:new Date().toLocaleDateString('sv-SE')};}
function close(){if(!saving.value)form.value=null;}
async function save(){saving.value=true;formError.value='';try{await api('/employees'+(editing.value?'/'+editing.value:''),{method:editing.value?'PATCH':'POST',body:form.value});form.value=null;await load();}catch(e){formError.value=e.message;}finally{saving.value=false;}}
onMounted(load);
</script>
<template>
 <div class="page-heading"><div><div class="eyebrow">УПРАВЛЕНИЕ ПЕРСОНАЛОМ</div><h1>Сотрудники</h1><p>{{admin?'Реестр сотрудников организации и их прогресс.':'Сотрудники, закреплённые за вами.'}}</p></div><button v-if="admin" class="primary" @click="open()"><Plus :size="19"/> Добавить сотрудника</button></div>
 <StatusMessage :error="error" :loading="loading"/>
 <div v-if="!error&&!loading" class="panel directory"><div class="table-toolbar"><div class="search"><Search :size="19"/><input v-model="search" placeholder="Поиск по имени, email или должности" aria-label="Поиск"></div><select v-model="department" aria-label="Отдел"><option value="">Все отделы</option><option v-for="n in names" :key="n">{{n}}</option></select><span class="muted">Всего: {{filtered.length}}</span></div>
 <div class="table-scroll"><table><thead><tr><th>Сотрудник</th><th>Подразделение</th><th>Дата найма</th><th>Роль</th><th>Прогресс</th><th v-if="admin">Действия</th></tr></thead><tbody><tr v-for="e in filtered" :key="e.id"><td><div class="person"><div class="avatar light">{{initial(e.name)}}</div><div><strong>{{e.name}}</strong><small>{{e.position}}</small><small>{{e.email}}</small></div></div></td><td>{{e.department}}</td><td>{{date(e.hired_on)}}</td><td><span class="tag">{{roleNames[e.role]||'Без аккаунта'}}</span></td><td><div class="table-progress"><ProgressBar :value="e.progress"/><b>{{e.progress}}%</b></div></td><td v-if="admin"><button class="icon-btn edit" :aria-label="'Редактировать '+e.name" @click="open(e)"><Pencil :size="17"/></button></td></tr></tbody></table></div><div v-if="!filtered.length" class="empty large"><Users :size="28"/> Сотрудники не найдены</div></div>
 <Teleport to="body"><div v-if="form" class="modal-backdrop" @click.self="close"><section class="modal" role="dialog" aria-modal="true" :aria-label="editing?'Редактировать сотрудника':'Добавить сотрудника'"><div class="section-title"><h2>{{editing?'Редактировать сотрудника':'Добавить сотрудника'}}</h2><button class="icon-btn" aria-label="Закрыть" @click="close"><X/></button></div><p class="muted">Карточка сотрудника в PostgreSQL. Учётная запись здесь не создаётся.</p><form @submit.prevent="save"><label>Имя и фамилия<input v-model="form.name" required maxlength="150"></label><label>Email<input v-model="form.email" type="email" required></label><label>Должность<input v-model="form.position" required maxlength="150"></label><label>Отдел<select v-model="form.department_id" required><option v-for="d in departments" :key="d.id" :value="d.id">{{d.name}}</option></select></label><label>Дата найма<input v-model="form.hired_on" type="date" required></label><div v-if="formError" class="notice error">{{formError}}</div><div class="modal-actions"><button type="button" class="secondary" @click="close">Отмена</button><button class="primary" :disabled="saving">{{saving?'Сохранение…':'Сохранить'}}</button></div></form></section></div></Teleport>
</template>
