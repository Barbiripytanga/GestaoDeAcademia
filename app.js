/* atalhos para não repetir código */

// $("entrar") é um atalho para "encontre o elemento com id='entrar'"
const $ = id => document.getElementById(id);

// Transforma 90 em "R$ 90,00" no formato brasileiro
const brl = v => v.toLocaleString("pt-BR", {style:"currency", currency:"BRL"});

// Protege a página: se alguém digitar "<script>" num campo, vira texto comum
function esc(s){
  return String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
}

// Mostra um aviso rápido no canto da tela e esconde sozinho depois de 2,2 segundos
function toast(mensagem){
  const t = $("toast");
  t.textContent = mensagem;
  t.classList.remove("hidden");
  clearTimeout(toast.h);                               // cancela o timer anterior, se houver
  toast.h = setTimeout(() => t.classList.add("hidden"), 2200);
}

// Deixa só os números de um texto. "123.456-7" vira "1234567"
const soNum = v => String(v).replace(/\D/g, "");

// Máscara do CPF: vai colocando pontos e traço enquanto digita (123.456.789-00)
function maskCpf(v){
  v = soNum(v).slice(0, 11);                           // no máximo 11 números
  return v.replace(/(\d{3})(\d)/, "$1.$2")
          .replace(/(\d{3})(\d)/, "$1.$2")
          .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

// Máscara do telefone: (11) 99999-9999 ou (11) 9999-9999
function maskTel(v){
  v = soNum(v).slice(0, 11);                           // no máximo 11 números
  if(v.length > 10) return v.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  if(v.length > 6)  return v.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3");
  if(v.length > 2)  return v.replace(/(\d{2})(\d{0,5})/, "($1) $2");
  return v;
}

// Liga as máscaras: a cada letra digitada, o campo se reformata sozinho
$("mc").oninput = e => e.target.value = maskCpf(e.target.value);
$("fc").oninput = e => e.target.value = maskCpf(e.target.value);
$("mt").oninput = e => e.target.value = maskTel(e.target.value);

// Séries e repetições: aceita só números (o limite de tamanho vem do maxlength no HTML)
$("es").oninput = e => e.target.value = soNum(e.target.value);
$("er").oninput = e => e.target.value = soNum(e.target.value);


/* datas (usadas no financeiro)
   Guardamos as datas no formato "2026-11-29" (ano-mês-dia), que é fácil de comparar.
   Para mostrar na tela, convertemos para "29/11/2026". */

const dois = x => String(x).padStart(2, "0");                 // 8 vira "08"
const paraISO = d => `${d.getFullYear()}-${dois(d.getMonth()+1)}-${dois(d.getDate())}`;
const hojeISO = () => paraISO(new Date());                    // a data de hoje
const mesISO  = () => hojeISO().slice(0, 7);                  // o mês de hoje, ex.: "2026-11"
const brData  = iso => iso.split("-").reverse().join("/");    // "2026-11-29" vira "29/11/2026"

// Quantos dias existem entre duas datas (b - a). Se a for ontem e b for hoje, dá 1.
function diasEntre(a, b){
  const f = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m-1, d); };
  return Math.round((f(b) - f(a)) / 86400000);
}

// Soma meses a uma data. Ex.: somarMeses("2026-11-05", 1) = "2026-12-05"
function somarMeses(iso, n){
  const [y, m, dia] = iso.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  const ultimoDia = new Date(y, m - 1 + n + 1, 0).getDate();  // evita "31 de fevereiro"
  d.setDate(Math.min(dia, ultimoDia));
  return paraISO(d);
}


/* os planos: quanto custa e de quantos em quantos meses cobra */
const PRECO = { Mensal:90, Trimestral:240, Anual:850 };
const MESES = { Mensal:1,  Trimestral:3,   Anual:12  };


/* os dados do sistema (começam vazios e zerados: só aparece o que você cadastrar) */

// Lista de alunos. O Financeiro usa ESTA MESMA lista.
// venc = data do próximo vencimento da mensalidade do aluno.
let alunos = [];

// Aluno que aparece na tela de Perfil agora (null = ninguém cadastrado ainda)
let atual = null;

// Presenças de cada aluno, organizadas pelo CPF
let presencas = {};

// Fichas de treino, também organizadas pelo CPF
// n = nome, s = séries, r = repetições, d = dia da semana
let fichas = {};
let fichaCpf = "";      // de qual aluno estamos vendo a ficha agora

// Dinheiro recebido: começa em ZERO e volta a zero a cada mês novo.
let recebido = 0;
let mesRecebido = mesISO();   // de qual mês é o valor acima (ex.: "2026-11")

// Se o mês mudou desde o último pagamento, zera o "Recebido no mês"
function conferirMes(){
  if(mesRecebido !== mesISO()){
    mesRecebido = mesISO();
    recebido = 0;
    salvar();
  }
}

// Estado da navegação: está logado? em qual tela estamos?
let logado = false;
let tela = "perfil";


/* guardar e recuperar os dados (para não perder tudo ao atualizar a página) */

// Nome da "gaveta" onde guardamos tudo dentro do navegador.
// Mudei para v4 para descartar os dados de testes anteriores e começar do zero.
const CHAVE = "gestao-academia-v4";

// Guarda tudo no navegador. Chamamos esta função toda vez que algo muda.
function salvar(){
  try{
    localStorage.setItem(CHAVE, JSON.stringify({
      logado, tela, alunos, atualCpf: atual ? atual.cpf : "",
      presencas, fichas, fichaCpf, recebido, mesRecebido
    }));
  }catch(e){ /* se o navegador bloquear o armazenamento, o app segue funcionando sem salvar */ }
}

// Lê o que foi guardado e coloca de volta nas variáveis. Chamada uma vez, ao abrir a página.
function carregar(){
  try{
    const d = JSON.parse(localStorage.getItem(CHAVE));
    if(!d) return;                                  // primeira vez: não tem nada guardado
    logado      = !!d.logado;
    tela        = d.tela || "perfil";
    alunos      = d.alunos    || alunos;
    presencas   = d.presencas || presencas;
    fichas      = d.fichas    || fichas;
    fichaCpf    = d.fichaCpf  || fichaCpf;
    recebido    = typeof d.recebido === "number" ? d.recebido : recebido;
    mesRecebido = d.mesRecebido || mesRecebido;
    atual       = alunos.find(a => a.cpf === d.atualCpf) || alunos[0] || null;
    alunos.forEach(a => { if(!a.venc) a.venc = hojeISO(); });   // segurança: aluno sem vencimento
    conferirMes();                                  // virou o mês? então o recebido volta a zero
  }catch(e){ /* dado guardado corrompido: ignora e começa do zero */ }
}


/* tela 0 - login */
function entrar(){
  const email = $("u").value.trim();
  $("lerr").style.color = "var(--bad)";   // mensagens de erro em vermelho

  // 1) Se algum campo estiver vazio, mostra o erro e para por aqui
  if(!email || !$("p").value){
    $("lerr").textContent = "Informe usuário e senha para entrar.";
    return;
  }

  // 2) Confere se o usuário é um e-mail válido (precisa ter @ e ponto)
  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if(!emailValido){
    $("lerr").textContent = "Digite um e-mail válido, com @ (ex.: instrutor@academia.com).";
    $("u").focus();
    return;
  }

  $("lerr").textContent = "";              // tudo certo: limpa o erro
  logado = true;                           // lembra que o usuário entrou
  $("login").classList.add("hidden");      // esconde o login
  $("app").classList.remove("hidden");     // mostra o app
  mostrarTela(tela);
  render();                                // desenha as telas com os dados
  salvar();
}

$("entrar").onclick = entrar;                                  // clicou em "Entrar"
$("p").onkeydown = e => { if(e.key === "Enter") entrar(); };   // apertou Enter na senha
$("esq").onclick = () => {
  $("lerr").style.color = "var(--mut)";
  $("lerr").textContent = "Peça ao administrador da academia para redefinir sua senha.";
};

// Botão "Sair": volta para o login (os dados continuam guardados)
$("sair").onclick = () => {
  logado = false;
  salvar();
  $("p").value = "";                       // limpa a senha digitada
  $("app").classList.add("hidden");
  $("login").classList.remove("hidden");
};


/* menu lateral: troca de tela */

// Mostra a tela pedida ("perfil", "ficha" ou "fin") e esconde as outras.
// Também deixa em azul o botão do menu correspondente.
function mostrarTela(nome){
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.t === nome));
  ["perfil","ficha","fin"].forEach(t => $(t).classList.toggle("hidden", t !== nome));
}

// Cada botão do menu: ao clicar, guarda a tela escolhida e mostra ela
document.querySelectorAll("nav button").forEach(botao => {
  botao.onclick = () => {
    tela = botao.dataset.t;
    mostrarTela(tela);
    render();     // redesenha para garantir dados atualizados
    salvar();     // lembra em qual tela estamos
  };
});


/* tela 1 - perfil do aluno */

// Desenha os dados do aluno e a tabela de presenças
function renderPerfil(){
  const a = atual;

  // Se ainda não há nenhum aluno, mostra um aviso e para por aqui
  if(!a){
    $("dados").innerHTML = `<p class="sub">Nenhum aluno cadastrado. Use "Matricular aluno" abaixo.</p>`;
    $("hist").innerHTML = `<tr><td colspan="2">Nenhuma presença registrada.</td></tr>`;
    return;
  }

  // Linhas "Nome ... Maria", "CPF ... 123" etc., mais a etiqueta de situação
  $("dados").innerHTML =
    [["Nome",a.nome], ["CPF",a.cpf], ["Telefone",a.tel], ["Plano",a.plano], ["Vencimento",brData(a.venc)]]
      .map(([rotulo, valor]) => `<div class="row"><span>${rotulo}</span><b>${esc(valor)}</b></div>`)
      .join("")
    + `<div class="row"><span>Situação</span><span class="badge">${a.ativo ? "Ativo" : "Inativo"}</span></div>`;

  // Uma linha da tabela para cada presença; se não houver nenhuma, mostra uma mensagem
  $("hist").innerHTML =
    (presencas[a.cpf] || [])
      .map(data => `<tr><td>${esc(a.nome)}</td><td>${data}</td></tr>`)
      .join("")
    || `<tr><td colspan="2">Nenhuma presença registrada.</td></tr>`;
}

// Botão "Registrar presença": pega a data e hora de agora e coloca no topo da lista
$("presenca").onclick = () => {
  if(!atual){ toast("Matricule um aluno primeiro."); return; }

  const agora = new Date();
  const texto = `${dois(agora.getDate())}/${dois(agora.getMonth()+1)}/${agora.getFullYear()} ${dois(agora.getHours())}:${dois(agora.getMinutes())}`;

  (presencas[atual.cpf] = presencas[atual.cpf] || []).unshift(texto);  // unshift = coloca no começo
  renderPerfil();
  salvar();
  toast("Presença registrada.");
};

// Botão "Matricular": valida, cria o aluno e mostra o perfil dele
$("matricular").onclick = () => {
  const nome = $("mn").value.trim();
  const cpf  = $("mc").value.trim();
  const tel  = $("mt").value.trim();

  if(!nome || !cpf){ toast("Preencha nome e CPF para matricular."); return; }

  // CPF precisa ter exatamente 11 números
  if(soNum(cpf).length !== 11){ toast("O CPF precisa ter 11 números."); return; }

  // Telefone precisa ter DDD + 8 ou 9 números (10 ou 11 no total)
  if(![10, 11].includes(soNum(tel).length)){ toast("Telefone com DDD: 10 ou 11 números."); return; }

  // Compara só os números, assim "123.456.789-00" e "12345678900" contam como iguais
  if(alunos.some(a => soNum(a.cpf) === soNum(cpf))){ toast("Já existe um aluno com esse CPF."); return; }

  // venc: hojeISO() = a primeira mensalidade vence hoje, e já aparece no Financeiro
  const novo = { nome, cpf, tel, plano:$("mp").value, ativo:true, venc:hojeISO() };
  alunos.push(novo);        // guarda na lista (a mesma que o Financeiro usa)
  atual = novo;             // o perfil passa a mostrar o novo aluno
  fichaCpf = novo.cpf;      // a ficha de treino já abre no aluno novo
  $("fc").value = maskCpf(novo.cpf);

  ["mn","mc","mt"].forEach(id => $(id).value = "");   // limpa o formulário
  render();
  salvar();
  toast("Aluno matriculado. Mensalidade gerada no Financeiro.");
};


/* tela 2 - ficha de treino */

// Desenha o nome do aluno e a tabela de exercícios
function renderFicha(){
  const lista = fichas[fichaCpf] || [];
  const aluno = alunos.find(x => x.cpf === fichaCpf);

  $("fn").value = aluno ? aluno.nome : "";

  // Mensagem da tabela vazia: explica o motivo
  const vazio = aluno
    ? "Nenhum exercício na ficha. Adicione o primeiro abaixo."
    : "Nenhum aluno selecionado. Digite o CPF acima (ou matricule um aluno).";

  // data-e e data-r guardam a posição do exercício, para sabermos qual editar/remover
  $("ex").innerHTML =
    lista.map((e, i) => `
      <tr>
        <td>${esc(e.n)}</td><td>${e.s}</td><td>${e.r}</td><td>${e.d}</td>
        <td class="act">
          <button data-e="${i}">Editar</button>
          <button data-r="${i}">Remover</button>
        </td>
      </tr>`).join("")
    || `<tr><td colspan="5">${vazio}</td></tr>`;
}

// Procura o aluno pelo CPF do campo. Devolve true se achou, false se não achou.
function buscarFicha(){
  // Procura comparando só os números do CPF
  const aluno = alunos.find(a => soNum(a.cpf) === soNum($("fc").value));
  if(!aluno) return false;
  fichaCpf = aluno.cpf;
  renderFicha();
  salvar();
  return true;
}

// Botão "Buscar ficha"
$("buscar").onclick = () => {
  if(!buscarFicha()) toast("Nenhum aluno encontrado com esse CPF.");
};

// Busca sozinha assim que o CPF fica completo (11 números), sem precisar clicar
$("fc").addEventListener("input", () => {
  if(soNum($("fc").value).length === 11) buscarFicha();
});

// Cliques dentro da tabela de exercícios (Editar / Remover).
// Usamos UM único "ouvinte" na tabela inteira, que descobre qual botão foi clicado.
$("ex").onclick = e => {
  const lista = fichas[fichaCpf] || [];

  // Clicou em "Remover": tira o exercício da lista
  if(e.target.dataset.r !== undefined){
    lista.splice(+e.target.dataset.r, 1);
    renderFicha();
    salvar();
    toast("Exercício removido.");
  }

  // Clicou em "Editar": tira da lista e joga os dados de volta no formulário abaixo
  if(e.target.dataset.e !== undefined){
    const x = lista.splice(+e.target.dataset.e, 1)[0];
    $("en").value = x.n; $("es").value = x.s; $("er").value = x.r; $("ed").value = x.d;
    $("en").focus();
    renderFicha();
    salvar();
    toast("Altere os dados e clique em Adicionar.");
  }
};

// Valida e adiciona o exercício. É usada pelo botão "Adicionar" e pela tecla Enter.
function adicionar(){
  const n = $("en").value.trim();
  const s = +$("es").value;     // o "+" transforma texto em número
  const r = +$("er").value;

  // Mostra o erro em vermelho embaixo do formulário.
  // Se essa linha não existir no index.html, usa o aviso do canto da tela (toast),
  // assim a função nunca trava por causa disso.
  const erro = msg => {
    const el = $("aerr");
    if(el) el.textContent = msg;
    else if(msg) toast(msg);
  };

  // Garante que o aluno do campo CPF é o mesmo da ficha que está aberta
  if($("fc").value.trim() && !buscarFicha()) return erro("CPF não encontrado. Confira o CPF do aluno.");
  if(!alunos.some(a => a.cpf === fichaCpf)) return erro("Busque um aluno pelo CPF antes de adicionar.");

  if(!n)            return erro("Informe o nome do exercício.");
  if(!s || s > 99)  return erro("Séries: informe de 1 a 99.");
  if(!r || r > 999) return erro("Repetições: informe de 1 a 999.");

  // 1) coloca o exercício na lista
  (fichas[fichaCpf] = fichas[fichaCpf] || []).push({ n, s, r, d:$("ed").value });

  // 2) redesenha a tabela e grava ANTES de qualquer outra coisa
  renderFicha();
  salvar();

  // 3) por último, limpa os campos e avisa
  ["en","es","er"].forEach(id => $(id).value = "");
  erro("");
  toast("Exercício adicionado.");
  $("en").focus();
}

$("add").onclick = adicionar;

// Apertar Enter em qualquer um dos 3 campos também adiciona
["en","es","er"].forEach(id => {
  $(id).onkeydown = e => { if(e.key === "Enter") adicionar(); };
});

// Botão "Salvar": os dados já são guardados a cada mudança, então só confirmamos.
// Num sistema real, aqui você enviaria a ficha para um servidor.
$("salvar").onclick = () => { salvar(); toast("Ficha de treino salva."); };


/* tela 3 - financeiro
   Lê a mesma lista de alunos. Aparece na tabela todo aluno ativo
   cujo vencimento é hoje ou já passou. */

// Alunos com mensalidade em aberto (vence hoje ou já venceu), do mais antigo para o mais novo
function mensalidadesAbertas(){
  const hoje = hojeISO();
  return alunos
    .filter(a => a.ativo && a.venc <= hoje)
    .sort((x, y) => x.venc < y.venc ? -1 : 1);
}

// Desenha os 3 indicadores e a tabela
function renderFin(){
  conferirMes();                                          // virou o mês? zera o "Recebido no mês"

  const hoje = hojeISO();
  const abertas   = mensalidadesAbertas();
  const atrasadas = abertas.filter(a => a.venc < hoje);   // atrasadas de verdade (venceram antes de hoje)

  $("k1").textContent = atrasadas.length;                                              // quantas em atraso
  $("k2").textContent = brl(atrasadas.reduce((t, a) => t + (PRECO[a.plano] || 0), 0)); // soma dos valores em atraso
  $("k3").textContent = brl(recebido);                                                 // recebido neste mês

  $("atr").innerHTML =
    abertas.map(a => {
      const dias = diasEntre(a.venc, hoje);   // quantos dias de atraso
      const etiqueta = dias > 0
        ? `<span class="badge bad">${dias} ${dias === 1 ? "dia" : "dias"}</span>`
        : `<span class="badge" style="background:var(--head);color:var(--mut)">Vence hoje</span>`;
      return `
        <tr>
          <td>${esc(a.nome)}</td><td>${esc(a.cpf)}</td><td>${a.plano}</td>
          <td>${brData(a.venc)}</td><td>${brl(PRECO[a.plano] || 0)}</td>
          <td>${etiqueta}</td>
          <td><button class="pri" data-p="${esc(a.cpf)}">Registrar pagamento</button></td>
        </tr>`;
    }).join("")
    || `<tr><td colspan="7">Nenhuma mensalidade em aberto.</td></tr>`;
}

// Clicou em "Registrar pagamento": soma ao "recebido" e empurra o vencimento do aluno para frente
$("atr").onclick = e => {
  const cpf = e.target.dataset.p;
  if(cpf === undefined) return;                  // clicou em outra coisa? ignora

  const aluno = alunos.find(a => a.cpf === cpf);
  if(!aluno) return;

  conferirMes();                                                  // garante que o recebido é deste mês
  recebido += PRECO[aluno.plano] || 0;                            // dinheiro que entrou
  aluno.venc = somarMeses(aluno.venc, MESES[aluno.plano] || 1);   // próximo vencimento (+1, +3 ou +12 meses)

  renderFin();
  renderPerfil();                                                 // o perfil também mostra o vencimento
  salvar();
  toast("Pagamento registrado.");
};


/* desenhar tudo - chama as 3 funções de desenho
   é chamada depois do login e sempre que você troca de tela. */
function render(){
  renderPerfil();
  renderFicha();
  renderFin();
}


/* ao abrir a página: recupera o que estava guardado e volta ao ponto onde parou */
carregar();
$("fc").value = maskCpf(fichaCpf);          // mostra no campo o CPF da ficha que estava aberta
if(logado){
  $("login").classList.add("hidden");       // já estava logado: pula o login
  $("app").classList.remove("hidden");
  mostrarTela(tela);                        // volta na mesma tela de antes
  render();
}