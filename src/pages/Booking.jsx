import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { HORARIOS, gerarDias, formatarData, dataISO, DIAS_SEMANA } from '../utils'

export default function Booking() {
  const [config, setConfig] = useState(null)
  const [servicos, setServicos] = useState([])
  const [agendamentos, setAgendamentos] = useState([])
  const [bloqueios, setBloqueios] = useState([])
  const [etapa, setEtapa] = useState(1)

  const [servico, setServico] = useState(null)
  const [diaSel, setDiaSel] = useState(null)
  const [horaSel, setHoraSel] = useState(null)
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [msg, setMsg] = useState(null)
  const [salvo, setSalvo] = useState(false)

  const dias = gerarDias(14)

  useEffect(() => {
    async function carregar() {
      const [c, s, a, b] = await Promise.all([
        supabase.from('config').select('*').limit(1).maybeSingle(),
        supabase.from('servicos').select('*').order('nome'),
        supabase.from('agendamentos').select('*').gte('data', dataISO(new Date())),
        supabase.from('bloqueios').select('*'),
      ])
      setConfig(c.data)
      setServicos(s.data || [])
      setAgendamentos(a.data || [])
      setBloqueios(b.data || [])
    }
    carregar()
  }, [])

  const diaISO = diaSel ? dataISO(diaSel) : null

  function horaOcupada(h) {
    return agendamentos.some(
      (a) => a.data === diaISO && a.hora === h && a.status !== 'cancelado',
    )
  }
  function diaBloqueado(d) {
    return bloqueios.some((b) => b.data === dataISO(d))
  }

  async function confirmar(e) {
    e.preventDefault()
    if (!nome.trim()) return setMsg({ tipo: 'erro', texto: 'Digite seu nome.' })

    const { error } = await supabase.from('agendamentos').insert({
      data: diaISO,
      hora: horaSel,
      nome,
      telefone,
      servico_id: servico.id,
      servico_nome: servico.nome,
      preco: servico.preco,
      status: 'confirmado',
    })
    if (error) {
      setMsg({ tipo: 'erro', texto: 'Não foi possível agendar. Este horário pode ter acabado de ser ocupado.' })
      return
    }

    const texto = encodeURIComponent(
      `Olá${config?.nome ? ' ' + config.nome : ''}! 👋\n` +
        `Gostaria de confirmar meu agendamento:\n\n` +
        `💅 Serviço: ${servico.nome}\n` +
        `📅 Data: ${diaSel.toLocaleDateString('pt-BR')} (${DIAS_SEMANA[diaSel.getDay()]})\n` +
        `⏰ Hora: ${horaSel}\n` +
        `💰 Valor: R$ ${Number(servico.preco).toFixed(2)}\n\n` +
        `Nome: ${nome}`,
    )
    const fone = (config?.whatsapp || '').replace(/\D/g, '')
    window.open(`https://wa.me/${fone}?text=${texto}`, '_blank')

    setSalvo(true)
  }

  if (salvo) {
    return (
      <div className="container">
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <h1>✅ Agendamento feito!</h1>
          <p>
            {servico.nome} — {diaSel.toLocaleDateString('pt-BR')} às {horaSel}
          </p>
          <p className="sub">Se o WhatsApp não abriu, envie uma mensagem para confirmar.</p>
          <a href="/" className="btn secundario">Fazer novo agendamento</a>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>💅 {config?.nome || 'Nail Designer'}</h1>
      <p className="sub">Escolha o serviço, o dia e o horário.</p>

      {etapa >= 1 && (
        <>
          <h2>1. Serviço</h2>
          {servicos.length === 0 && <p className="sub">Nenhum serviço disponível no momento.</p>}
          {servicos.map((s) => (
            <div
              key={s.id}
              className={'card' + (servico?.id === s.id ? ' selecionado' : '')}
              style={{ cursor: 'pointer' }}
              onClick={() => { setServico(s); setEtapa(2); setHoraSel(null) }}
            >
              <strong>{s.nome}</strong>
              <span className="preco">R$ {Number(s.preco).toFixed(2)}</span>
              {s.descricao && <div className="sub" style={{ margin: 0 }}>{s.descricao}</div>}
            </div>
          ))}
        </>
      )}

      {etapa >= 2 && servico && (
        <>
          <h2>2. Dia</h2>
          <div className="dias">
            {dias.map((d) => {
              const iso = dataISO(d)
              const cheio = diaBloqueado(d) || HORARIOS.every((h) => horaOcupada(h))
              return (
                <button
                  key={iso}
                  className={'dia' + (diaISO === iso ? ' ativo' : '')}
                  disabled={cheio}
                  onClick={() => { setDiaSel(d); setHoraSel(null); setEtapa(3) }}
                >
                  {formatarData(d)}
                </button>
              )
            })}
          </div>
        </>
      )}

      {etapa >= 3 && diaSel && (
        <>
          <h2>3. Horário</h2>
          <div className="horarios">
            {HORARIOS.map((h) => (
              <button
                key={h}
                className={'hora' + (horaSel === h ? ' ativo' : '')}
                disabled={horaOcupada(h)}
                onClick={() => { setHoraSel(h); setEtapa(4) }}
              >
                {h}
              </button>
            ))}
          </div>
        </>
      )}

      {etapa >= 4 && horaSel && (
        <>
          <h2>4. Seus dados</h2>
          <div className="card">
            <p>
              <strong>{servico.nome}</strong>
              <span className="preco">R$ {Number(servico.preco).toFixed(2)}</span>
              <br />
              {diaSel.toLocaleDateString('pt-BR')} às {horaSel}
            </p>
            <form onSubmit={confirmar}>
              <input
                placeholder="Seu nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
              <input
                placeholder="Seu WhatsApp (opcional)"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
              />
              {msg?.tipo === 'erro' && <p className="erro">{msg.texto}</p>}
              <button className="btn" type="submit">
                Confirmar agendar e ir para o WhatsApp
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  )
}
