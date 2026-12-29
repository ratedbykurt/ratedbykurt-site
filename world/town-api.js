// Separate random browser identifiers for each poll and the preview wheel.
function identity(scope) {
  const key='kw.action.'+scope;
  let id=localStorage.getItem(key);
  if (!/^[a-f0-9]{32}$/.test(id || '')) {
    id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
    localStorage.setItem(key,id);
  }
  return id;
}
export async function town(body) {
  const options={cache:'no-store',signal:AbortSignal.timeout(10000),credentials:'omit'};
  if(body) {
    const id=identity(body.action+'-'+(body.poll || 'preview'));
    Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,id})});
  }
  const response=await fetch('/api/town',options);
  if(!response.ok) throw new Error('Service unavailable');
  return response.json();
}
