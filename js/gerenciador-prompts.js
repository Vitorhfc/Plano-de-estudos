(() => {
  const KEY = 'planoEstudos.prompts.v1';
  const $ = id => document.getElementById(id);
  const els = {
    lista: $('listaPrompts'), titulo: $('tituloEditor'), descricao: $('descricaoEditor'),
    texto: $('textoPrompt'), nome: $('nomePrompt'), id: $('idPrompt'), desc: $('descPrompt'),
    metadados: $('metadadosPrompt'), selo: $('seloEstado'), contador: $('contadorPrompt'),
    mensagem: $('mensagem'), salvar: $('btnSalvar'), restaurar: $('btnRestaurar'), duplicar: $('btnDuplicar')
  };
  let base = {}, itens = [], selecionado = null, dirty = false;
  const clone = obj => JSON.parse(JSON.stringify(obj));
  const overrides = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const gravar = obj => localStorage.setItem(KEY, JSON.stringify(obj));
  const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const avisar = (msg,tipo='') => { els.mensagem.textContent=msg; els.mensagem.dataset.tipo=tipo; };
  const promptAtual = () => itens.find(p=>p.id===selecionado);
  const salvarSelecaoNaMemoria = () => {
    const p=promptAtual(); if(!p) return;
    p.name=els.nome.value.trim(); p.description=els.desc.value.trim(); p.template=els.texto.value;
  };
  function atualizarContador(){ els.contador.textContent=`${els.texto.value.length.toLocaleString('pt-BR')} caracteres`; }
  function desenharLista(){
    els.lista.replaceChildren();
    itens.forEach(p=>{
      const b=document.createElement('button'); b.type='button'; b.className='item-prompt'; b.setAttribute('aria-current',String(p.id===selecionado));
      const strong=document.createElement('strong'); strong.textContent=p.name;
      const small=document.createElement('small'); small.textContent=p.description || 'Sem descrição';
      b.append(strong,small); b.onclick=()=>selecionar(p.id); els.lista.append(b);
    });
  }
  function selecionar(id){
    if(dirty && !confirm('Existem alterações não salvas. Descartar e trocar de prompt?')) return;
    selecionado=id; dirty=false; const p=promptAtual(); if(!p)return;
    els.titulo.textContent=p.name; els.descricao.textContent=p.description||'Sem descrição';
    els.texto.value=p.template; els.nome.value=p.name; els.id.value=p.id; els.desc.value=p.description||'';
    els.metadados.hidden=false; els.texto.disabled=false;
    [els.salvar,els.restaurar,els.duplicar].forEach(b=>b.disabled=false);
    const custom=Boolean(overrides()[id]); els.selo.textContent=custom?'Personalizado':'Padrão';
    atualizarContador(); avisar(''); desenharLista();
  }
  function marcarAlteracao(){ dirty=true; els.selo.textContent='Não salvo'; atualizarContador(); }
  function salvarAtual(){
    const p=promptAtual(); if(!p)return;
    salvarSelecaoNaMemoria();
    if(!p.name || !p.template.trim()) return avisar('Nome e conteúdo do prompt são obrigatórios.','erro');
    const o=overrides(); o[p.id]=clone(p); gravar(o); dirty=false;
    els.titulo.textContent=p.name; els.descricao.textContent=p.description; els.selo.textContent='Personalizado';
    avisar('Alterações salvas neste navegador.'); desenharLista();
  }
  function restaurar(){
    const p=promptAtual(); if(!p || !base[p.id]) return;
    if(!confirm('Restaurar o prompt original do projeto? A versão personalizada será removida deste navegador.'))return;
    const o=overrides(); delete o[p.id]; gravar(o);
    const idx=itens.findIndex(x=>x.id===p.id); itens[idx]=clone(base[p.id]); dirty=false; selecionar(p.id);
    avisar('Prompt original restaurado.');
  }
  function duplicar(){
    const p=promptAtual(); if(!p)return;
    const copy=clone(p); copy.id=slug(copy.name+'-copia')+'-'+Date.now().toString(36).slice(-4); copy.name+=' (cópia)';
    itens.push(copy); const o=overrides(); o[copy.id]=clone(copy); gravar(o); dirty=false; desenharLista(); selecionar(copy.id); avisar('Cópia criada e salva localmente.');
  }
  function exportar(){
    salvarSelecaoNaMemoria(); const payload={schema:'plano-estudos-prompts',version:1,prompts:itens};
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}); const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download='prompts-plano-de-estudos.json'; a.click(); URL.revokeObjectURL(url);
    avisar('Arquivo JSON exportado.');
  }
  async function importar(file){
    try{
      const data=JSON.parse(await file.text());
      const incoming=Array.isArray(data)?data:data.prompts;
      if(data.schema && data.schema!=='plano-estudos-prompts') throw new Error('Este arquivo não é um backup de prompts do Plano de Estudos.');
      if(!Array.isArray(incoming)||!incoming.length) throw new Error('Nenhum prompt encontrado no JSON.');
      const map=overrides();
      incoming.forEach(p=>{
        if(!p.id||!p.name||typeof p.template!=='string') throw new Error('Cada prompt precisa ter id, name e template.');
        map[p.id]=p;
      });
      gravar(map); await iniciar(); avisar(`${incoming.length} prompt(s) importado(s) com sucesso.`);
    }catch(e){avisar(e.message||'Não foi possível importar o arquivo.','erro');}
  }
  async function iniciar(){
    try{
      const manifest=await (await fetch('prompts/manifest.json',{cache:'no-store'})).json();
      const registros=await Promise.all(manifest.prompts.map(async x=>await (await fetch('prompts/'+encodeURIComponent(x.file),{cache:'no-store'})).json()));
      base=Object.fromEntries(registros.map(p=>[p.id,p]));
      const ov=overrides(); itens=[...registros.map(p=>clone(ov[p.id]||p)),...Object.values(ov).filter(p=>!base[p.id]).map(clone)];
      selecionado=itens[0]?.id||null; desenharLista(); if(selecionado) selecionar(selecionado);
    }catch(e){avisar('Não foi possível carregar os JSON-base. Abra o projeto por um servidor HTTP (localhost ou hospedagem), não diretamente por file://. '+e.message,'erro');}
  }
  els.texto.addEventListener('input',marcarAlteracao); [els.nome,els.desc].forEach(e=>e.addEventListener('input',marcarAlteracao));
  els.salvar.onclick=salvarAtual; els.restaurar.onclick=restaurar; els.duplicar.onclick=duplicar;
  $('btnExportar').onclick=exportar; $('btnImportar').onclick=()=>$('arquivoImportar').click();
  $('arquivoImportar').onchange=e=>{const f=e.target.files[0];if(f)importar(f);e.target.value='';};
  $('btnNovo').onclick=()=>{
    const nome=prompt('Nome do novo prompt:'); if(!nome?.trim())return;
    const id=slug(nome); if(itens.some(p=>p.id===id))return avisar('Já existe um prompt com esse identificador.','erro');
    const p={id,name:nome.trim(),description:'Novo prompt personalizado.',template:''}; itens.push(p);
    const o=overrides(); o[id]=clone(p); gravar(o); dirty=false; desenharLista(); selecionar(id); els.texto.focus(); avisar('Prompt criado. Escreva o conteúdo e salve.');
  };
  iniciar();
})();
