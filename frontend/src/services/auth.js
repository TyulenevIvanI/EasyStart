import { reactive } from 'vue';
import { api } from './api.js';
export const auth=reactive({user:null,ready:false});
export const roleNames={admin:'HR-администратор',mentor:'Наставник',employee:'Сотрудник'};
export async function restoreSession(){
 if(auth.ready)return;
 try{auth.user=await api('/auth/me');}catch{auth.user=null;}finally{auth.ready=true;}
}
export async function login(email,password){auth.user=await api('/auth/login',{method:'POST',body:{email,password}});auth.ready=true;}
export async function logout(){await api('/auth/logout',{method:'POST'});auth.user=null;}
