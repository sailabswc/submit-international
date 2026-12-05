import assert from 'node:assert/strict';
import app from '../src/app.js';
import db from '../src/config/database.js';
process.env.DEMO_MODE='true';
const server=app.listen(0,'127.0.0.1');
const address=await new Promise((resolve,reject)=>{server.once('listening',()=>resolve(server.address()));server.once('error',reject);});
const base=`http://127.0.0.1:${address.port}`;
async function request(path,options={}){const response=await fetch(base+path,{...options,headers:{'content-type':'application/json','authorization':'Bearer local-demo-session',...(options.headers||{})}});const data=await response.json();assert.ok(response.ok,`${options.method||'GET'} ${path}: ${JSON.stringify(data)}`);return data;}
try{
 const health=await request('/health');assert.equal(health.database,'connected');
 const coverage=await request('/api/regions/coverage');assert.equal(coverage.africaCountryCount,54);
 const runtime=await request('/api/regions/runtime/NG');assert.equal(runtime.data.catalogue.code,'NG');assert.ok(runtime.data.profile);
 const company=await request('/api/companies',{method:'POST',body:JSON.stringify({name:'SubMIT Runtime Test Ltd',countryCode:'NG',entityType:'private-company'})});
 const id=company.data.id;assert.ok(id);
 const obligation=await request(`/api/runtime/companies/${id}/obligations`,{method:'POST',body:JSON.stringify({moduleKey:'tax',obligationCode:'TEST-VAT-001',title:'VAT return review',cadence:'monthly',verificationStatus:'research'})});assert.ok(obligation.data.id);
 const task=await request(`/api/runtime/companies/${id}/tasks`,{method:'POST',body:JSON.stringify({title:'Prepare VAT return evidence',priority:'high'})});
 await request(`/api/runtime/companies/${id}/tasks/${task.data.id}`,{method:'PATCH',body:JSON.stringify({status:'completed'})});
 const dashboard=await request(`/api/runtime/companies/${id}/dashboard`);assert.equal(dashboard.data.total,1);assert.equal(dashboard.data.completed,1);
 console.log('PASS: database health, Africa runtime lookup, company persistence, obligation creation, task lifecycle and dashboard aggregation.');
}finally{await new Promise(resolve=>server.close(resolve));await db.$pool.end();}
