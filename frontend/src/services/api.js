export async function api(path, options={}) {
  const response=await fetch('/api'+path,{
    ...options, credentials:'same-origin',
    headers:{...(options.body?{'Content-Type':'application/json'}:{}),...options.headers},
    body:options.body?JSON.stringify(options.body):undefined
  });
  const result=response.status===204?null:await response.json().catch(()=>null);
  if(!response.ok){const error=new Error(result?.message || 'Не удалось выполнить запрос');error.status=response.status;throw error;}
  return result;
}
