import { createRouter, createWebHistory } from 'vue-router';
import { auth,restoreSession } from '../services/auth.js';
import Layout from '../layouts/MainLayout.vue';
import LoginView from '../views/LoginView.vue';
import DashboardView from '../views/DashboardView.vue';
import EmployeesView from '../views/EmployeesView.vue';
import PlansView from '../views/PlansView.vue';
import DemoView from '../views/DemoView.vue';
const router=createRouter({history:createWebHistory(),routes:[
 {path:'/login',name:'login',component:LoginView},
 {path:'/',component:Layout,children:[
   {path:'',name:'dashboard',component:DashboardView,meta:{title:'Обзор'}},
   {path:'employees',name:'employees',component:EmployeesView,meta:{title:'Сотрудники',roles:['admin','mentor']}},
   {path:'plans',name:'plans',component:PlansView,meta:{title:'Планы адаптации'}},
   {path:'learning',name:'learning',component:DemoView,props:{section:'learning'},meta:{title:'Обучение'}},
   {path:'analytics',name:'analytics',component:DemoView,props:{section:'analytics'},meta:{title:'Аналитика',roles:['admin','mentor']}},
   {path:'notifications',name:'notifications',component:DemoView,props:{section:'notifications'},meta:{title:'Уведомления'}}
 ]},
 {path:'/:pathMatch(.*)*',redirect:'/'}
]});
router.beforeEach(async to=>{
 await restoreSession();
 if(to.name==='login')return auth.user?{name:'dashboard'}:true;
 if(!auth.user)return {name:'login'};
 if(to.meta.roles&&!to.meta.roles.includes(auth.user.role))return {name:'dashboard'};
 return true;
});
export default router;
