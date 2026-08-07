import { useRef } from 'react'

export default function FichaModal({ ficha, tipo, onClose, checklistItens = [] }) {
  const printRef = useRef(null)

  function imprimir() {
    const conteudo = printRef.current.innerHTML
    const janela = window.open('', '_blank')
    janela.document.write(`
      <!DOCTYPE html><html><head>
      <meta charset="UTF-8">
      <title>Ficha ${ficha.doc_id}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; color: #1a1a1a; background: white; }
        .ficha { border: 3px double #1a1a1a; padding: 24px; max-width: 800px; margin: 0 auto; }
        .header { display: flex; justify-content: space-between; border-bottom: 1px solid #ccc; padding-bottom: 16px; margin-bottom: 16px; }
        .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
        .label { font-size: 10px; font-weight: bold; text-transform: uppercase; color: #666; display: block; margin-bottom: 2px; }
        .value { font-weight: bold; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th { background: #f5f5f5; padding: 8px; text-align: left; font-weight: bold; border-bottom: 1px solid #ccc; }
        td { padding: 8px; border-bottom: 1px solid #eee; }
        .sig-box { border: 1px solid #ccc; border-radius: 8px; padding: 12px; text-align: center; background: #f9f9f9; }
        .chancela { font-size: 9px; font-family: monospace; color: #999; margin-top: 4px; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 10px; font-weight: bold; border: 1px solid; }
        .badge-danger { background: #fff5f5; color: #c53030; border-color: #feb2b2; }
        .bottom { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; border-top: 1px solid #ccc; padding-top: 16px; margin-top: 16px; align-items: center; }
        @media print { body { padding: 0; } }
      </style>
      </head><body>${conteudo}</body></html>
    `)
    janela.document.close()
    janela.focus()
    setTimeout(() => { janela.print(); janela.close() }, 500)
  }

  const overlay = { position: 'fixed', inset: 0, background: 'rgba(2,6,23,0.85)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, overflowY: 'auto' }
  const box = { background: 'white', color: '#1a1a1a', width: '100%', maxWidth: 780, borderRadius: 16, padding: 32, maxHeight: '90vh', overflowY: 'auto', fontFamily: 'Arial, sans-serif' }

  function renderEPI() {
    return (
      <div className="ficha">
        <div className="header">
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>Ficha de Fornecimento de EPI</h1>
            <p style={{ fontSize: 12, color: '#666', margin: '4px 0 0' }}>Controle de Segurança do Trabalho — NR-06</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ background: '#1a1a1a', color: 'white', padding: '4px 12px', borderRadius: 6, fontSize: 12, fontWeight: 'bold', display: 'block', marginBottom: 4 }}>CÓD: {ficha.doc_id}</span>
            <span style={{ fontSize: 11, color: '#666' }}>{new Date(ficha.created_at).toLocaleString('pt-BR')}</span>
          </div>
        </div>

        <div className="grid2">
          <div>
            <span className="label">Empregador</span>
            <span className="value">{ficha.empregador_nome || <em style={{ color: '#aaa', fontWeight: 'normal' }}>Não informado</em>}</span>
            {ficha.empregador_cnpj && <span style={{ fontSize: 12, color: '#666', display: 'block' }}>CNPJ: {ficha.empregador_cnpj}</span>}
            {ficha.empregador_endereco && <span style={{ fontSize: 12, color: '#666', display: 'block' }}>{ficha.empregador_endereco}</span>}
          </div>
          <div>
            <span className="label">Colaborador Recebedor</span>
            <span className="value">{ficha.colaboradores?.nome}</span>
          </div>
        </div>

        <p style={{ fontSize: 13, color: '#444', lineHeight: 1.6, marginBottom: 16 }}>
          <strong>Termo de Compromisso:</strong> Recebi do meu empregador, de forma gratuita, os Equipamentos de Proteção Individual listados abaixo, de acordo com as exigências da <strong>NR-6 do Ministério do Trabalho</strong>. Comprometo-me a usá-los estritamente para o desempenho das minhas atribuições funcionais.
        </p>

        <div style={{ marginBottom: 16 }}>
          <span className="label" style={{ marginBottom: 8 }}>EPIs Fornecidos</span>
          <table>
            <thead><tr><th>Equipamento</th><th>C.A</th><th>Qtde</th></tr></thead>
            <tbody>
              {ficha.epis?.map((e, i) => <tr key={i}><td>{e.nome}</td><td style={{ fontFamily: 'monospace' }}>{e.ca}</td><td>01</td></tr>)}
            </tbody>
          </table>
        </div>

        <div className="bottom">
          <div style={{ fontSize: 13, color: '#555' }}>
            <p><strong>Motivo:</strong> {ficha.motivo}</p>
            <p style={{ fontSize: 11, marginTop: 8, color: '#888' }}>Chancela biométrica em substituição à assinatura física, respaldado pela MP nº 2.200-2.</p>
          </div>
          <div className="sig-box">
            {ficha.assinatura_img && ficha.assinatura_img !== 'PIN' ? <img src={ficha.assinatura_img} alt="Assinatura" style={{ maxHeight: 60, display: 'block', margin: '0 auto 4px' }} /> : <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: 13 }}>Assinado via PIN</div>}
            <span style={{ fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }}>Assinado via {ficha.modo_assinatura || 'PIN'}</span>
            <div className="chancela">{ficha.chancela}</div>
          </div>
        </div>
      </div>
    )
  }

  function renderAPR() {
    return (
      <div className="ficha">
        <div className="header">
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>Análise Preliminar de Risco (APR)</h1>
            <p style={{ fontSize: 12, color: '#666', margin: '4px 0 0' }}>Prevenção & Segurança do Trabalho — NR-01</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ background: '#1a1a1a', color: 'white', padding: '4px 12px', borderRadius: 6, fontSize: 12, fontWeight: 'bold', display: 'block', marginBottom: 4 }}>CÓD: {ficha.doc_id}</span>
            <span style={{ fontSize: 11, color: '#666' }}>{new Date(ficha.created_at).toLocaleString('pt-BR')}</span>
          </div>
        </div>

        {ficha.empregador_nome && (
          <div style={{ marginBottom: 16 }}>
            <span className="label">Empresa</span>
            <span className="value">{ficha.empregador_nome}</span>
            {ficha.empregador_cnpj && <span style={{ fontSize: 12, color: '#666', display: 'block' }}>CNPJ: {ficha.empregador_cnpj}</span>}
          </div>
        )}

        <div className="grid2" style={{ marginBottom: 16 }}>
          <div><span className="label">Atividade</span><span className="value">{ficha.atividade}</span></div>
          <div><span className="label">Setor</span><span className="value">{ficha.setor}</span></div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <span className="label" style={{ marginBottom: 8 }}>Riscos Identificados</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {ficha.riscos?.map(r => <span key={r} className="badge badge-danger">{r}</span>)}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <span className="label">Medidas de Controle</span>
          <div style={{ background: '#f9f9f9', border: '1px solid #eee', borderRadius: 8, padding: 12, fontSize: 13, color: '#444', fontStyle: 'italic' }}>"{ficha.controles}"</div>
        </div>

        <div className="bottom">
          <div style={{ fontSize: 13, color: '#555' }}>
            <p><strong>Responsável Técnico:</strong> {ficha.responsavel}</p>
          </div>
          <div className="sig-box">
            {ficha.assinatura_img && ficha.assinatura_img !== 'PIN' ? <img src={ficha.assinatura_img} alt="Assinatura" style={{ maxHeight: 60, display: 'block', margin: '0 auto 4px' }} /> : <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: 13 }}>Assinado via PIN</div>}
            <span style={{ fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }}>Chancelado via {ficha.modo_assinatura || 'PIN'}</span>
            <div className="chancela">{ficha.chancela}</div>
          </div>
        </div>
      </div>
    )
  }

  function renderPT() {
    return (
      <div className="ficha">
        <div className="header">
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>Permissão de Trabalho (PT)</h1>
            <p style={{ fontSize: 12, color: '#666', margin: '4px 0 0' }}>Autorização para Serviços Críticos — NR-35, NR-33, NR-10</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ background: '#7f1d1d', color: 'white', padding: '4px 12px', borderRadius: 6, fontSize: 12, fontWeight: 'bold', display: 'block', marginBottom: 4 }}>CÓD: {ficha.doc_id}</span>
            <span style={{ fontSize: 11, color: '#666' }}>{new Date(ficha.created_at).toLocaleString('pt-BR')}</span>
          </div>
        </div>

        {ficha.empregador_nome && (
          <div style={{ marginBottom: 16 }}>
            <span className="label">Empresa</span>
            <span className="value">{ficha.empregador_nome}</span>
          </div>
        )}

        <div className="grid2" style={{ marginBottom: 16 }}>
          <div><span className="label">Local / Área</span><span className="value">{ficha.local}</span></div>
          <div><span className="label">Categoria de Risco</span><span className="value" style={{ color: '#c53030' }}>{ficha.categoria}</span></div>
        </div>

        <div className="grid2" style={{ marginBottom: 16 }}>
          <div><span className="label">Executante</span><span className="value">{ficha.executante}</span></div>
          <div><span className="label">Supervisor / Autorizador</span><span className="value">{ficha.autorizador}</span></div>
        </div>

        <div className="bottom">
          <div style={{ fontSize: 13, color: '#555' }}>
            <p><strong>Status:</strong> Liberado para Trabalho Temporário</p>
            <p style={{ fontSize: 11, color: '#888', marginTop: 6 }}>Esta PT é válida para o turno ativo e deve ser reemitida na troca de equipe.</p>
          </div>
          <div className="sig-box">
            {ficha.assinatura_img && ficha.assinatura_img !== 'PIN' ? <img src={ficha.assinatura_img} alt="Assinatura" style={{ maxHeight: 60, display: 'block', margin: '0 auto 4px' }} /> : <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: 13 }}>Assinado via PIN</div>}
            <span style={{ fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }}>Liberado via {ficha.modo_assinatura || 'PIN'}</span>
            <div className="chancela">{ficha.chancela}</div>
          </div>
        </div>
      </div>
    )
  }

  function renderChecklist() {
    const itensNomes = checklistItens.length > 0 ? checklistItens : ['Sistema de Parada de Emergência', 'Sensores de Proteção Físicos', 'Inexistência de Vazamentos']
    const stColor = ficha.status === 'Aprovado' ? '#2f855a' : '#c53030'
    return (
      <div className="ficha">
        <div className="header">
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>Diário de Inspeção de Maquinário</h1>
            <p style={{ fontSize: 12, color: '#666', margin: '4px 0 0' }}>Controle de Equipamentos Operacionais — NR-12</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ background: '#1a1a1a', color: 'white', padding: '4px 12px', borderRadius: 6, fontSize: 12, fontWeight: 'bold', display: 'block', marginBottom: 4 }}>CÓD: {ficha.doc_id}</span>
            <span style={{ fontSize: 11, color: '#666' }}>{new Date(ficha.created_at).toLocaleString('pt-BR')}</span>
          </div>
        </div>

        {ficha.empregador_nome && (
          <div style={{ marginBottom: 16 }}>
            <span className="label">Empresa</span>
            <span className="value">{ficha.empregador_nome}</span>
          </div>
        )}

        <div className="grid2" style={{ marginBottom: 16 }}>
          <div><span className="label">Equipamento</span><span className="value">{ficha.maquina}</span></div>
          <div><span className="label">Operador Responsável</span><span className="value">{ficha.operador}</span></div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <span className="label" style={{ marginBottom: 8 }}>Avaliação dos Itens (NR-12)</span>
          <table>
            <thead><tr><th>Item Inspecionado</th><th>Avaliação</th><th>Situação</th></tr></thead>
            <tbody>
              {itensNomes.map((item, idx) => {
                const v = ficha.itens?.[`item-${idx}`] || 'C'
                return (
                  <tr key={idx}>
                    <td>{idx + 1}. {item}</td>
                    <td>Visual / Física</td>
                    <td style={{ fontWeight: 'bold', color: v === 'C' ? '#2f855a' : '#c53030' }}>{v === 'C' ? 'Conforme' : 'Não Conforme'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="bottom">
          <div style={{ fontSize: 13, color: '#555' }}>
            <p><strong>Status Final:</strong> <span style={{ fontWeight: 'bold', color: stColor }}>{ficha.status?.toUpperCase()}</span></p>
            <p style={{ fontSize: 11, color: '#888', marginTop: 6 }}>Não conformidades resultam em bloqueio operacional do equipamento.</p>
          </div>
          <div className="sig-box">
            {ficha.assinatura_img && ficha.assinatura_img !== 'PIN' ? <img src={ficha.assinatura_img} alt="Assinatura" style={{ maxHeight: 60, display: 'block', margin: '0 auto 4px' }} /> : <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: 13 }}>Assinado via PIN</div>}
            <span style={{ fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }}>Assinado via {ficha.modo_assinatura || 'PIN'}</span>
            <div className="chancela">{ficha.chancela}</div>
          </div>
        </div>
      </div>
    )
  }

  const renders = { epi: renderEPI, apr: renderAPR, pt: renderPT, checklist: renderChecklist }

  return (
    <div style={overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={box}>
        {/* Botões de ação */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginBottom: 20 }}>
          <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #ccc', background: '#f5f5f5', color: '#333', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>
            Fechar
          </button>
          <button onClick={imprimir} style={{ padding: '8px 20px', borderRadius: 8, border: 'none', background: '#1a1a1a', color: 'white', fontWeight: 'bold', cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
            <i className="fa-solid fa-print" /> Imprimir / Salvar PDF
          </button>
        </div>

        {/* Conteúdo da ficha */}
        <div ref={printRef}>
          {renders[tipo]?.()}
        </div>
      </div>
    </div>
  )
}
