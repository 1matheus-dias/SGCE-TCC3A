// public/js/galeria.js
const UL = document.getElementById('galeriaFotos');

const extensoes = ['jpg', 'jpeg', 'png', 'webp'];
let listaFotos = []; // {arquivo, numero, url}
let indiceAtual = 0;

async function fetchJSON(url, opts){
  const r = await fetch(url, opts);
  let d = null; try { d = await r.json(); } catch {}
  if (!r.ok || !d?.ok) throw new Error(d?.erro || `Falha ${r.status}`);
  return d;
}

function renderLista(){
  UL.innerHTML = '';
  if (!listaFotos.length){
    UL.innerHTML = '<li style="padding:16px;border:1px dashed #e5e7eb;border-radius:12px;text-align:center">Nenhuma foto encontrada.</li>';
    return;
  }

  listaFotos.forEach((f, index) => {
    const li = document.createElement('li');

    const img = document.createElement('img');
    img.alt = f.arquivo;
    img.width = 310;
    img.height = 220;

    let tentativa = 0;
    const tentar = () => {
      if (tentativa === 0) { img.src = f.url; tentativa++; return; }
      if (tentativa <= extensoes.length) {
        const base = f.arquivo.replace(/\.(jpg|jpeg|png|webp)$/i, '');
        img.src = `/imagens/imgs/galeria/${base}.${extensoes[tentativa - 1]}`;
        tentativa++;
      } else {
        img.src = '/imagens/imgs/galeria/imagemNaoEncontrada.png';
      }
    };
    img.onerror = tentar;
    tentar();

    img.addEventListener('click', () => abrirLightboxPorIndice(index));

    li.appendChild(img);
    UL.appendChild(li);
  });
}

/* ========= Lightbox ========= */
const lightbox = document.createElement('div');
lightbox.id = 'lightbox';
lightbox.style.display = 'none';
lightbox.style.position = 'fixed';
lightbox.style.top = 0;
lightbox.style.left = 0;
lightbox.style.width = '100%';
lightbox.style.height = '100%';
lightbox.style.background = 'rgba(0,0,0,0.8)';
lightbox.style.justifyContent = 'center';
lightbox.style.alignItems = 'center';
lightbox.style.zIndex = '9999';
lightbox.innerHTML = `
  <div class="lightbox-conteudo" style="position: relative; max-width: 90%; max-height: 90%;">
    <span id="fechar" style="position: absolute; top: 10px; right: 20px; font-size: 2em; color: white; cursor: pointer;">×</span>
    <img id="imagemGrande" src="" alt="" style="width: 100%; height: auto;">
    <div class="navegacao" style="position: absolute; top: 50%; width: 100%; display: flex; justify-content: space-between; color: white; font-size: 2em; user-select: none;">
      <span id="anterior" style="cursor: pointer;">❮</span>
      <span id="proximo" style="cursor: pointer;">❯</span>
    </div>
  </div>
`;
document.body.appendChild(lightbox);

const imagemGrande = document.getElementById('imagemGrande');
const fechar = document.getElementById('fechar');
const anterior = document.getElementById('anterior');
const proximo = document.getElementById('proximo');

function carregarImagemAtual(){
  const f = listaFotos[indiceAtual];
  if (!f) return;
  let tentativa = 0;

  const tentar = () => {
    if (tentativa === 0) { imagemGrande.src = f.url; tentativa++; return; }
    if (tentativa <= extensoes.length) {
      const base = f.arquivo.replace(/\.(jpg|jpeg|png|webp)$/i, '');
      imagemGrande.src = `/imagens/imgs/galeria/${base}.${extensoes[tentativa - 1]}`;
      tentativa++;
    } else {
      imagemGrande.src = '/imagens/imgs/galeria/imagemNaoEncontrada.png';
    }
  };

  imagemGrande.onerror = tentar;
  tentar();
}

function abrirLightboxPorIndice(ind){
  indiceAtual = ind;
  carregarImagemAtual();
  lightbox.style.display = 'flex';
}
function fecharLightbox(){ lightbox.style.display = 'none'; }
fechar.onclick = fecharLightbox;

lightbox.addEventListener('click', (e) => {
  const conteudo = lightbox.querySelector('.lightbox-conteudo');
  if (!conteudo.contains(e.target)) fecharLightbox();
});
anterior.onclick = (e) => {
  e.stopPropagation();
  indiceAtual = (indiceAtual - 1 + listaFotos.length) % listaFotos.length;
  carregarImagemAtual();
};
proximo.onclick = (e) => {
  e.stopPropagation();
  indiceAtual = (indiceAtual + 1) % listaFotos.length;
  carregarImagemAtual();
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox.style.display !== 'none') fecharLightbox();
});

/* ========= Inicialização ========= */
(async function init(){
  try {
    const data = await fetchJSON('/galeriafotos/list');
    listaFotos = data.fotos || [];
    renderLista();
  } catch (err) {
    UL.innerHTML = `<li style="padding:16px;border:1px dashed #e5e7eb;border-radius:12px;text-align:center">Erro ao carregar galeria: ${err.message}</li>`;
  }
})();
