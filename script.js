// --- Funções para integração com backend (db.json via API) ---
async function getAlunosAPI() {
  try {
    const res = await fetch("http://localhost:3000/api/alunos")
    if (!res.ok) {
      console.warn("API alunos indisponível, usando localStorage.")
      return getAlunosLocal()
    }
    return await res.json()
  } catch (err) {
    console.warn("Erro ao buscar alunos da API, usando localStorage.", err)
    return getAlunosLocal()
  }
}

async function addAlunoAPI(aluno) {
  try {
    const res = await fetch("http://localhost:3000/api/alunos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(aluno),
    })
    if (!res.ok) {
      console.warn("API alunos indisponível, salvando no localStorage.")
      addAlunoLocal(aluno)
      return aluno // Simula o retorno da API
    }
    return await res.json()
  } catch (err) {
    console.warn("Erro ao adicionar aluno via API, salvando no localStorage.", err)
    addAlunoLocal(aluno)
    return aluno // Simula o retorno da API
  }
}

async function getHistoricoAPI(idx) {
  try {
    const res = await fetch(`http://localhost:3000/api/historico/${idx}`)
    if (!res.ok) {
      console.warn("API histórico indisponível, usando localStorage.")
      return getHistoricoLocal(idx)
    }
    return await res.json()
  } catch (err) {
    console.warn("Erro ao buscar histórico da API, usando localStorage.", err)
    return getHistoricoLocal(idx)
  }
}

async function addHistoricoAPI(idx, comentario) {
  try {
    const res = await fetch(`http://localhost:3000/api/historico/${idx}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ comentario }),
    })
    if (!res.ok) {
      console.warn("API histórico indisponível, salvando no localStorage.")
      addHistoricoLocal(idx, comentario)
      return { comentario } // Simula o retorno da API
    }
    return await res.json()
  } catch (err) {
    console.warn("Erro ao adicionar histórico via API, salvando no localStorage.", err)
    addHistoricoLocal(idx, comentario)
    return { comentario } // Simula o retorno da API
  }
}

// --- Funções para persistência no localStorage (fallback) ---
function getAlunosLocal() {
  return JSON.parse(localStorage.getItem("alunos") || "[]")
}

function setAlunosLocal(alunos) {
  localStorage.setItem("alunos", JSON.stringify(alunos))
}

function addAlunoLocal(aluno) {
  const alunos = getAlunosLocal()
  alunos.push(aluno)
  setAlunosLocal(alunos)
}

function getHistoricoLocal(idx) {
  const historicos = JSON.parse(localStorage.getItem("historicos") || "{}")
  return historicos[idx] || []
}

function setHistoricoLocal(idx, historico) {
  const historicos = JSON.parse(localStorage.getItem("historicos") || "{}")
  historicos[idx] = historico
  localStorage.setItem("historicos", JSON.stringify(historicos))
}

function addHistoricoLocal(idx, comentario) {
  const historico = getHistoricoLocal(idx)
  historico.push(comentario)
  setHistoricoLocal(idx, historico)
}

// Import Bootstrap
const bootstrap = window.bootstrap

async function gerarCodigoAluno() {
  // Gera um código único: AAA-9999 (exemplo), checando se já existe
  const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  let codigo
  let existe = true
  const alunos = await getAlunosAPI()
  while (existe) {
    codigo = ""
    for (let i = 0; i < 3; i++) codigo += letras[Math.floor(Math.random() * letras.length)]
    codigo += "-"
    codigo += Math.floor(1000 + Math.random() * 9000)
    existe = alunos.some((a) => (a.codigo || "").toUpperCase() === codigo)
  }
  return codigo
}

document.getElementById("cadastro-form").addEventListener("submit", async function (e) {
  e.preventDefault()
  if (!isLoggedIn()) {
    alert("Você precisa estar logado para cadastrar um aluno.")
    return
  }
  const aluno = {
    nome: document.getElementById("nome").value.trim(),
    nomeMae: document.getElementById("nomeMae").value.trim(),
    nomePai: document.getElementById("nomePai").value.trim(),
    dataNascimento: document.getElementById("dataNascimento").value,
    sexo: document.getElementById("sexo").value,
    escola: document.getElementById("escola").value.trim(),
    serie: document.getElementById("serie").value.trim(),
    deficiencia: document.getElementById("deficiencia").value,
    faixaSalarial: document.getElementById("faixaSalarial").value,
    observacoes: document.getElementById("observacoes").value.trim(),
    codigo: await gerarCodigoAluno(),
    endereco: document.getElementById("endereco").value.trim(),
    telefone: document.getElementById("telefone").value.trim(),
    email: document.getElementById("email").value.trim(),
    esportes: Array.from(document.querySelectorAll('input[name="esportes"]:checked')).map((el) => el.value),
  }
  await addAlunoAPI(aluno)
  this.reset()
  renderTabela()
  // Melhoria 1: Confirmação visual
  const div = document.createElement("div")
  div.className = "alert alert-success mt-3"
  div.textContent = "Aluno cadastrado com sucesso!"
  this.parentNode.insertBefore(div, this.nextSibling)
  setTimeout(() => div.remove(), 2500)
})
// Melhoria 4: Mostrar usuário logado e botão de logout mais visível (sem duplicar)

// Função para garantir exibição do usuário logado no topo de todas as páginas
function exibirUsuarioLogado() {
  let userDiv = document.getElementById("user-info")
  if (!userDiv) {
    // Cria o elemento se não existir
    userDiv = document.createElement("div")
    userDiv.id = "user-info"
    userDiv.style =
      "position:fixed;top:0;right:0;z-index:9999;padding:8px 16px;background:#fff;border-bottom-left-radius:8px;box-shadow:0 2px 8px #0001;"
    document.body.appendChild(userDiv)
  }
  if (isLoggedIn()) {
    const user = localStorage.getItem("usuarioLogado")
    userDiv.innerHTML = `<span class='fw-bold text-primary'>Usuário: ${user}</span> <button class='btn btn-outline-danger btn-sm ms-2' onclick='logout()'>Sair</button>`
    userDiv.style.display = ""
  } else {
    userDiv.style.display = "none"
  }
}

window.addEventListener("DOMContentLoaded", () => {
  exibirUsuarioLogado()
  const mainView = document.getElementById("main-view")
  const detalheView = document.getElementById("detalhe-view")
  // Se não estiver logado, mostra só o modal de login
  if (!isLoggedIn()) {
    if (mainView) mainView.style.display = "none"
    if (detalheView) detalheView.style.display = "none"
    // Abre modal de login automaticamente
    setTimeout(() => {
      if (typeof loginModal !== "undefined") loginModal.show()
      else if (document.getElementById("login-btn")) document.getElementById("login-btn").click()
    }, 200)
  } else {
    if (mainView) mainView.style.display = ""
    if (detalheView) detalheView.style.display = ""
    renderTabela()
  }
})

async function renderTabela() {
  const alunos = await getAlunosAPI()
  const tbody = document.getElementById("alunos-tbody")
  tbody.innerHTML = ""
  alunos.forEach((aluno, idx) => {
    const tr = document.createElement("tr")
    tr.innerHTML = `
            <td>${aluno.codigo || "N/A"}</td>
            <td>${aluno.nome}</td>
            <td>${aluno.sexo}</td>
            <td>${aluno.escola}</td>
            <td>${aluno.serie}</td>
            <td>${aluno.telefone || "N/A"}</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="mostrarDetalhe(${idx})">Detalhes</button>
                <button class="btn btn-secondary btn-sm" onclick="mostrarFichaAluno(${idx})">Ficha</button>
            </td>
        `
    tbody.appendChild(tr)
  })
}

async function mostrarDetalhe(idx) {
  const alunos = await getAlunosAPI()
  const aluno = alunos[idx]
  document.getElementById("main-view").classList.add("d-none")
  document.getElementById("detalhe-view").classList.remove("d-none")
  const info = document.getElementById("detalhe-info")
  info.innerHTML = `
        <dt class="col-5">Nome</dt><dd class="col-7">${aluno.nome}</dd>
        <dt class="col-5">Nome da Mãe</dt><dd class="col-7">${aluno.nomeMae}</dd>
        <dt class="col-5">Nome do Pai</dt><dd class="col-7">${aluno.nomePai}</dd>
        <dt class="col-5">Data de Nascimento</dt><dd class="col-7">${aluno.dataNascimento}</dd>
        <dt class="col-5">Sexo</dt><dd class="col-7">${aluno.sexo}</dd>
        <dt class="col-5">Escola</dt><dd class="col-7">${aluno.escola}</dd>
        <dt class="col-5">Série</dt><dd class="col-7">${aluno.serie}</dd>
        <dt class="col-5">Deficiência</dt><dd class="col-7">${aluno.deficiencia}</dd>
        <dt class="col-5">Faixa Salarial</dt><dd class="col-7">${aluno.faixaSalarial}</dd>
        <dt class="col-5">Observações</dt><dd class="col-7">${aluno.observacoes}</dd>
        <dt class="col-5">Código do Aluno</dt><dd class="col-7">${aluno.codigo || "N/A"}</dd>
        <dt class="col-5">Endereço</dt><dd class="col-7">${aluno.endereco || "N/A"}</dd>
        <dt class="col-5">Telefone</dt><dd class="col-7">${aluno.telefone || "N/A"}</dd>
        <dt class="col-5">Email</dt><dd class="col-7">${aluno.email || "N/A"}</dd>
        <dt class="col-5">Esportes</dt><dd class="col-7">${aluno.esportes ? aluno.esportes.join(", ") : "Nenhum"}</dd>
    `
  renderHistorico(idx)
  document.getElementById("historico-form").onsubmit = (ev) => {
    ev.preventDefault()
    adicionarHistorico(idx)
  }
  document.getElementById("voltar-btn").onclick = () => {
    document.getElementById("detalhe-view").classList.add("d-none")
    document.getElementById("main-view").classList.remove("d-none")
  }
}

async function mostrarFichaAluno(idx) {
  const alunos = await getAlunosAPI()
  const aluno = alunos[idx]
  const fichaHTML = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Ficha do Aluno</title>
            <link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css">
            <style>
                body { font-family: Arial, sans-serif; }
                .ficha { width: 80%; margin: 20px auto; border: 1px solid #ccc; padding: 20px; }
                .ficha h2 { text-align: center; margin-bottom: 20px; }
                .ficha dt { font-weight: bold; }
                .ficha dd { margin-bottom: 10px; }
            </style>
        </head>
        <body>
            <div class="ficha">
                <h2 class="text-center">Ficha do Aluno</h2>
                <dl class="row">
                    <dt class="col-sm-4">Código do Aluno</dt><dd class="col-sm-8">${aluno.codigo || "N/A"}</dd>
                    <dt class="col-sm-4">Nome</dt><dd class="col-sm-8">${aluno.nome}</dd>
                    <dt class="col-sm-4">Nome da Mãe</dt><dd class="col-sm-8">${aluno.nomeMae}</dd>
                    <dt class="col-sm-4">Nome do Pai</dt><dd class="col-sm-8">${aluno.nomePai}</dd>
                    <dt class="col-sm-4">Data de Nascimento</dt><dd class="col-sm-8">${aluno.dataNascimento}</dd>
                    <dt class="col-sm-4">Sexo</dt><dd class="col-sm-8">${aluno.sexo}</dd>
                    <dt class="col-sm-4">Escola</dt><dd class="col-sm-8">${aluno.escola}</dd>
                    <dt class="col-sm-4">Série</dt><dd class="col-sm-8">${aluno.serie}</dd>
                    <dt class="col-sm-4">Deficiência</dt><dd class="col-sm-8">${aluno.deficiencia}</dd>
                    <dt class="col-sm-4">Faixa Salarial</dt><dd class="col-sm-8">${aluno.faixaSalarial}</dd>
                    <dt class="col-sm-4">Observações</dt><dd class="col-sm-8">${aluno.observacoes}</dd>
                    <dt class="col-sm-4">Endereço</dt><dd class="col-sm-8">${aluno.endereco || "N/A"}</dd>
                    <dt class="col-sm-4">Telefone</dt><dd class="col-sm-8">${aluno.telefone || "N/A"}</dd>
                    <dt class="col-sm-4">Email</dt><dd class="col-sm-8">${aluno.email || "N/A"}</dd>
                    <dt class="col-sm-4">Esportes</dt><dd class="col-sm-8">${aluno.esportes ? aluno.esportes.join(", ") : "Nenhum"}</dd>
                </dl>
            </div>
        </body>
        </html>
    `

  const janela = window.open("", "_blank")
  janela.document.write(fichaHTML)
  janela.document.close()
  janela.focus()
}

async function renderHistorico(idx) {
  const historico = await getHistoricoAPI(idx)
  const lista = document.getElementById("historico-list")
  lista.innerHTML = ""
  ;(historico || []).forEach((item) => {
    const li = document.createElement("li")
    li.className = "list-group-item"
    li.textContent = item
    lista.appendChild(li)
  })
}

async function adicionarHistorico(idx) {
  const input = document.getElementById("novo-historico")
  const texto = input.value.trim()
  if (!texto) return
  await addHistoricoAPI(idx, texto)
  input.value = ""
  renderHistorico(idx)
}

// --- Login e Registro ---
const loginBtn = document.getElementById("login-btn")
const registerBtn = document.getElementById("register-btn")
const loginModal = new bootstrap.Modal(document.getElementById("loginModal"))
const registerModal = new bootstrap.Modal(document.getElementById("registerModal"))

function isLoggedIn() {
  return !!localStorage.getItem("usuarioLogado")
}

function setLoggedIn(username) {
  localStorage.setItem("usuarioLogado", username)
}

function logout() {
  localStorage.removeItem("usuarioLogado")
  exibirUsuarioLogado()
  window.location.reload()
}

function checkAuthOrRedirect() {
  if (!isLoggedIn()) {
    window.location.href = "acesso-negado.html"
  }
}

// Removido o redirecionamento de acesso negado

loginBtn.addEventListener("click", () => {
  document.getElementById("login-error").classList.add("d-none")
  document.getElementById("login-form").reset()
  loginModal.show()
  window.location.hash = "login"
})
registerBtn.addEventListener("click", () => {
  document.getElementById("register-error").classList.add("d-none")
  document.getElementById("register-form").reset()
  registerModal.show()
  window.location.hash = "register"
})

// Fechar modais limpa o hash
document.getElementById("loginModal").addEventListener("hidden.bs.modal", () => {
  if (window.location.hash === "#login") window.location.hash = ""
})
document.getElementById("registerModal").addEventListener("hidden.bs.modal", () => {
  if (window.location.hash === "#register") window.location.hash = ""
})

// Abrir modal correto se hash for #login ou #register
window.addEventListener("DOMContentLoaded", () => {
  if (window.location.hash === "#login") loginBtn.click()
  if (window.location.hash === "#register") registerBtn.click()
})

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault()
  const username = document.getElementById("login-username").value.trim()
  const password = document.getElementById("login-password").value
  const errorDiv = document.getElementById("login-error")
  errorDiv.classList.add("d-none")
  try {
    const res = await fetch("http://localhost:3000/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    })
    const data = await res.json()
    if (res.ok) {
      setLoggedIn(username)
      exibirUsuarioLogado()
      loginModal.hide()
      setTimeout(() => {
        window.location.hash = ""
        window.location.reload()
      }, 300)
    } else {
      errorDiv.textContent = data.error || "Erro ao fazer login."
      errorDiv.classList.remove("d-none")
    }
  } catch (err) {
    errorDiv.textContent = "Erro de conexão com o servidor."
    errorDiv.classList.remove("d-none")
  }
})

document.getElementById("register-form").addEventListener("submit", async (e) => {
  e.preventDefault()
  const username = document.getElementById("register-username").value.trim()
  const password = document.getElementById("register-password").value
  const errorDiv = document.getElementById("register-error")
  errorDiv.classList.add("d-none")
  try {
    const res = await fetch("http://localhost:3000/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    })
    const data = await res.json()
    if (res.ok) {
      registerModal.hide()
      setTimeout(() => {
        alert("Usuário registrado com sucesso! Faça login para continuar.")
        window.location.hash = "login"
        loginBtn.click()
      }, 300)
    } else {
      errorDiv.textContent = data.error || "Erro ao registrar."
      errorDiv.classList.remove("d-none")
    }
  } catch (err) {
    errorDiv.textContent = "Erro de conexão com o servidor."
    errorDiv.classList.remove("d-none")
  }
})

// Inicialização
renderTabela()
