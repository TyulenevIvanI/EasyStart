<script setup>
import { computed,ref } from 'vue';
import { useRoute,useRouter } from 'vue-router';
import { LayoutDashboard,Users,ClipboardList,BookOpen,BarChart3,Bell,LogOut,Menu,X,ChevronRight } from 'lucide-vue-next';
import BrandMark from '../components/BrandMark.vue';
import { auth,roleNames,logout } from '../services/auth.js';
import { initial } from '../services/format.js';
const route=useRoute(),router=useRouter(),mobile=ref(false),error=ref('');
const items=[
 {name:'dashboard',label:'Обзор',icon:LayoutDashboard},
 {name:'employees',label:'Сотрудники',icon:Users,roles:['admin','mentor']},
 {name:'plans',label:'Планы адаптации',icon:ClipboardList},
 {name:'learning',label:'Обучение',icon:BookOpen},
 {name:'analytics',label:'Аналитика',icon:BarChart3,roles:['admin','mentor']},
 {name:'notifications',label:'Уведомления',icon:Bell}
];
const available=computed(()=>items.filter(i=>!i.roles||i.roles.includes(auth.user?.role)));
async function exit(){try{await logout();router.push({name:'login'});}catch(e){error.value=e.message;}}
</script>
<template>
 <div class="shell">
  <button v-if="mobile" class="mobile-backdrop" aria-label="Закрыть меню" @click="mobile=false"></button>
  <aside class="sidebar" :class="{open:mobile}">
   <BrandMark/><button class="mobile-close icon-btn" aria-label="Закрыть меню" @click="mobile=false"><X/></button>
   <div class="nav-caption">РАБОЧЕЕ ПРОСТРАНСТВО</div>
   <nav><RouterLink v-for="item in available" :key="item.name" :to="{name:item.name}" @click="mobile=false"><component :is="item.icon" :size="20"/><span>{{item.label}}</span></RouterLink></nav>
   <div class="sidebar-bottom">
    <div class="profile"><div class="avatar">{{initial(auth.user?.name)}}</div><div class="profile-text"><strong>{{auth.user?.name}}</strong><small>{{roleNames[auth.user?.role]}}</small></div></div>
    <button class="exit" @click="exit"><LogOut :size="18"/> Выйти</button><small v-if="error" class="error-text">{{error}}</small>
   </div>
  </aside>
  <main class="workspace">
   <header class="topbar"><button class="mobile-menu icon-btn" aria-label="Меню" @click="mobile=true"><Menu/></button><div class="breadcrumbs">Рабочее пространство <ChevronRight :size="15"/><strong>{{route.meta.title}}</strong></div><div class="topbar-right"><span class="role-chip">{{roleNames[auth.user?.role]}}</span><RouterLink class="icon-btn" :to="{name:'notifications'}" aria-label="Уведомления"><Bell :size="21"/></RouterLink></div></header>
   <div class="content"><RouterView /></div>
  </main>
 </div>
</template>
