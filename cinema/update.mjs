import fs from 'node:fs'
const user='Saimadhav16', home='https://github.com/'+user, site='https://saimadhav16.github.io/'
const save=(name,data)=>fs.writeFileSync(name,data)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const api=async(path,opts={})=>{
 const res=await fetch('https://api.github.com/'+path,{...opts,headers:{Authorization:'Bearer '+process.env.GH_TOKEN,'Content-Type':'application/json'}})
 if(!res.ok)throw Error(res.status)
 return res.json()
}
let repos,days=[]
if(process.env.GH_TOKEN){
 repos=[]
 for(let page=1;;page++){
 const batch=await api('users/'+user+'/repos?per_page=100&type=owner&sort=pushed&page='+page)
 repos.push(...batch.filter(r=>!r.private&&!r.fork&&!r.archived))
 if(batch.length<100)break
 }
 const result=await api('graphql',{method:'POST',body:JSON.stringify({query:'{user(login:"Saimadhav16"){contributionsCollection{contributionCalendar{weeks{contributionDays{contributionCount}}}}}}'})})
 days=result.data?.user?.contributionsCollection?.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(d=>d.contributionCount))||[]
}else repos=['MADX-Runway','Saimadhav16.github.io','oa-sense-ai-project','oa-sense-ai','StyleSense-AI-Fashion-Recommendation','Saimadhav16'].map(name=>({name}))
if(!repos.length)throw Error('No public repos')
const titles={'Saimadhav16.github.io':'Portfolio','StyleSense-AI-Fashion-Recommendation':'StyleSense AI','oa-sense-ai-project':'OA Sense • Project','Saimadhav16':'Developer Profile'}
const title=r=>titles[r.name]||r.name.replaceAll('-',' ')
const projects=repos.filter(r=>r.name!==user)
const ranked=[...projects].sort((a,b)=>(b.stargazers_count-a.stargazers_count)||((title(a)==='StyleSense AI'?-1:0)-(title(b)==='StyleSense AI'?-1:0)))
const card=(r,i,top)=>{
 const id=(top?'top':'recent')+i, color=['#c74325','#275bb4','#514299','#136d82'][i]
 const label=title(r).toUpperCase()
 save('cinema/'+id+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 215"><defs><linearGradient id="g" x2=".35" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="#080e1b"/></linearGradient></defs><rect width="360" height="215" rx="15" fill="url(#g)"/><g fill="none" stroke="#fff" opacity=".16">${Array.from({length:12},(_,j)=>'<circle cx="240" cy="70" r="'+(30+j*14)+'"/>').join('')}<animateTransform attributeName="transform" type="translate" values="0 0;-24 10;0 0" dur="9s" repeatCount="indefinite"/></g><g font-family="Arial,sans-serif" fill="white" font-weight="900"><text x="19" y="34" font-size="16" letter-spacing="3">MADX / ${top?'TOP':'DEV'}</text><text x="338" y="80" text-anchor="end" font-size="85" fill="none" stroke="white" stroke-width="2">0${i+1}</text><text x="18" y="148" font-size="${Math.min(34,485/Math.min(label.length,22))}">${esc(label.slice(0,22))}</text><text x="19" y="184" font-size="18">${esc(r.language||'GitHub')}   /   ${r.stargazers_count==null?'View source':'★ '+r.stargazers_count}</text></g><path d="M18 202 h${210-i*34}" stroke="#ff6233" stroke-width="5"/></svg>`)
 return `<a href="${home}/${r.name}"><img src="cinema/${id}.svg" width="24%" alt="${esc(title(r))}"></a>`
}
const row=(list,top=false)=>list.slice(0,4).map((r,i)=>card(r,i,top)).join(' ')
let streak=0,best=0
for(const n of days.slice(0,days.at(-1)===0?-1:undefined)){streak=n?streak+1:0;best=Math.max(best,streak)}
const stars=repos.reduce((a,r)=>a+r.stargazers_count,0)
const table=(rows)=>'<table><thead><tr>'+rows[0].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
save('README.md',`<a href="${site}"><img src="cinema/hero.svg" width="100%" alt="Nooka Saimadhav • Java developer • Open portfolio"></a>

<p align="center"><a href="${site}">▶ View portfolio</a>　 ·　 <a href="#episodes">Episodes</a>　 ·　 <a href="https://linkedin.com/in/saimadhav-nooka-6689a8304">LinkedIn</a></p>

<h2>Continue Building</h2>

${row(projects)}

<h2>Top on GitHub</h2>

${row(ranked,true)}

<h2 id="episodes">Episodes</h2>

${table([['Episode','Title','Logline','Stars'],...repos.map((r,i)=>['S1 · E'+(i+1),'<a href="'+home+'/'+r.name+'">'+esc(r.name)+'</a>',esc(r.description||({'MADX-Runway':'Digital fashion and virtual try-on','Saimadhav16.github.io':'My developer portfolio','Saimadhav16':'My GitHub profile','StyleSense-AI-Fashion-Recommendation':'AI fashion recommendations'}[r.name]||(r.name.startsWith('oa-sense')?'Osteoarthritis risk screening':'Open repository'))),r.stargazers_count??'—'])])}

<h2>Cast</h2>

<p align="center"><img width="60%" src="https://skillicons.dev/icons?i=java,mysql,html,css,js,react,python,git" alt="Java, MySQL, HTML, CSS, JavaScript, React, Python, Git"></p>

<h2>Ratings</h2>

${table([['Contributions (year)','Current streak','Best (year)','Stars','Public originals'],[days.length?days.reduce((a,b)=>a+b):'—',days.length?streak:'—',days.length?best:'—',Number.isFinite(stars)?stars:'—',repos.length]])}

<sub>${process.env.GH_TOKEN?'Updated '+new Date().toISOString().slice(0,10)+' UTC':'Selected projects'} · Active public non-forks · MADX Technologies</sub>
`)
