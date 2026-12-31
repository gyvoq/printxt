<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<title>Printxt</title>
<style>
:root{color-scheme:light;--bg:#f4f7f5;--card:#fff;--ink:#14231a;--mut:#667a6e;--line:#dbe4de;--g:#16a34a;--g2:#128a3e;--gl:#e8f6ee;
box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%;scroll-padding-top:env(safe-area-inset-top,0px)}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:720px;margin:0 auto;padding:26px max(16px,env(safe-area-inset-right,0px)) 56px max(16px,env(safe-area-inset-left,0px))}
h1{font-size:28px;margin:0 0 4px;letter-spacing:-.02em}
h1 b{color:var(--g)}
.sub{margin:0 0 20px;color:var(--mut)}
#drop{border:2px dashed #b9cfc1;background:var(--card);border-radius:16px;padding:36px 16px;text-align:center;cursor:pointer}
#drop.over,#drop:focus-visible{border-color:var(--g);background:var(--gl);outline:none}
#drop .ic{font-size:30px;line-height:1;color:var(--g)}
#drop strong{display:block;margin-top:6px}
#drop span{display:block;color:var(--mut);font-size:14px}
.tc{display:none!important}
@media (hover:none) and (pointer:coarse){.pc{display:none!important}.tc{display:block!important}#drop{padding:44px 16px}}
#thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:10px;margin-top:14px}
.th{position:relative;aspect-ratio:1/1;border-radius:10px;overflow:hidden;border:1px solid var(--line)}
.th img{width:100%;height:100%;object-fit:cover;display:block}
.th button{position:absolute;top:3px;right:3px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(0,0,0,.65);color:#fff;font-size:16px;cursor:pointer}
.opt{display:flex;align-items:center;gap:10px;margin-top:16px;color:var(--mut);font-size:14px}
select{font:inherit;font-size:16px;min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink)}
.row{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}
.b{font:inherit;font-weight:600;min-height:48px;touch-action:manipulation;padding:12px 20px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
.b.p{background:var(--g);border-color:var(--g);color:#fff}
.b.p:hover:not(:disabled){background:var(--g2)}
.b.big{flex:1;font-size:17px;padding:14px}
.b:disabled{opacity:.45;cursor:not-allowed}
#bar{display:none;height:6px;background:var(--line);border-radius:3px;margin-top:14px;overflow:hidden}
#bar i{display:block;height:100%;width:0;background:var(--g);transition:width .2s}
#status{margin-top:10px;color:var(--mut);font-size:14px;min-height:21px}
#status.err{color:#c0392b}
#out{display:none;margin-top:18px}
textarea{width:100%;min-height:min(60vh,320px);resize:vertical;padding:14px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#copy{min-width:110px}
@media (max-width:520px){main{padding-top:18px}h1{font-size:24px}.row .b{flex:1 1 auto}.row .b.big{flex-basis:100%}}
</style>
</head>
<body>
<main>
  <h1>Print<b>xt</b></h1>
  <p class="sub">Envie um print e copie o texto que está nele.</p>

  <div id="drop" tabindex="0" role="button" aria-label="Escolher imagem">
    <div class="ic">＋</div>
    <strong>Escolher o print</strong>
    <span class="pc">clique, arraste aqui ou cole com Ctrl+V</span>
    <span class="tc">toque para abrir a galeria ou a câmera</span>
  </div>
  <input type="file" id="file" accept="image/*" multiple hidden>
  <div id="thumbs"></div>

  <label class="opt">Idioma do texto
    <select id="lang">
      <option value="por">Português (mais rápido)</option>
      <option value="por+eng">Português + Inglês</option>
      <option value="eng">Inglês</option>
      <option value="spa+eng">Espanhol + Inglês</option>
    </select>
  </label>

  <div class="row">
    <button type="button" class="b p big" id="go" disabled>Extrair texto</button>
    <button type="button" class="b" id="clear" disabled>Limpar</button>
  </div>
  <div id="bar"><i></i></div>
  <div id="status" role="status"></div>

  <div id="out">
    <textarea id="txt" spellcheck="false"></textarea>
    <div class="row">
      <button type="button" class="b p" id="copy">Copiar</button>
      <button type="button" class="b" id="dl">Baixar .txt</button>
    </div>
  </div>
</main>

<script src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js"></script>
<script>
(function(){
  var files=[],busy=false,job=0,engine=null,cur=0,total=1;
  var $=function(i){return document.getElementById(i)};
  var drop=$('drop'),fileIn=$('file'),thumbs=$('thumbs'),go=$('go'),clr=$('clear'),st=$('status'),out=$('out'),txt=$('txt'),bar=$('bar'),lang=$('lang');

  function ler(k){try{return localStorage.getItem(k)}catch(_){return null}}
  function gravar(k,v){try{localStorage.setItem(k,v)}catch(_){}}
  // O leitor é criado uma vez só e reaproveitado em todas as leituras
  function getEngine(){
    if(typeof Tesseract==='undefined')return Promise.reject(new Error('Não carreguei o leitor de texto. Confira a internet e recarregue a página.'));
    if(engine&&engine.lang===lang.value)return engine.p;
    killEngine();
    var e={lang:lang.value};
    e.p=Tesseract.createWorker(e.lang,1,{logger:function(m){
      if(busy&&m.status==='recognizing text')progress((cur+m.progress)/total);
    }});
    e.p.catch(function(){if(engine===e)engine=null});
    engine=e;
    return e.p;
  }
  function killEngine(){
    var e=engine;engine=null;
    if(e)e.p.then(function(w){return w.terminate()}).catch(function(){});
  }
  lang.value=ler('printxt_lang')||'por';
  if(!lang.value)lang.value='por';
  lang.onchange=function(){gravar('printxt_lang',lang.value);if(!busy)getEngine().catch(function(){})};

  function setStatus(m,e){st.textContent=m||'';st.className=e?'err':''}
  function sync(){
    go.disabled=busy||!files.length;
    go.textContent=busy?'Lendo…':'Extrair texto';
    clr.disabled=!(files.length||busy||txt.value);
  }
  function progress(p){bar.style.display=p==null?'none':'block';if(p!=null)bar.firstChild.style.width=Math.round(p*100)+'%'}

  function render(){
    thumbs.textContent='';
    files.forEach(function(f,i){
      var d=document.createElement('div');d.className='th';
      var im=document.createElement('img');im.src=f.url;im.alt='Imagem '+(i+1);
      var x=document.createElement('button');x.type='button';x.textContent='\u00d7';x.setAttribute('aria-label','Remover');
      x.onclick=function(){URL.revokeObjectURL(f.url);files.splice(i,1);render()};
      d.appendChild(im);d.appendChild(x);thumbs.appendChild(d);
    });
    sync();
  }
  function add(list){
    setStatus('');
    Array.prototype.forEach.call(list,function(b){
      if(b&&b.type&&b.type.indexOf('image/')===0){
        if(files.length>=10){setStatus('Máximo de 10 imagens por vez.',true);return}
        files.push({blob:b,url:URL.createObjectURL(b)});
      }
    });
    render();
  }
  drop.onclick=function(){fileIn.click()};
  drop.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fileIn.click()}};
  fileIn.onchange=function(){add(Array.prototype.slice.call(fileIn.files||[]));fileIn.value=''};
  ['dragenter','dragover'].forEach(function(n){drop.addEventListener(n,function(e){e.preventDefault();drop.classList.add('over')})});
  ['dragleave','drop'].forEach(function(n){drop.addEventListener(n,function(e){e.preventDefault();drop.classList.remove('over')})});
  drop.addEventListener('drop',function(e){add(e.dataTransfer.files)});
  document.addEventListener('paste',function(e){
    var it=(e.clipboardData&&e.clipboardData.items)||[],got=[];
    for(var i=0;i<it.length;i++){if(it[i].kind==='file'){var f=it[i].getAsFile();if(f)got.push(f)}}
    if(got.length)add(got);
  });

  function doClear(){
    job++;
    if(busy){busy=false;killEngine()} // só derruba o leitor se estiver lendo
    files.forEach(function(f){URL.revokeObjectURL(f.url)});
    files=[];out.style.display='none';txt.value='';
    progress(null);setStatus('');render();
  }
  clr.onclick=function(){doClear();getEngine().catch(function(){})};

  function prep(blob){
    return new Promise(function(res,rej){
      var u=URL.createObjectURL(blob),im=new Image();
      im.onload=function(){
        URL.revokeObjectURL(u);
        var w=im.naturalWidth,h=im.naturalHeight,s=1;
        if(w<1000)s=Math.min(2,1200/w);                 // só amplia print pequeno
        if(w*h*s*s>4e6)s=Math.sqrt(4e6/(w*h));          // limita imagem gigante
        var c=document.createElement('canvas');
        c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));
        var x=c.getContext('2d',{willReadFrequently:true});
        x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
        x.drawImage(im,0,0,c.width,c.height);
        var d=x.getImageData(0,0,c.width,c.height),p=d.data,sum=0,n=0,i;
        for(i=0;i<p.length;i+=16){sum+=p[i]*.299+p[i+1]*.587+p[i+2]*.114;n++}
        var dark=(sum/n)<110;
        for(i=0;i<p.length;i+=4){
          var g=p[i]*.299+p[i+1]*.587+p[i+2]*.114;
          if(dark)g=255-g;
          p[i]=p[i+1]=p[i+2]=g;
        }
        x.putImageData(d,0,0);
        res(c);
      };
      im.onerror=function(){URL.revokeObjectURL(u);rej(new Error('Não consegui abrir essa imagem. Tente PNG ou JPG.'))};
      im.src=u;
    });
  }

  go.onclick=async function(){
    var my=++job,list=files.slice(),results=[];
    busy=true;cur=0;total=list.length;
    out.style.display='none';txt.value='';
    sync();progress(0);setStatus('Lendo…');
    try{
      var worker=await getEngine();
      for(cur=0;cur<list.length;cur++){
        if(my!==job)return;
        setStatus('Lendo imagem '+(cur+1)+' de '+total+'…');
        var canvas=await prep(list[cur].blob);
        if(my!==job)return;
        var r=await worker.recognize(canvas);
        if(my!==job)return;
        results.push((r.data.text||'').trim());
      }
      out.style.display='block';
      txt.value=results.filter(Boolean).join('\n\n')||'[Nenhum texto encontrado]';
      out.scrollIntoView({behavior:'smooth',block:'nearest'});
      progress(1);setStatus('Pronto!');
    }catch(e){
      if(my!==job)return;
      killEngine();progress(null);
      setStatus((e&&e.message)||'Deu erro ao ler o print. Tente de novo.',true);
    }finally{
      if(my===job){busy=false;sync()}
    }
  };

  $('copy').onclick=async function(){
    try{
      await navigator.clipboard.writeText(txt.value);
      var bt=$('copy');setStatus('');
      bt.textContent='✓';bt.setAttribute('aria-label','Copiado');
      clearTimeout(bt.t);bt.t=setTimeout(function(){bt.textContent='Copiar';bt.removeAttribute('aria-label')},2000);
    }
    catch(e){txt.focus();txt.select();setStatus('Texto selecionado. Toque e segure para copiar.')}
  };
  $('dl').onclick=function(){
    var a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([txt.value],{type:'text/plain;charset=utf-8'}));
    a.download='texto.txt';
    document.body.appendChild(a);a.click();a.remove();
  };

  getEngine().catch(function(){}); // já deixa o leitor pronto
})();
</script>
</body>
</html>
