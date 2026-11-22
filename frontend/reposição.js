const botaoCronometro = document.getElementById('botaoCronometro')
const botaoIniciarReposicao = document.getElementById('botaoIniciarReposicao')
const painelReposicao = document.getElementById('painelReposicao')

const nomeResponsavel = document.getElementById('nomeResponsavel')
const inicioReposicao = document.getElementById('inicioReposicao')
const fimReposicao = document.getElementById('fimReposicao')
const tempoReposicao = document.getElementById('tempoReposicao')

let reposicaoAtual = undefined

botaoCronometro.addEventListener('click', () => {
    if (painelReposicao.hidden === true) {
        painelReposicao.hidden = false
    } else {
        painelReposicao.hidden = true
    }
})

async function getReposicao() {
    try {
        const resposta = await fetch(`${API_URL}/reposicao/atual`)

        if (!resposta.ok) {
            throw new Error('Erro ao consultar reposição')
        }

        return resposta.json()
    } catch (error) {
        console.log(error)
        return undefined
    }
}

async function postReposicao(nome) {
    try {
        const resposta = await fetch(`${API_URL}/reposicao/iniciar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nome: nome
            })
        })

        if (!resposta.ok) {
            return null
        } else {
            return await resposta.json()
        }
    } catch (error) {
        console.log(error)
        return null
    }
}

async function putReposicao() {
    try {
        const resposta = await fetch(`${API_URL}/reposicao/encerrar`, {
            method: 'PUT'
        })

        if (!resposta.ok) {
            return null
        } else {
            return resposta.json()
        }
    } catch (error) {
        console.log(error)
        return null
    }
}

function validarNomeFuncionario() {
    const nomeFuncionario = document.getElementById('nomeFuncionario').value.trim()

    if (nomeFuncionario === '') {
        alert('Nome é obrigatório!')
        return null
    } else {
        return nomeFuncionario
    }
}

async function iniciarReposicao() {
    const nome = validarNomeFuncionario()

    if (nome === null) {
        return
    }

    const resposta = await postReposicao(nome)

    if (resposta === null) {
        alert('Erro ao iniciar')
        return
    }

    atualizarPainel(resposta)
}

function atualizarPainel(reposicao) {
    reposicaoAtual = reposicao

    if (reposicao === null) {
        botaoIniciarReposicao.textContent = 'Iniciar Reposição'

        nomeResponsavel.textContent = ''
        inicioReposicao.textContent = ''
        tempoReposicao.textContent = ''
        fimReposicao.textContent = ''
    } else if (reposicao.fim == null) {
        const inicio = new Date(reposicao.inicio)
        botaoIniciarReposicao.textContent = 'Encerrar Reposição'

        nomeResponsavel.textContent = reposicao.nome
        inicioReposicao.textContent = inicio.toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo' })
        tempoReposicao.textContent = ''
        fimReposicao.textContent = ''
    } else {
        reposicaoAtual = null

        const inicio = new Date(reposicao.inicio)
        const fim = new Date(reposicao.fim)

        botaoIniciarReposicao.textContent = 'Iniciar Reposição'

        const minutosTotais = Math.floor((fim - inicio) / 60000)
        const horas = Math.floor(minutosTotais / 60)
        const minutos = minutosTotais % 60

        nomeResponsavel.textContent = reposicao.nome
        inicioReposicao.textContent = inicio.toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo' })
        fimReposicao.textContent = fim.toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo' })
        tempoReposicao.textContent = `${horas}h ${minutos}min`
    }
}

async function temReposicao() {
    try {
        const resposta = await getReposicao()

        if (resposta === undefined) {
            return
        }

        atualizarPainel(resposta)

    } catch (error) {
        console.log(error)
    }
}

async function encerrarReposicao() {
    const resposta = await putReposicao()

    if (resposta === null) {
        return
    }

    atualizarPainel(resposta)
}

botaoIniciarReposicao.addEventListener('click', async () => {
    if (reposicaoAtual === null) {
        await iniciarReposicao()
    } else {
        await encerrarReposicao()
    }
})

temReposicao()