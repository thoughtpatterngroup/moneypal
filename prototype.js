(() => {
  'use strict';
  const path = location.pathname;
  const match = path.match(/concept-([123])/);
  const current = match ? Number(match[1]) : 0;
  const base = current ? '../' : './';
  const concepts = ['Purpose-led','People-led','Ecosystem-led'];
  const accent = current === 2 ? '#AD4200' : current === 3 ? '#065E70' : '#095AA6';
  const toolbar = document.createElement('aside');
  toolbar.className='mp-preview-bar';
  toolbar.setAttribute('aria-label','Prototype navigation');
  const all=document.createElement('a');all.href=base+'index.html';all.textContent='Moneypal · Design review';
  toolbar.append(all);
  const nav=document.createElement('nav');nav.setAttribute('aria-label','Concepts');
  concepts.forEach((name,index)=>{const a=document.createElement('a');a.href=base+'concept-'+(index+1)+'/';a.textContent=(index+1)+' · '+name;if(current===index+1)a.setAttribute('aria-current','page');nav.append(a);});
  if(current){const mobile=nodeLink('Mobile preview',base+'preview.html?concept='+current);nav.append(mobile);}
  toolbar.append(nav);
  if(!current)return;
  if(new URLSearchParams(location.search).get('embed')!=='1')document.body.prepend(toolbar);
  function nodeLink(text,href){const a=document.createElement('a');a.href=href;a.textContent=text;return a;}

  const dialog=document.createElement('dialog');dialog.className='mp-demo';dialog.style.setProperty('--primary',accent);
  dialog.setAttribute('aria-labelledby','mp-dialog-title');document.body.append(dialog);
  const labels=['Purpose','About you','Contact','Review'];
  let step=0, formData={}, lastFocused=null;
  function node(tag, attrs={}, txt='') {const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')n.className=v;else n.setAttribute(k,v);} if(txt)n.textContent=txt;return n;}
  function clear() {formData={};step=0;dialog.replaceChildren();}
  function close() {dialog.close();clear();if(lastFocused?.isConnected)lastFocused.focus();}
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
  function header(title='Start a conversation') {
    const h=node('header');const div=node('div');div.append(node('div',{class:'mp-eyebrow'},title==='Explore Moneypal'?'Navigation':'Let’s connect'),node('h2',{id:'mp-dialog-title'},title));
    const x=node('button',{type:'button',class:'mp-close','aria-label':'Close'},'×');x.addEventListener('click',close);h.append(div,x);return h;
  }
  function field(parent,label,name,{type='text',required=false,optional=false,options=null}={}){
    const id='mp-'+name;parent.append(node('label',{for:id},label+(optional?' (optional)':'')));
    const el=node(options?'select':'input',{id,name,...(options?{}:{type,autocomplete:'off'}),...(required?{required:''}:{})});
    if(options){el.append(node('option',{value:''},'Select an option'));options.forEach(o=>el.append(node('option',{value:o},o)))}
    if(formData[name])el.value=formData[name];parent.append(el);return el;
  }
  function render(){
    dialog.replaceChildren();dialog.append(header());
    const form=node('form',{class:'mp-body'});form.autocomplete='off';
    const progress=node('div',{class:'mp-progress','aria-label':'Form progress'});labels.forEach((label,i)=>{const n=node('div',{class:i<=step?'active':''},(i+1)+'. '+label);if(i===step)n.setAttribute('aria-current','step');progress.append(n)});form.append(progress);
    if(step===0){form.append(node('h3',{},'What brings you to Moneypal?'));field(form,'I’m interested in','purpose',{required:true,options:['Investment and group information','Banking technology / institutions','Local business / marketplaces','Learning and careers','Partnerships or press','General enquiry']});}
    else if(step===1){form.append(node('h3',{},'Tell us a little about yourself.'));field(form,'Name','name',{required:true});field(form,'Industry or organisation','industry',{optional:true});}
    else if(step===2){form.append(node('h3',{},'How can we reach you?'));field(form,'Email','email',{type:'email',required:true});field(form,'Phone','phone',{type:'tel',optional:true});}
    else {form.append(node('h3',{},'Review your details.'));for(const [key,label] of [['purpose','Purpose'],['name','Name'],['industry','Industry / organisation'],['email','Email'],['phone','Phone']]){const row=node('div',{class:'mp-review-row'});row.append(node('b',{},label),node('span',{},formData[key]||'Not provided'));form.append(row)}}
    form.append(node('p',{class:'mp-help'},'Design prototype only. Use sample information; nothing is saved or sent.'));
    const actions=node('div',{class:'mp-actions'});if(step>0){const back=node('button',{type:'button',class:'mp-prev'},'Back');back.addEventListener('click',()=>{save(form);step--;render()});actions.append(back);}
    const next=node('button',{type:'submit',class:'mp-next'},step===3?'Finish demo':'Next');actions.append(next);form.append(actions);
    form.addEventListener('submit',e=>{e.preventDefault();if(step<3){save(form);step++;render();}else{formData={};dialog.replaceChildren(header('Demo complete'));const p=node('div',{class:'mp-body'});p.append(node('h3',{},'Thank you.'),node('p',{},'This was a demonstration of the contact experience. No information was submitted.'));const b=node('button',{type:'button',class:'mp-next'},'Close');b.addEventListener('click',close);p.append(b);dialog.append(p);b.focus();}});
    dialog.append(form);const first=form.querySelector('input,select');if(first)first.focus();else next.focus();
  }
  function save(form){for(const [k,v] of new FormData(form))formData[k]=String(v)}
  function openContact(el){lastFocused=el;clear();dialog.showModal();render();}
  function visibleSections(){
    return [...document.querySelectorAll('[data-section],[data-layer-name],[layer-name]')].filter(el=>el.getBoundingClientRect().width&&el.getBoundingClientRect().height);
  }
  function sectionFor(key){
    const re={group:/^(our businesses|ecosystem section|our ecosystem|business portfolio)/i,software:/^software( business)? card$|^software$/i,marketplaces:/^marketplaces( business)? card$|^marketplaces$/i,academy:/^academy( business)? card$|^academy$/i,purpose:/^our purpose$|editorial story|entrepreneurial households/i,people:/^people behind|^people and leadership|^our people/i,insights:/^news and insights$/i,contact:/^contact wizard entry|^let’s connect/i}[key];
    return re?visibleSections().find(el=>re.test(el.getAttribute('data-section')||el.getAttribute('data-layer-name')||el.getAttribute('layer-name')||'')):null;
  }
  function menu(el){lastFocused=el;dialog.replaceChildren(header('Explore Moneypal'));const body=node('div',{class:'mp-body mp-menu'});[['Group','group'],['Software','software'],['Marketplaces','marketplaces'],['Academy','academy'],['Our purpose','purpose'],['Our people','people'],['News & insights','insights'],['Contact us','contact']].forEach(([label,key])=>{const b=node('button',{type:'button'},label);b.addEventListener('click',()=>{if(key==='contact'){dialog.close();openContact(el)}else{close();sectionFor(key)?.scrollIntoView({behavior:'smooth',block:'start'})}});body.append(b)});dialog.append(body);dialog.showModal();body.querySelector('button')?.focus()}
  const norm=s=>s.trim().replace(/[↗→]/g,'').replace(/\s+/g,' ').toLowerCase();
  const contactRe=/^(contact us|get in touch|start a conversation)$/;
  document.addEventListener('click',e=>{
    if(dialog.contains(e.target)||toolbar.contains(e.target))return;
    let el=e.target.closest('[data-contact],[data-menu],button,a,[role=button]')||e.target;
    const trail=[];for(let x=el;x&&x!==document.body&&trail.length<5;x=x.parentElement)trail.push(x);
    if(e.target.closest('[data-c1-menu],[data-c2-menu]'))return;
    const trigger=trail.find(x=>x.hasAttribute('data-menu')||/mobile navigation menu|mobile menu|hamburger/i.test(x.getAttribute('data-layer-name')||x.getAttribute('layer-name')||x.getAttribute('aria-label')||''));
    if(trigger){e.preventDefault();menu(trigger);return;}
    const explicit=e.target.closest('[data-contact]');
    const actionable=e.target.closest('button,a,[role=button]');
    const contact=explicit || ((actionable||el).textContent && contactRe.test(norm((actionable||el).textContent)) ? (actionable||el) : null);
    if(contact){e.preventDefault();openContact(contact);return;}
    const link=trail.find(x=>/^(group|software|marketplaces|academy|about|our story|explore our group|explore our purpose|our purpose|our approach|meet our people|news & insights|explore updates|view all insights)$/.test(norm(x.textContent||'')));
    if(link){const label=norm(link.textContent),key=/software/.test(label)?'software':/marketplace/.test(label)?'marketplaces':/academy/.test(label)?'academy':/purpose|about|story|approach/.test(label)?'purpose':/people/.test(label)?'people':/insights|updates/.test(label)?'insights':'group';const sec=sectionFor(key);if(sec){e.preventDefault();sec.scrollIntoView({behavior:'smooth',block:'start'});}}
  });
  for(const el of document.querySelectorAll('div,span')){
    if(el.children.length)continue;
    if(contactRe.test(norm(el.textContent||''))){if(!el.closest('a,button,[role=button]')){el.tabIndex=0;el.setAttribute('role','button');el.style.cursor='pointer';el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}})}}
  }
})();
