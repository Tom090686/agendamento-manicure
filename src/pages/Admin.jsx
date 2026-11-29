import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { dataISO, HORARIOS } from '../utils'

export default function Admin() {
  const [logado, setLogado] = useState(false)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(null)

  const [agendamentos, setAgendamentos] = useState([])
  const [servicos, setServicos] = useState([])
  const [bloqueios, setBloqueios] = useState([])
  const [config, setConfig] = useState(null)

  const [novoNome, setNovoNome] = useState('')
  const [novoPreco, setNovoPreco] = useState('')
  const [novoDesc, setNovoDesc] = useState('')
  const [diaBloqueio, setDiaBloqueio] = useState(dataISO(new Date()))

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setLogado(true)
    })
  }, [])

  useEffect(() => {
    if (logado) carregar()
  }, [logado])

  async function carregar() {
    const [a, s, b, c] = await Promise.all([
      supabase.from('agendamentos').select('*').order('data').order('hora'),
      supabase.from('servicos').select('*').order('nome'),
      supabase.from('bloqueios').select('*').order('data'),
      supabase.from('config').select('*').limit(1).maybeSingle(),
    ])
    setAgendamentos(a.data || [])
    setServicos(s.data || [])
    setBloqueios(b.data || [])
    setConfig(c.data)
  }

  async function entrar(e) {
    e.preventDefault()
    setErro(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
    if (error) setErro('E-mail ou senha incorretos.')
    else setLogado(true)
  }

  async function sair() {
    await supabase.auth.signOut()
    setLogado(false)
  }

  async function addServico(e) {
    e.preventDefault()
    if (!novoNome || !novoPreco) return
    await supabase.from('servicos').insert({
      nome: novoNome,
      preco: parseFloat(novoPreco.replace(',', '.')),
      descricao: novoDesc || null,
    })
    setNovoNome(''); setNovoPreco(''); setNovoDesc('')
    carregar()
  }

  async function delServico(id) {
    if (!confirm('Remover este serviço?')) return
    await supabase.from('servicos').delete().eq('id', id)
    carregar()
  }

  async function cancelar(id) {
    await supabase.from('agendamentos').update({ status: 'cancelado' }).eq('id', id)
    carregar()
  }

  async function confirmarAg(id) {
    await supabase.from('agendamentos').update({ status: 'confirmado' }).eq('id', id)
    carregar()
  }

  async function bloquear() {
    await supabase.from('bloqueios').insert({ data: diaBloqueio })
    carregar()
  }

  async function desbloquear(id) {
    await supabase.from('bloqueios').delete().eq('id', id)
    carregar()
  }

  async function salvarConfig(e) {
    e.preventDefault()
    const dados = {
      nome: config.nome || '',
      whatsapp: config.whatsapp || '',
    }
    if (config.id) {
      await supabase.from('config').update(dados).eq('id', config.id)
    } else {
      await supabase.from('config').insert(dados)
    }
    carregar()
  }

  if (!logado) {
    return (
      <div className="container">
        <h1>🔐 Painel</h1>
        <p className="sub">Entre para gerenciar seus agendamentos.</p>
        <form onSubmit={entrar}>
          <input placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
          {erro && <p className="erro">{erro}</p>}
          <button className="btn">Entrar</button>
        </form>
      </div>
    )
  }

  const hoje = dataISO(new Date())
  const proximos = agendamentos.filter((a) => a.data >= hoje)

  return (
    <div className="container">
      <h1>💅 Painel</h1>
      <button className="btn secundario mini" onClick={sair}>Sair</button>

      <h2 style={{ marginTop: 24 }}>📅 Próximos agendamentos</h2>
      {proximos.length === 0 && <p className="sub">Nenhum agendamento ainda.</p>}
      {proximos.map((a) => (
        <div key={a.id} className="card" style={{ opacity: a.status === 'cancelado' ? 0.5 : 1 }}>
          <div className="admin-linha">
            <div>
              <strong>{a.nome}</strong> <span className="tag">{a.status}</span>
              <div className="sub" style={{ margin: 0 }}>
                {a.data} às {a.hora} — {a.servico_nome} (R$ {Number(a.preco).toFixed(2)})
                {a.telefone ? ` — ${a.telefone}` : ''}
              </div>
            </div>
            <div>
              {a.status !== 'cancelado' && (
                <>
                  <button className="btn secundario mini" onClick={() => confirmarAg(a.id)}>Confirmar</button>{' '}
                  <button className="btn secundario mini" onClick={() => cancelar(a.id)}>Cancelar</button>
                </>
              )}
            </div>
          </div>
        </div>
      ))}

      <h2>✂️ Serviços</h2>
      {servicos.map((s) => (
        <div key={s.id} className="card admin-linha">
          <div>
            <strong>{s.nome}</strong>
            <span className="preco">R$ {Number(s.preco).toFixed(2)}</span>
            {s.descricao && <div className="sub" style={{ margin: 0 }}>{s.descricao}</div>}
          </div>
          <button className="btn secundario mini" onClick={() => delServico(s.id)}>Remover</button>
        </div>
      ))}
      <form onSubmit={addServico} className="card">
        <input placeholder="Nome do serviço" value={novoNome} onChange={(e) => setNovoNome(e.target.value)} />
        <input placeholder="Preço (ex: 35.00)" value={novoPreco} onChange={(e) => setNovoPreco(e.target.value)} />
        <input placeholder="Descrição (opcional)" value={novoDesc} onChange={(e) => setNovoDesc(e.target.value)} />
        <button className="btn">+ Adicionar serviço</button>
      </form>

      <h2>🚫 Bloquear dias (folga)</h2>
      <div className="card">
        <input type="date" value={diaBloqueio} onChange={(e) => setDiaBloqueio(e.target.value)} />
        <button className="btn mini" onClick={bloquear}>Bloquear dia</button>
        {bloqueios.map((b) => (
          <div key={b.id} className="admin-linha" style={{ marginTop: 8 }}>
            <span>🚫 {b.data}</span>
            <button className="btn secundario mini" onClick={() => desbloquear(b.id)}>Liberar</button>
          </div>
        ))}
      </div>

      <h2>⚙️ Configurações</h2>
      <form onSubmit={salvarConfig} className="card">
        <input
          placeholder="Seu nome (exibido no topo)"
          value={config?.nome || ''}
          onChange={(e) => setConfig({ ...config, nome: e.target.value })}
        />
        <input
          placeholder="Seu WhatsApp com DDI (ex: 5511999999999)"
          value={config?.whatsapp || ''}
          onChange={(e) => setConfig({ ...config, whatsapp: e.target.value })}
        />
        <button className="btn">Salvar</button>
      </form>

      <p className="sub" style={{ marginTop: 32 }}>
        Horários oferecidos: {HORARIOS[0]} às {HORARIOS[HORARIOS.length - 1]} (edite em src/utils.js)
      </p>
    </div>
  )
}
