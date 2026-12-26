(function(){
const L=window.ANO,D=Object.keys(L).sort(),$=i=>document.getElementById(i),G=['Salmo','Profetas','Sapienciais e cartas','Narrativa'];
let est={feitos:{},dias:{},pos:null,vel:1};
try{est=Object.assign(est,JSON.parse(localStorage.getItem('biblia-audio')||'{}'))}catch(e){}
const salva=()=>{try{localStorage.setItem('biblia-audio',JSON.stringify(est))}catch(e){}};
const p2=n=>String(n).padStart(2,'0'),mm=s=>Math.floor(s/60)+':'+p2(s%60),dt=d=>new Date(d+'T12:00:00');
const fmt=(d,o)=>{const t=dt(d).toLocaleDateString('pt-BR',o);return t[0].toUpperCase()+t.slice(1)};
const curta=d=>d.slice(8)+'/'+d.slice(5,7);
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const perto=()=>{const h=hoje();return L[h]?h:h<D[0]?D[0]:D[D.length-1]};
const itens=d=>L[d][1].map((a,i)=>Object.assign({g:G[a[0]],n:a[1],id:a[2],s:a[3],i,k:d+'#'+i},a[4]||{}));
const pend=d=>itens(d).filter(x=>!x.j&&!est.feitos[x.k]);
const MS=[...new Set(D.map(d=>d.slice(0,7)))];
let dia=perto(),mes=dia.slice(0,7),atual=null,yt=null,pronto=false,carregando=false,trocouEm=0,erros=0;
const aviso=t=>{$('aviso').textContent=t||''};
const vai=d=>{dia=d;mes=d.slice(0,7);aviso('');desenha()};
const tocando=()=>pronto&&yt.getPlayerState()===1;

function calendario(){
  const i=MS.indexOf(mes),ds=D.filter(d=>d.startsWith(mes)),h=hoje();
  $('mes').textContent=fmt(ds[0],{month:'long',year:'numeric'});$('mant').disabled=i<=0;$('mprox').disabled=i>=MS.length-1;
  $('dias').replaceChildren(...ds.map((d,k)=>{const b=document.createElement('button');b.textContent=+d.slice(8);
    if(!k)b.style.gridColumnStart=dt(d).getDay()+1;
    b.className=(est.dias[d]?'ok ':'')+(d===h?'hj':'');b.setAttribute('aria-pressed',d===dia);
    b.setAttribute('aria-label',fmt(d,{day:'numeric',month:'long'})+(est.dias[d]?', ouvido':''));
    b.onclick=()=>{vai(d);scrollTo({top:0})};return b}));
}
function desenha(){
  const its=itens(dia),novos=its.filter(x=>!x.j),i=D.indexOf(dia),q=L[dia],f=pend(dia),aqui=atual&&atual.dia===dia;
  $('data').textContent=fmt(dia,{weekday:'long',day:'numeric',month:'long'});
  $('titulo').textContent=(q[0]?q[0]+', ':'')+Math.round(novos.reduce((a,x)=>a+x.s,0)/60)+' min';
  $('nota').textContent=q[2]||'';
  $('ant').disabled=i<=0;$('prox').disabled=i>=D.length-1;$('hoje').style.visibility=dia===perto()?'hidden':'visible';
  $('play').textContent=aqui?(tocando()?'Pausar':'Continuar'):!f.length?'Ouvir de novo':(f.length<novos.length||(est.pos&&est.pos.dia===dia))?'Continuar de onde parei':'Ouvir a leitura do dia';
  $('lista').replaceChildren(...its.map(x=>{
    const li=document.createElement('li'),b=document.createElement('button'),s=document.createElement('span'),m=document.createElement('span'),n=document.createElement('b'),o=document.createElement('small'),du=document.createElement('span');
    const cur=aqui&&atual.i===x.i,ok=est.feitos[x.k];li.className=ok?'ok':x.j?'ja':'';if(cur)li.setAttribute('aria-current','true');
    s.className='s';s.textContent=cur?'▶':ok?'✓':'';n.textContent=x.n;
    o.textContent=x.j?'Já tocou inteiro em '+x.j:x.g+(x.o?', '+x.o:'');
    du.className='m';du.textContent=mm(x.s);m.append(n,o);b.append(s,m,du);
    b.setAttribute('aria-label',x.n+', '+o.textContent+(ok?', ouvido':''));b.onclick=()=>{erros=0;toca(x.i,0)};li.append(b);return li}));
  $('marca').textContent=est.dias[dia]?'Desmarcar este dia':'Marcar este dia como ouvido';
  const n=D.filter(d=>est.dias[d]).length;$('conta').textContent='Ouvidos: '+n+(n===1?' dia':' dias')+' de '+D.length+'.';
  calendario();
}

function api(){
  if(yt||carregando)return;carregando=true;
  const falha=()=>{carregando=false;atual=null;$('caixa').hidden=true;$('ctl').hidden=true;desenha();
    aviso('O YouTube não carregou. Pode ser a trava do YouTube neste aparelho ou falta de internet.')};
  const tempo=setTimeout(falha,12000);
  window.onYouTubeIframeAPIReady=()=>{yt=new YT.Player('player',{width:'100%',height:'100%',playerVars:{playsinline:1,rel:0,origin:location.origin},
    events:{onReady:()=>{clearTimeout(tempo);pronto=true;carregando=false;aviso('');if(atual)carrega()},onStateChange:mudou,onError:erro}})};
  const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';
  s.onerror=()=>{clearTimeout(tempo);s.remove();falha()};document.head.append(s);
}
const item=()=>itens(atual.dia)[atual.i];
function toca(i,t){atual={dia,i,t:t||0};$('caixa').hidden=false;$('ctl').hidden=false;aviso('');if(pronto)carrega();else{aviso('Abrindo o YouTube…');api()}desenha()}
function carrega(){
  const x=item(),o={videoId:x.id,startSeconds:atual.t||x.a||0};if(x.b)o.endSeconds=x.b;
  trocouEm=Date.now();yt.loadVideoById(o);
  if('mediaSession' in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:x.n,artist:'Leitura de '+curta(atual.dia)});
}
function mudou(e){
  if(e.data===1){erros=0;yt.setPlaybackRate(est.vel)}
  // o vídeo anterior pode avisar que acabou logo depois da troca: ignora
  if(e.data===0&&atual&&Date.now()-trocouEm>1500){est.feitos[item().k]=1;est.pos=null;salva();segue()}else desenha();
}
function segue(){
  const d=atual.dia,p=itens(d).find(x=>x.i>atual.i&&!x.j&&!est.feitos[x.k]);
  if(p){atual={dia:d,i:p.i,t:0};carrega();desenha();return}
  const fim=!pend(d).length;if(fim){est.dias[d]=1;salva()}
  atual=null;$('ctl').hidden=true;desenha();
  aviso(fim?'Leitura de '+curta(d)+' concluída.':'Ainda há capítulos sem ouvir neste dia.');
}
function erro(){
  if(!atual)return;const n=item().n;
  if(++erros>=2){try{yt.stopVideo()}catch(e){}atual=null;$('ctl').hidden=true;desenha();aviso('Dois vídeos seguidos falharam. Confira se o YouTube está liberado neste aparelho.');return}
  segue();aviso(n+' não abriu e foi pulado. Ele continua sem o ✓.');
}
$('play').onclick=()=>{
  if(atual&&atual.dia===dia){if(pronto)tocando()?yt.pauseVideo():yt.playVideo();return}
  erros=0;const p=est.pos;
  if(p&&p.dia===dia&&itens(dia)[p.i]&&!est.feitos[dia+'#'+p.i]){toca(p.i,p.t);return}
  if(!pend(dia).length)itens(dia).forEach(x=>delete est.feitos[x.k]);
  toca(pend(dia)[0].i,0);
};
$('pula').onclick=()=>{if(atual&&pronto){est.pos=null;salva();yt.pauseVideo();segue()}};
const rot=()=>{$('vel').textContent='Velocidade '+String(est.vel).replace('.',',')+'×'};
$('vel').onclick=()=>{const v=[1,1.25,1.5];est.vel=v[(v.indexOf(est.vel)+1)%3];salva();if(pronto)yt.setPlaybackRate(est.vel);rot()};
$('ant').onclick=()=>vai(D[D.indexOf(dia)-1]);$('prox').onclick=()=>vai(D[D.indexOf(dia)+1]);$('hoje').onclick=()=>vai(perto());
$('mant').onclick=()=>{mes=MS[MS.indexOf(mes)-1];calendario()};$('mprox').onclick=()=>{mes=MS[MS.indexOf(mes)+1];calendario()};
$('marca').onclick=()=>{est.dias[dia]?delete est.dias[dia]:est.dias[dia]=1;salva();desenha()};
setInterval(()=>{if(atual&&tocando()&&Date.now()-trocouEm>3000){est.pos={dia:atual.dia,i:atual.i,t:Math.floor(yt.getCurrentTime())};salva()}},5000);
rot();desenha();
})();
