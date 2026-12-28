<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowRight,Eye,EyeOff,ShieldCheck,Users,ClipboardCheck,BookOpen } from 'lucide-vue-next';
import BrandMark from '../components/BrandMark.vue';
import {login} from '../services/auth.js';
const router=useRouter(),email=ref(''),password=ref(''),visible=ref(false),busy=ref(false),error=ref('');
const demos=[{role:'HR-администратор',email:'admin@demo.local'},{role:'Наставник',email:'mentor@demo.local'},{role:'Сотрудник',email:'employee@demo.local'}];
function fill(item){email.value=item.email;password.value='Demo12345!';error.value='';}
async function submit(){busy.value=true;error.value='';try{await login(email.value,password.value);await router.push('/');}catch(e){error.value=e.message;}finally{busy.value=false;}}
</script>
<template>
 <div class="login-layout">
  <section class="login-intro"><BrandMark/>
   <div class="intro-body"><div class="intro-label"><span></span> ЕДИНОЕ ПРОСТРАНСТВО ДЛЯ НОВИЧКОВ</div><h1>Хорошее начало.<br>Уверенный <em>старт.</em></h1><p>Помогаем сотрудникам быстрее освоиться в команде, а HR и наставникам — видеть прогресс адаптации.</p>
    <div class="intro-steps"><div><Users :size="21"/> Знакомство с командой</div><div><ClipboardCheck :size="21"/> Индивидуальный план</div><div><BookOpen :size="21"/> Обучение и развитие</div></div>
   </div>
  </section>
  <section class="login-main"><div class="login-form"><div class="login-mobile-brand"><BrandMark/></div><div class="eyebrow">ЛИЧНЫЙ КАБИНЕТ</div><h2>Вход в систему</h2><p class="muted">Введите данные своей учётной записи.</p>
   <form @submit.prevent="submit"><label>Email<input v-model.trim="email" type="email" placeholder="name@company.ru" autocomplete="username" required></label><label>Пароль<div class="password-field"><input v-model="password" :type="visible?'text':'password'" autocomplete="current-password" placeholder="Введите пароль" required><button type="button" class="icon-btn" :aria-label="visible?'Скрыть пароль':'Показать пароль'" @click="visible=!visible"><component :is="visible?EyeOff:Eye" :size="20"/></button></div></label><div v-if="error" class="notice error" role="alert">{{error}}</div><button class="primary full" :disabled="busy">{{busy?'Вход…':'Войти'}} <ArrowRight :size="19"/></button></form>
   <div class="demo-login"><div class="demo-heading"><ShieldCheck :size="18"/> Демонстрационные аккаунты</div><p>Выбери роль, чтобы заполнить форму для защиты.</p><button v-for="item in demos" :key="item.email" class="demo-account" @click="fill(item)"><span><strong>{{item.role}}</strong><small>{{item.email}}</small></span><ArrowRight :size="16"/></button></div>
  </div></section>
 </div>
</template>
