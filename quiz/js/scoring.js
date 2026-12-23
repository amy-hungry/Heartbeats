// 每一個已完成的計分節點只計一次。兩組互不推算。
export function scoreProfile(answers, key, dimensions) {
  const counts = Object.fromEntries(dimensions.flatMap(d=>d.poles.map(p=>[p.code,0])));
  for (const a of answers) {
    if (a.profile!==key) continue;
    if (!Object.hasOwn(counts,a.pole)) throw Error('Invalid pole');
    counts[a.pole]++;
  }
  let code='';
  const spectra=dimensions.map(d=>{
    const [a,b]=d.poles, total=counts[a.code]+counts[b.code];
    if(total!==5) throw Error('Each dimension requires 5 answers: '+d.id);
    code+=counts[a.code]>counts[b.code]?a.code:b.code;
    const firstPercent=counts[a.code]*20;
    return {id:d.id,a:a.code,b:b.code,firstPercent,secondPercent:100-firstPercent};
  });
  return {code,counts,spectra};
}
export function calculateResult(nodes, choices, dimensions, ending, completedAt) {
  const answers=nodes.flatMap(n=>{
    if(!n.options.some(o=>o.profile)) return [];
    const o=n.options.find(o=>o.id===choices[n.id]);
    if(!o?.profile) throw Error('Incomplete answer: '+n.id);
    return [o];
  });
  if(answers.length!==40)throw Error('Incomplete quiz');
  return {schemaVersion:1,project:'Heartbeats',self:scoreProfile(answers,'self',dimensions),ideal:scoreProfile(answers,'ideal',dimensions),completedAt:completedAt||new Date().toISOString(),ending};
}
