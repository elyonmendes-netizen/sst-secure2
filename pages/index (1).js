import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'
import Head from 'next/head'
import SignatureModal from '../components/SignatureModal'
import FichaModal from '../components/FichaModal'
import EmpregadorField from '../components/EmpregadorField'

const CHECKLIST_ITENS = [
  'Sistema de Parada de Emergência (Botão de Soco)',
  'Sensores de Proteção Físicos de Operação',
  'Inexistência de Vazamentos de Óleo e Fluidos'
]

export default function Home() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [state, setState] = useState({ entregasEPI:[], aprs:[], pts:[], checklists:[], inventory:[], colaboradores:[], maquinas:[], configEmpresa:{nome:'',cnpj:'',endereco:''} })
  const [loading, setLoading] = useState(true)
  const [sigModal, setSigModal] = useState(null)
  const [fichaModal, setFichaModal] = useState(null)
  const [pendingSubmit, setPendingSubmit] = useState(null)

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { router.push('/login'); return }
      setUser(data.user)
      const { data: p } = await supabase.from('perfis').select('*').eq('id', data.user.id).single()
      setPerfil(p)
      await loadAllData()
      setLoading(false)
    })
  }, [])

  async function loadAllData() {
    const [epi, apr, pt, chk, inv, col, maq, cfg] = await Promise.all([
      supabase.from('entregas_epi').select('*, colaboradores(nome)').order('created_at', { ascending: false }),
      supabase.from('aprs').select('*').order('created_at', { ascending: false }),
      supabase.from('pts').select('*').order('created_at', { ascending: false }),
      supabase.from('checklists').select('*').order('created_at', { ascending: false }),
      supabase.from('epis_estoque').select('*').order('nome'),
      supabase.from('colaboradores').select('*').order('nome'),
      supabase.from('maquinas').select('*').order('nome'),
      supabase.from('config_empresa').select('*').limit(1).single().catch(() => ({ data: null })),
    ])
    setState(prev => ({
      ...prev,
      entregasEPI: epi.data || [],
      aprs: apr.data || [],
      pts: pt.data || [],
      checklists: chk.data || [],
      inventory: inv.data || [],
      colaboradores: col.data || [],
      maquinas: maq.data || [],
      configEmpresa: cfg.data || { nome:'', cnpj:'', endereco:'' },
    }))
  }

  function abrirSigModal(onConfirmCallback) {
    setPendingSubmit(() => onConfirmCallback)
    setSigModal(true)
  }

  function onSigConfirm(sigData) {
    setSigModal(false)
    if (pendingSubmit) pendingSubmit(sigData)
  }

  function verFicha(tipo, ficha) {
    setFichaModal({ tipo, ficha })
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'#090d16', display:'flex', alignItems:'center', justifyContent:'center', color:'#94a3b8', fontFamily:'Inter,sans-serif' }}>
      Carregando SST SECURE...
    </div>
  )

  const initials = perfil?.nome?.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase() || '?'
  const navItems = [
    { id:'dashboard', label:'Painel de Controle', icon:'fa-chart-line' },
    { id:'epi', label:'Entrega de EPIs', icon:'fa-shield-halved' },
    { id:'apr', label:'Módulo APR', icon:'fa-file-shield' },
    { id:'pt', label:'Permissão Trabalho', icon:'fa-file-signature' },
    { id:'checklist', label:'Checklist Máquinas', icon:'fa-clipboard-check' },
    { id:'cadastros', label:'Módulo de Cadastros', icon:'fa-folder-plus' },
    ...(perfil?.role==='admin' ? [{ id:'admin', label:'Histórico Geral', icon:'fa-history' }] : []),
  ]
  const titles = { dashboard:'Painel de Controle', epi:'Entrega de EPIs (NR-06)', apr:'APR — Análise Preliminar de Risco', pt:'Permissão de Trabalho', checklist:'Checklist de Máquinas (NR-12)', cadastros:'Módulo de Cadastros', admin:'Histórico Geral' }

  return (
    <>
      <Head>
        <title>SST SECURE</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
        <script src="https://cdn.tailwindcss.com" async />
        <style>{`body{margin:0;font-family:'Inter',sans-serif;background:#090d16;color:#f1f5f9;} canvas{touch-action:none;}`}</style>
      </Head>

      <div style={{ display:'flex', minHeight:'100vh' }}>
        <aside style={{ width:256, background:'#020617', borderRight:'1px solid #1e293b', display:'flex', flexDirection:'column', justifyContent:'space-between', flexShrink:0, position:'fixed', height:'100vh', zIndex:10 }}>
          <div>
            <div style={{ padding:'1.5rem', borderBottom:'1px solid #1e293b', display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ width:40, height:40, background:'#059669', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold', fontSize:18, color:'white' }}>S</div>
              <div>
                <div style={{ fontWeight:'bold', color:'white', lineHeight:1 }}>SST SECURE</div>
                <div style={{ fontSize:11, color:'#10b981', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.05em' }}>Portal de Operações</div>
              </div>
            </div>
            <nav style={{ padding:'1rem' }}>
              {navItems.map(item => (
                <button key={item.id} onClick={() => setActiveTab(item.id)} style={{ width:'100%', display:'flex', alignItems:'center', gap:12, padding:'10px 16px', borderRadius:8, fontSize:14, fontWeight:500, cursor:'pointer', border:'none', marginBottom:4, textAlign:'left', background: activeTab===item.id?'#0f172a':'transparent', color: activeTab===item.id?'white':'#94a3b8', borderLeft: activeTab===item.id?'4px solid #10b981':'4px solid transparent' }}>
                  <i className={`fa-solid ${item.icon}`} style={{ width:20 }} />{item.label}
                </button>
              ))}
            </nav>
          </div>
          <div style={{ padding:'1rem', borderTop:'1px solid #1e293b' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
              <div style={{ width:32, height:32, background:'#059669', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:'bold', color:'white' }}>{initials}</div>
              <div>
                <div style={{ fontSize:12, fontWeight:600, color:'#e2e8f0' }}>{perfil?.nome || user?.email}</div>
                <div style={{ fontSize:10, color:'#64748b' }}>{perfil?.role==='admin'?'Administrador':perfil?.cargo||'Usuário'}</div>
              </div>
            </div>
            <button onClick={handleLogout} style={{ background:'none', border:'none', color:'#f87171', fontSize:12, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
              <i className="fa-solid fa-arrow-right-from-bracket" /> Encerrar Sessão
            </button>
          </div>
        </aside>

        <main style={{ flex:1, marginLeft:256, display:'flex', flexDirection:'column' }}>
          <header style={{ height:64, borderBottom:'1px solid #1e293b', background:'rgba(2,6,23,0.4)', padding:'0 1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:9 }}>
            <h2 style={{ fontWeight:'bold', color:'white', fontSize:18, margin:0 }}>{titles[activeTab]}</h2>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <span style={{ fontSize:12, background:'#052e16', color:'#34d399', padding:'6px 12px', borderRadius:20, fontWeight:600, border:'1px solid #065f46', display:'flex', alignItems:'center', gap:6 }}>
                <span style={{ width:8, height:8, background:'#34d399', borderRadius:'50%', display:'inline-block' }} />Sistema Ativo
              </span>
              <span style={{ fontSize:12, color:'#64748b' }}>{new Date().toLocaleDateString('pt-BR')}</span>
            </div>
          </header>

          <div style={{ flex:1, padding:'1.5rem', overflowY:'auto' }}>
            {activeTab==='dashboard' && <Dashboard state={state} />}
            {activeTab==='epi' && <EPIModule state={state} user={user} perfil={perfil} reload={loadAllData} abrirSig={abrirSigModal} verFicha={verFicha} configEmpresa={state.configEmpresa} />}
            {activeTab==='apr' && <APRModule state={state} user={user} perfil={perfil} reload={loadAllData} abrirSig={abrirSigModal} verFicha={verFicha} configEmpresa={state.configEmpresa} />}
            {activeTab==='pt' && <PTModule state={state} user={user} perfil={perfil} reload={loadAllData} abrirSig={abrirSigModal} verFicha={verFicha} configEmpresa={state.configEmpresa} />}
            {activeTab==='checklist' && <ChecklistModule state={state} user={user} perfil={perfil} reload={loadAllData} abrirSig={abrirSigModal} verFicha={verFicha} configEmpresa={state.configEmpresa} />}
            {activeTab==='cadastros' && <CadastrosModule state={state} user={user} reload={loadAllData} configEmpresa={state.configEmpresa} onSaveEmpresa={async (dados) => { await supabase.from('config_empresa').upsert({ ...dados, id: state.configEmpresa?.id }); loadAllData() }} />}
            {activeTab==='admin' && perfil?.role==='admin' && <AdminHistorico />}
          </div>
        </main>
      </div>

      {sigModal && (
        <SignatureModal
          titulo="Assinar e Validar Documento"
          onConfirm={onSigConfirm}
          onCancel={() => setSigModal(false)}
        />
      )}

      {fichaModal && (
        <FichaModal
          tipo={fichaModal.tipo}
          ficha={fichaModal.ficha}
          checklistItens={CHECKLIST_ITENS}
          onClose={() => setFichaModal(null)}
        />
      )}
    </>
  )
}

// ── Estilos globais reutilizáveis ──
const S = {
  label: { display:'block', fontSize:12, fontWeight:600, color:'#94a3b8', marginBottom:4 },
  input: { width:'100%', background:'#0f172a', border:'1px solid #1e293b', borderRadius:8, padding:'8px 12px', color:'#e2e8f0', fontSize:14, outline:'none', boxSizing:'border-box', fontFamily:'Inter,sans-serif' },
  btnGreen: { background:'#059669', color:'white', fontWeight:'bold', padding:'9px 16px', borderRadius:8, border:'none', cursor:'pointer', fontSize:13 },
  btnDanger: { background:'rgba(220,38,38,0.15)', color:'#f87171', border:'1px solid rgba(220,38,38,0.3)', padding:'4px 10px', borderRadius:6, cursor:'pointer', fontSize:12 },
  btnView: { background:'rgba(30,41,59,0.8)', color:'#94a3b8', border:'1px solid #1e293b', padding:'4px 10px', borderRadius:6, cursor:'pointer', fontSize:12 },
  th: { padding:'10px 12px', textAlign:'left', fontWeight:600 },
  td: { padding:'10px 12px' },
  card: { background:'rgba(15,23,42,0.4)', border:'1px solid #1e293b', borderRadius:12, padding:'1.5rem' },
}

function Card({ children, style }) {
  return <div style={{ ...S.card, ...style }}>{children}</div>
}

function TableHeader({ cols }) {
  return (
    <thead>
      <tr style={{ borderBottom:'1px solid #1e293b', color:'#64748b', fontSize:11, textTransform:'uppercase' }}>
        {cols.map(c => <th key={c} style={S.th}>{c}</th>)}
      </tr>
    </thead>
  )
}

// ── DASHBOARD ──
function Dashboard({ state }) {
  const blocked = state.maquinas?.filter(m=>m.status==='Reprovado').length||0
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
        {[
          { label:'EPIs Entregues', value:state.entregasEPI.length, icon:'fa-users-gear', color:'#6366f1', bg:'#1e1b4b' },
          { label:'APRs Vigentes', value:state.aprs.length, icon:'fa-file-shield', color:'#f59e0b', bg:'#1c1407' },
          { label:'PTs Autorizadas', value:state.pts.length, icon:'fa-circle-check', color:'#10b981', bg:'#052e16' },
          { label:'Equip. Bloqueados', value:blocked, icon:'fa-ban', color:'#ef4444', bg:'#1c0a0a' },
        ].map(m => (
          <Card key={m.label}>
            <div style={{ display:'flex', alignItems:'center', gap:16 }}>
              <div style={{ width:48, height:48, background:m.bg, color:m.color, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>
                <i className={`fa-solid ${m.icon}`} />
              </div>
              <div>
                <div style={{ fontSize:12, color:'#94a3b8' }}>{m.label}</div>
                <div style={{ fontSize:28, fontWeight:'bold', color:'white' }}>{m.value}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16 }}>
        <Card>
          <h3 style={{ fontWeight:'bold', color:'white', fontSize:13, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:16, margin:'0 0 16px' }}>
            <i className="fa-solid fa-triangle-exclamation" style={{ color:'#f59e0b', marginRight:8 }} />Alertas e Atividade Recente
          </h3>
          {state.inventory?.filter(i=>i.estoque_atual<=i.estoque_critico).map(item => (
            <div key={item.id} style={{ padding:'12px 14px', borderRadius:10, border:'1px solid #450a0a', background:'rgba(220,38,38,0.1)', color:'#fca5a5', marginBottom:8, fontSize:13 }}>
              <i className="fa-solid fa-box-archive" style={{ marginRight:8 }} />
              <strong>Estoque Crítico:</strong> {item.nome} — apenas {item.estoque_atual} unidades
            </div>
          ))}
          {state.checklists?.filter(c=>c.status==='Reprovado').map(chk => (
            <div key={chk.id} style={{ padding:'12px 14px', borderRadius:10, border:'1px solid #78350f', background:'rgba(245,158,11,0.1)', color:'#fcd34d', marginBottom:8, fontSize:13 }}>
              <i className="fa-solid fa-triangle-exclamation" style={{ marginRight:8 }} />
              <strong>Máquina Bloqueada:</strong> {chk.maquina}
            </div>
          ))}
          {!state.inventory?.some(i=>i.estoque_atual<=i.estoque_critico) && !state.checklists?.some(c=>c.status==='Reprovado') && (
            <div style={{ textAlign:'center', padding:'2rem', color:'#475569' }}>
              <i className="fa-solid fa-square-check" style={{ fontSize:36, color:'rgba(16,185,129,0.2)', display:'block', marginBottom:8 }} />
              Nenhum desvio identificado.
            </div>
          )}
        </Card>
        <Card>
          <h3 style={{ fontWeight:'bold', color:'white', fontSize:13, textTransform:'uppercase', letterSpacing:'0.05em', margin:'0 0 16px' }}>
            <i className="fa-solid fa-box-open" style={{ color:'#6366f1', marginRight:8 }} />Estoque de EPI
          </h3>
          {state.inventory?.map(item => {
            const pct = Math.min(100, Math.round((item.estoque_atual/(item.estoque_critico*2.5))*100))
            const crit = item.estoque_atual<=item.estoque_critico
            return (
              <div key={item.id} style={{ marginBottom:12 }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:4 }}>
                  <span style={{ color:'#cbd5e1', maxWidth:140, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.nome}</span>
                  <span style={{ fontWeight:'bold', color:crit?'#ef4444':'#10b981' }}>{item.estoque_atual} un</span>
                </div>
                <div style={{ background:'#0f172a', borderRadius:4, height:6, overflow:'hidden' }}>
                  <div style={{ width:`${pct}%`, height:'100%', background:crit?'#ef4444':'#10b981', borderRadius:4 }} />
                </div>
              </div>
            )
          })}
        </Card>
      </div>
    </div>
  )
}

// ── EPI ──
function EPIModule({ state, user, perfil, reload, abrirSig, verFicha, configEmpresa }) {
  const [form, setForm] = useState({ colaborador_id:'', motivo:'Desgaste Natural' })
  const [selecionados, setSelecionados] = useState([])
  const [empregador, setEmpregador] = useState({ nome:configEmpresa?.nome||'', cnpj:configEmpresa?.cnpj||'', endereco:configEmpresa?.endereco||'' })
  const [msg, setMsg] = useState(null)

  useEffect(() => { setEmpregador({ nome:configEmpresa?.nome||'', cnpj:configEmpresa?.cnpj||'', endereco:configEmpresa?.endereco||'' }) }, [configEmpresa])

  function toggleEpi(epi) {
    setSelecionados(prev => prev.find(e=>e.id===epi.id) ? prev.filter(e=>e.id!==epi.id) : [...prev, epi])
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!selecionados.length) { setMsg({ type:'error', text:'Selecione ao menos um EPI.' }); return }
    const colab = state.colaboradores.find(c=>c.id===form.colaborador_id)
    if (!colab) { setMsg({ type:'error', text:'Selecione um colaborador.' }); return }

    abrirSig(async (sigData) => {
      if (sigData.pin && colab.pin !== sigData.pin) { setMsg({ type:'error', text:'PIN incorreto.' }); return }
      const docId = `EPI-${Math.floor(1000+Math.random()*9000)}`
      await supabase.from('entregas_epi').insert({
        doc_id:docId, user_id:user.id, colaborador_id:form.colaborador_id,
        motivo:form.motivo, epis:selecionados.map(e=>({ id:e.id, nome:e.nome, ca:e.numero_ca })),
        assinatura_img: sigData.assinatura || 'PIN',
        modo_assinatura: sigData.modo,
        empregador_nome: empregador.nome,
        empregador_cnpj: empregador.cnpj,
        empregador_endereco: empregador.endereco,
        chancela:`CHANCELA_EPI_${Math.random().toString(16).substr(2,6).toUpperCase()}`
      })
      for (const epi of selecionados) {
        await supabase.from('epis_estoque').update({ estoque_atual:epi.estoque_atual-1 }).eq('id', epi.id)
      }
      await supabase.from('logs').insert({ user_id:user.id, tipo:'EPI', descricao:`Entrega para ${colab.nome}: ${selecionados.map(e=>e.nome).join(', ')}`, doc_id:docId })
      setMsg({ type:'success', text:`Ficha ${docId} emitida!` })
      setForm({ colaborador_id:'', motivo:'Desgaste Natural' }); setSelecionados([])
      reload()
    })
  }

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:24 }}>
      <Card>
        <h3 style={{ fontWeight:'bold', color:'white', fontSize:17, marginBottom:16, display:'flex', alignItems:'center', gap:8, margin:'0 0 16px' }}>
          <i className="fa-solid fa-user-plus" style={{ color:'#10b981' }} /> Ficha Digital de EPI
        </h3>
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={S.label}>Colaborador</label>
            <select style={S.input} required value={form.colaborador_id} onChange={e=>setForm({...form, colaborador_id:e.target.value})}>
              <option value="">Selecione...</option>
              {state.colaboradores.map(c=><option key={c.id} value={c.id}>{c.nome} ({c.cargo})</option>)}
            </select>
          </div>
          <div>
            <label style={S.label}>EPIs para entrega</label>
            <div style={{ maxHeight:180, overflowY:'auto', border:'1px solid #1e293b', borderRadius:8, padding:10, background:'rgba(15,23,42,0.4)' }}>
              {state.inventory.map(epi => (
                <label key={epi.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'6px 4px', cursor:'pointer', fontSize:13 }}>
                  <span style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <input type="checkbox" checked={!!selecionados.find(e=>e.id===epi.id)} onChange={()=>toggleEpi(epi)} style={{ accentColor:'#10b981' }} />
                    <span style={{ color:'#cbd5e1' }}>{epi.nome} <span style={{ color:'#475569', fontSize:11 }}>(C.A: {epi.numero_ca})</span></span>
                  </span>
                  <span style={{ fontSize:11, padding:'2px 8px', borderRadius:4, background:epi.estoque_atual<=epi.estoque_critico?'#1c0a0a':'#0f172a', color:epi.estoque_atual<=epi.estoque_critico?'#ef4444':'#94a3b8' }}>
                    {epi.estoque_atual} un
                  </span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label style={S.label}>Motivo</label>
            <select style={S.input} value={form.motivo} onChange={e=>setForm({...form, motivo:e.target.value})}>
              {['Desgaste Natural','Admissional','Extravio','Dano Acidental'].map(m=><option key={m}>{m}</option>)}
            </select>
          </div>
          <EmpregadorField value={empregador} onChange={setEmpregador} />
          {msg && <p style={{ fontSize:13, color:msg.type==='success'?'#34d399':'#f87171', margin:0 }}>{msg.text}</p>}
          <button type="submit" style={S.btnGreen}>
            <i className="fa-solid fa-signature" style={{ marginRight:8 }} />Assinar e Gerar Ficha
          </button>
        </form>
      </Card>
      <Card>
        <h3 style={{ fontWeight:'bold', color:'white', fontSize:13, textTransform:'uppercase', margin:'0 0 16px' }}>Histórico de Entregas</h3>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <TableHeader cols={['Código','Colaborador','EPIs','Data','Assinatura','Ações']} />
          <tbody>
            {state.entregasEPI.length===0 && <tr><td colSpan={6} style={{ textAlign:'center', color:'#475569', padding:24 }}>Nenhuma entrega registrada.</td></tr>}
            {state.entregasEPI.map(r => (
              <tr key={r.id} style={{ borderBottom:'1px solid rgba(30,41,59,0.6)' }}>
                <td style={S.td}><span style={{ color:'#94a3b8', fontWeight:'bold' }}>{r.doc_id}</span></td>
                <td style={{ ...S.td, color:'white', fontWeight:500 }}>{r.colaboradores?.nome}</td>
                <td style={{ ...S.td, maxWidth:140, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', color:'#94a3b8' }}>{r.epis?.map(e=>e.nome).join(', ')}</td>
                <td style={{ ...S.td, color:'#64748b', whiteSpace:'nowrap', fontSize:12 }}>{new Date(r.created_at).toLocaleString('pt-BR')}</td>
                <td style={S.td}><ModoAssinaturaBadge modo={r.modo_assinatura} /></td>
                <td style={{ ...S.td, display:'flex', gap:6, flexWrap:'wrap' }}>
                  <button onClick={()=>verFicha('epi',r)} style={S.btnView}><i className="fa-solid fa-file-invoice" /> Ver Ficha</button>
                  <button onClick={async()=>{ if(!confirm('Excluir?')) return; await supabase.from('entregas_epi').delete().eq('id',r.id); reload() }} style={S.btnDanger}><i className="fa-solid fa-trash-can" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

// ── APR ──
function APRModule({ state, user, perfil, reload, abrirSig, verFicha, configEmpresa }) {
  const [form, setForm] = useState({ atividade:'', setor:'', controles:'', riscos:[] })
  const [empregador, setEmpregador] = useState({ nome:configEmpresa?.nome||'', cnpj:configEmpresa?.cnpj||'' })
  const [msg, setMsg] = useState(null)
  const RISCOS = ['Choque Elétrico','Queda de Altura','Queimaduras','Ruído Elevado','Inalação Fumos','Esmagamento']
  const SETORES = ['Usinagem de Grande Porte','Setor de Soldagem & Caldeiraria','Subestação Elétrica Geral','Armazém Logístico de Insumos']

  useEffect(()=>{ setEmpregador({ nome:configEmpresa?.nome||'', cnpj:configEmpresa?.cnpj||'' }) }, [configEmpresa])

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.riscos.length) { setMsg({ type:'error', text:'Selecione pelo menos um risco.' }); return }
    abrirSig(async (sigData) => {
      if (sigData.pin && perfil?.pin !== sigData.pin) { setMsg({ type:'error', text:'PIN incorreto.' }); return }
      const docId = `APR-${Math.floor(1000+Math.random()*9000)}`
      await supabase.from('aprs').insert({ doc_id:docId, user_id:user.id, atividade:form.atividade, setor:form.setor, riscos:form.riscos, controles:form.controles, responsavel:perfil?.nome, assinatura_img:sigData.assinatura||'PIN', modo_assinatura:sigData.modo, empregador_nome:empregador.nome, empregador_cnpj:empregador.cnpj, chancela:`CHANCELA_APR_${Math.random().toString(16).substr(2,6).toUpperCase()}` })
      await supabase.from('logs').insert({ user_id:user.id, tipo:'APR', descricao:`APR: ${form.atividade}`, doc_id:docId })
      setMsg({ type:'success', text:`APR ${docId} registrada!` })
      setForm({ atividade:'', setor:'', controles:'', riscos:[] })
      reload()
    })
  }

  function toggleRisco(r) { setForm(prev=>({ ...prev, riscos:prev.riscos.includes(r)?prev.riscos.filter(x=>x!==r):[...prev.riscos,r] })) }

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:24 }}>
      <Card>
        <h3 style={{ fontWeight:'bold', color:'white', fontSize:17, margin:'0 0 16px', display:'flex', alignItems:'center', gap:8 }}>
          <i className="fa-solid fa-file-circle-plus" style={{ color:'#f59e0b' }} /> Estruturar Nova APR
        </h3>
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div><label style={S.label}>Título da Atividade</label><input required style={S.input} placeholder="Ex: Manutenção de Painel Elétrico" value={form.atividade} onChange={e=>setForm({...form,atividade:e.target.value})} /></div>
          <div><label style={S.label}>Setor / Local</label>
            <select style={S.input} required value={form.setor} onChange={e=>setForm({...form,setor:e.target.value})}>
              <option value="">Selecione...</option>
              {SETORES.map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={S.label}>Riscos Identificados</label>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
              {RISCOS.map(r=>(
                <label key={r} style={{ display:'flex', alignItems:'center', gap:6, background:'#0f172a', border:`1px solid ${form.riscos.includes(r)?'#d97706':'#1e293b'}`, borderRadius:6, padding:'6px 8px', cursor:'pointer', fontSize:12, color:'#cbd5e1' }}>
                  <input type="checkbox" checked={form.riscos.includes(r)} onChange={()=>toggleRisco(r)} style={{ accentColor:'#f59e0b' }} /> {r}
                </label>
              ))}
            </div>
          </div>
          <div><label style={S.label}>Medidas de Controle</label><textarea required rows={2} style={{ ...S.input, resize:'vertical' }} value={form.controles} onChange={e=>setForm({...form,controles:e.target.value})} /></div>
          <div><label style={S.label}>Responsável</label><input style={{ ...S.input, opacity:0.6 }} readOnly value={perfil?.nome||''} /></div>
          <EmpregadorField value={empregador} onChange={setEmpregador} />
          {msg && <p style={{ fontSize:13, color:msg.type==='success'?'#34d399':'#f87171', margin:0 }}>{msg.text}</p>}
          <button type="submit" style={{ ...S.btnGreen, background:'#d97706', borderColor:'#d97706' }}>
            <i className="fa-solid fa-signature" style={{ marginRight:8 }} />Assinar e Ativar APR
          </button>
        </form>
      </Card>
      <Card>
        <h3 style={{ fontWeight:'bold', color:'white', fontSize:13, textTransform:'uppercase', margin:'0 0 16px' }}>APRs Cadastradas</h3>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <TableHeader cols={['Código','Atividade','Riscos','Responsável','Assinatura','Ações']} />
          <tbody>
            {state.aprs.length===0 && <tr><td colSpan={6} style={{ textAlign:'center', color:'#475569', padding:24 }}>Nenhuma APR registrada.</td></tr>}
            {state.aprs.map(r=>(
              <tr key={r.id} style={{ borderBottom:'1px solid rgba(30,41,59,0.6)' }}>
                <td style={S.td}><span style={{ color:'#94a3b8', fontWeight:'bold' }}>{r.doc_id}</span></td>
                <td style={{ ...S.td, color:'white', fontWeight:500 }}>{r.atividade}</td>
                <td style={{ ...S.td, color:'#94a3b8', maxWidth:130, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.riscos?.join(', ')}</td>
                <td style={{ ...S.td, color:'#94a3b8' }}>{r.responsavel}</td>
                <td style={S.td}><ModoAssinaturaBadge modo={r.modo_assinatura} /></td>
                <td style={{ ...S.td, display:'flex', gap:6 }}>
                  <button onClick={()=>verFicha('apr',r)} style={S.btnView}><i className="fa-solid fa-file-invoice" /> Ver</button>
                  <button onClick={async()=>{ if(!confirm('Excluir?')) return; await supabase.from('aprs').delete().eq('id',r.id); reload() }} style={S.btnDanger}><i className="fa-solid fa-trash-can" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

// ── PT ──
function PTModule({ state, user, perfil, reload, abrirSig, verFicha, configEmpresa }) {
  const [form, setForm] = useState({ local:'', categoria:'Trabalho em Altura (NR-35)', executante:'' })
  const [empregador, setEmpregador] = useState({ nome:configEmpresa?.nome||'', cnpj:configEmpresa?.cnpj||'' })
  const [msg, setMsg] = useState(null)
  const CATS = ['Trabalho em Altura (NR-35)','Espaço Confinado (NR-33)','Trabalho Quente / Soldagem','Trabalho sob Pressão / Escavações']

  useEffect(()=>{ setEmpregador({ nome:configEmpresa?.nome||'', cnpj:configEmpresa?.cnpj||'' }) }, [configEmpresa])

  function handleSubmit(e) {
    e.preventDefault()
    abrirSig(async (sigData) => {
      if (sigData.pin && perfil?.pin !== sigData.pin) { setMsg({ type:'error', text:'PIN incorreto.' }); return }
      const docId = `PT-${Math.floor(1000+Math.random()*9000)}`
      await supabase.from('pts').insert({ doc_id:docId, user_id:user.id, local:form.local, categoria:form.categoria, executante:form.executante, autorizador:perfil?.nome, assinatura_img:sigData.assinatura||'PIN', modo_assinatura:sigData.modo, empregador_nome:empregador.nome, empregador_cnpj:empregador.cnpj, chancela:`CHANCELA_PT_${Math.random().toString(16).substr(2,6).toUpperCase()}` })
      await supabase.from('logs').insert({ user_id:user.id, tipo:'PT', descricao:`PT: ${form.local} — ${form.categoria}`, doc_id:docId })
      setMsg({ type:'success', text:`PT ${docId} emitida!` })
      setForm({ local:'', categoria:'Trabalho em Altura (NR-35)', executante:'' })
      reload()
    })
  }

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:24 }}>
      <Card>
        <h3 style={{ fontWeight:'bold', color:'white', fontSize:17, margin:'0 0 16px', display:'flex', alignItems:'center', gap:8 }}>
          <i className="fa-solid fa-file-signature" style={{ color:'#06b6d4' }} /> Liberar Permissão de Trabalho
        </h3>
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div><label style={S.label}>Local da Atividade</label><input required style={S.input} placeholder="Ex: Chaminé Caldeira 3" value={form.local} onChange={e=>setForm({...form,local:e.target.value})} /></div>
          <div><label style={S.label}>Classificação</label>
            <select style={S.input} value={form.categoria} onChange={e=>setForm({...form,categoria:e.target.value})}>
              {CATS.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          <div><label style={S.label}>Executante</label>
            <select style={S.input} required value={form.executante} onChange={e=>setForm({...form,executante:e.target.value})}>
              <option value="">Selecione...</option>
              {state.colaboradores.map(c=><option key={c.id} value={c.nome}>{c.nome} ({c.cargo})</option>)}
            </select>
          </div>
          <div><label style={S.label}>Supervisor</label><input style={{ ...S.input, opacity:0.6 }} readOnly value={perfil?.nome||''} /></div>
          <EmpregadorField value={empregador} onChange={setEmpregador} />
          {msg && <p style={{ fontSize:13, color:msg.type==='success'?'#34d399':'#f87171', margin:0 }}>{msg.text}</p>}
          <button type="submit" style={{ ...S.btnGreen, background:'#0891b2' }}>
            <i className="fa-solid fa-signature" style={{ marginRight:8 }} />Assinar e Liberar PT
          </button>
        </form>
      </Card>
      <Card>
        <h3 style={{ fontWeight:'bold', color:'white', fontSize:13, textTransform:'uppercase', margin:'0 0 16px' }}>Histórico de Permissões</h3>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <TableHeader cols={['Código','Local','Categoria','Executante','Assinatura','Ações']} />
          <tbody>
            {state.pts.length===0 && <tr><td colSpan={6} style={{ textAlign:'center', color:'#475569', padding:24 }}>Nenhuma PT emitida.</td></tr>}
            {state.pts.map(r=>(
              <tr key={r.id} style={{ borderBottom:'1px solid rgba(30,41,59,0.6)' }}>
                <td style={S.td}><span style={{ color:'#94a3b8', fontWeight:'bold' }}>{r.doc_id}</span></td>
                <td style={{ ...S.td, color:'white', fontWeight:500 }}>{r.local}</td>
                <td style={{ ...S.td, color:'#94a3b8' }}>{r.categoria}</td>
                <td style={{ ...S.td, color:'#94a3b8' }}>{r.executante}</td>
                <td style={S.td}><ModoAssinaturaBadge modo={r.modo_assinatura} /></td>
                <td style={{ ...S.td, display:'flex', gap:6 }}>
                  <button onClick={()=>verFicha('pt',r)} style={S.btnView}><i className="fa-solid fa-file-invoice" /> Ver</button>
                  <button onClick={async()=>{ if(!confirm('Excluir?')) return; await supabase.from('pts').delete().eq('id',r.id); reload() }} style={S.btnDanger}><i className="fa-solid fa-trash-can" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

// ── CHECKLIST ──
function ChecklistModule({ state, user, perfil, reload, abrirSig, verFicha, configEmpresa }) {
  const [form, setForm] = useState({ maquina_id:'', operador_id:'' })
  const [respostas, setRespostas] = useState({})
  const [empregador, setEmpregador] = useState({ nome:configEmpresa?.nome||'', cnpj:configEmpresa?.cnpj||'' })
  const [msg, setMsg] = useState(null)

  useEffect(()=>{ setEmpregador({ nome:configEmpresa?.nome||'', cnpj:configEmpresa?.cnpj||'' }) }, [configEmpresa])

  function handleSubmit(e) {
    e.preventDefault()
    const colab = state.colaboradores.find(c=>c.id===form.operador_id)
    if (!colab) { setMsg({ type:'error', text:'Selecione um operador.' }); return }
    abrirSig(async (sigData) => {
      if (sigData.pin && colab.pin !== sigData.pin) { setMsg({ type:'error', text:'PIN incorreto.' }); return }
      const nc = Object.values(respostas).some(v=>v==='NC')
      const status = nc ? 'Reprovado' : 'Aprovado'
      const maq = state.maquinas.find(m=>m.id===form.maquina_id)
      const docId = `CHK-${Math.floor(1000+Math.random()*9000)}`
      await supabase.from('checklists').insert({ doc_id:docId, user_id:user.id, maquina:maq?.nome, operador:colab.nome, itens:respostas, status, assinatura_img:sigData.assinatura||'PIN', modo_assinatura:sigData.modo, empregador_nome:empregador.nome, empregador_cnpj:empregador.cnpj, chancela:`CHANCELA_CHK_${Math.random().toString(16).substr(2,6).toUpperCase()}` })
      if (form.maquina_id) await supabase.from('maquinas').update({ status }).eq('id', form.maquina_id)
      await supabase.from('logs').insert({ user_id:user.id, tipo:'CHECKLIST', descricao:`Checklist ${status}: ${maq?.nome}`, doc_id:docId })
      setMsg({ type:status==='Aprovado'?'success':'error', text:status==='Aprovado'?`Checklist ${docId} aprovado!`:`Equipamento bloqueado!` })
      setForm({ maquina_id:'', operador_id:'' }); setRespostas({})
      reload()
    })
  }

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:24 }}>
      <Card>
        <h3 style={{ fontWeight:'bold', color:'white', fontSize:17, margin:'0 0 16px', display:'flex', alignItems:'center', gap:8 }}>
          <i className="fa-solid fa-square-poll-vertical" style={{ color:'#ef4444' }} /> Inspeção Diária NR-12
        </h3>
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div><label style={S.label}>Máquina / Equipamento</label>
            <select style={S.input} required value={form.maquina_id} onChange={e=>setForm({...form,maquina_id:e.target.value})}>
              <option value="">Selecione...</option>
              {state.maquinas.map(m=><option key={m.id} value={m.id}>{m.nome}</option>)}
            </select>
          </div>
          <div><label style={S.label}>Operador Responsável</label>
            <select style={S.input} required value={form.operador_id} onChange={e=>setForm({...form,operador_id:e.target.value})}>
              <option value="">Selecione...</option>
              {state.colaboradores.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </div>
          <div>
            <label style={S.label}>Itens Críticos (NR-12)</label>
            {CHECKLIST_ITENS.map((item,idx)=>(
              <div key={idx} style={{ background:'#0f172a', border:'1px solid #1e293b', borderRadius:8, padding:'10px 12px', display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:12, color:'#cbd5e1', flex:1 }}>{idx+1}. {item}</span>
                <select value={respostas[`item-${idx}`]||'C'} onChange={e=>setRespostas({...respostas,[`item-${idx}`]:e.target.value})}
                  style={{ ...S.input, width:'auto', padding:'4px 8px', marginLeft:8 }}>
                  <option value="C">Conforme</option><option value="NC">Não Conforme</option>
                </select>
              </div>
            ))}
          </div>
          <EmpregadorField value={empregador} onChange={setEmpregador} />
          {msg && <p style={{ fontSize:13, color:msg.type==='success'?'#34d399':'#f87171', margin:0 }}>{msg.text}</p>}
          <button type="submit" style={{ ...S.btnGreen, background:'#dc2626' }}>
            <i className="fa-solid fa-signature" style={{ marginRight:8 }} />Assinar e Enviar Inspeção
          </button>
        </form>
      </Card>
      <Card>
        <h3 style={{ fontWeight:'bold', color:'white', fontSize:13, textTransform:'uppercase', margin:'0 0 16px' }}>Inspeções Realizadas</h3>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <TableHeader cols={['Código','Equipamento','Operador','Status','Assinatura','Ações']} />
          <tbody>
            {state.checklists.length===0 && <tr><td colSpan={6} style={{ textAlign:'center', color:'#475569', padding:24 }}>Nenhuma inspeção registrada.</td></tr>}
            {state.checklists.map(r=>(
              <tr key={r.id} style={{ borderBottom:'1px solid rgba(30,41,59,0.6)' }}>
                <td style={S.td}><span style={{ color:'#94a3b8', fontWeight:'bold' }}>{r.doc_id}</span></td>
                <td style={{ ...S.td, color:'white', fontWeight:500 }}>{r.maquina}</td>
                <td style={{ ...S.td, color:'#94a3b8' }}>{r.operador}</td>
                <td style={S.td}>
                  <span style={{ padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:'bold', background:r.status==='Aprovado'?'#052e16':'#1c0a0a', color:r.status==='Aprovado'?'#34d399':'#f87171' }}>
                    {r.status==='Aprovado'?'Conforme':'BLOQUEADO'}
                  </span>
                </td>
                <td style={S.td}><ModoAssinaturaBadge modo={r.modo_assinatura} /></td>
                <td style={{ ...S.td, display:'flex', gap:6 }}>
                  <button onClick={()=>verFicha('checklist',r)} style={S.btnView}><i className="fa-solid fa-file-invoice" /> Ver</button>
                  <button onClick={async()=>{ if(!confirm('Excluir?')) return; await supabase.from('checklists').delete().eq('id',r.id); reload() }} style={S.btnDanger}><i className="fa-solid fa-trash-can" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

// ── CADASTROS ──
function CadastrosModule({ state, user, reload, configEmpresa, onSaveEmpresa }) {
  const [subTab, setSubTab] = useState('colab')
  const [formColab, setFormColab] = useState({ nome:'', cargo:'', pin:'' })
  const [formEpi, setFormEpi] = useState({ nome:'', numero_ca:'', estoque_atual:0, estoque_critico:5 })
  const [formMaq, setFormMaq] = useState({ nome:'' })
  const [empConfig, setEmpConfig] = useState({ nome:configEmpresa?.nome||'', cnpj:configEmpresa?.cnpj||'', endereco:configEmpresa?.endereco||'', sesmt:'' })
  const [msg, setMsg] = useState(null)

  useEffect(()=>{ setEmpConfig({ nome:configEmpresa?.nome||'', cnpj:configEmpresa?.cnpj||'', endereco:configEmpresa?.endereco||'', sesmt:configEmpresa?.sesmt||'' }) }, [configEmpresa])

  const subItems = [
    { id:'colab', label:'Trabalhadores & PINs', icon:'fa-users' },
    { id:'epis', label:'Estoque de EPIs', icon:'fa-box' },
    { id:'maquinas', label:'Máquinas', icon:'fa-gears' },
    { id:'empresa', label:'Dados da Empresa', icon:'fa-building' },
  ]

  async function addColab(e) {
    e.preventDefault()
    if (formColab.pin.length!==4||isNaN(formColab.pin)) { setMsg({ type:'error', text:'PIN deve ter 4 dígitos.' }); return }
    await supabase.from('colaboradores').insert(formColab)
    setFormColab({ nome:'', cargo:'', pin:'' }); setMsg({ type:'success', text:'Colaborador adicionado!' }); reload()
  }

  async function addEpi(e) {
    e.preventDefault()
    await supabase.from('epis_estoque').insert(formEpi)
    setFormEpi({ nome:'', numero_ca:'', estoque_atual:0, estoque_critico:5 }); setMsg({ type:'success', text:'EPI cadastrado!' }); reload()
  }

  async function addMaq(e) {
    e.preventDefault()
    await supabase.from('maquinas').insert({ ...formMaq, status:'Conforme' })
    setFormMaq({ nome:'' }); setMsg({ type:'success', text:'Máquina cadastrada!' }); reload()
  }

  async function salvarEmpresa(e) {
    e.preventDefault()
    await onSaveEmpresa(empConfig)
    setMsg({ type:'success', text:'Dados da empresa salvos!' })
  }

  return (
    <div style={{ display:'grid', gridTemplateColumns:'200px 1fr', gap:24 }}>
      <Card style={{ padding:'1rem' }}>
        {subItems.map(item=>(
          <button key={item.id} onClick={()=>{ setSubTab(item.id); setMsg(null) }}
            style={{ width:'100%', textAlign:'left', padding:'10px 14px', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer', border:'none', marginBottom:6, background:subTab===item.id?'#059669':'transparent', color:subTab===item.id?'white':'#94a3b8' }}>
            <i className={`fa-solid ${item.icon}`} style={{ marginRight:8 }} />{item.label}
          </button>
        ))}
      </Card>
      <Card>
        {msg && <p style={{ fontSize:13, color:msg.type==='success'?'#34d399':'#f87171', marginBottom:16 }}>{msg.text}</p>}

        {subTab==='colab' && (
          <>
            <h4 style={{ color:'white', fontWeight:'bold', fontSize:13, textTransform:'uppercase', margin:'0 0 16px' }}>Trabalhadores Cadastrados</h4>
            <form onSubmit={addColab} style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, marginBottom:20, background:'rgba(15,23,42,0.6)', padding:16, borderRadius:10, border:'1px solid #1e293b' }}>
              <div><label style={S.label}>Nome Completo</label><input required style={S.input} placeholder="Ex: Lucas Ferreira" value={formColab.nome} onChange={e=>setFormColab({...formColab,nome:e.target.value})} /></div>
              <div><label style={S.label}>Cargo / Função</label><input required style={S.input} placeholder="Ex: Operador" value={formColab.cargo} onChange={e=>setFormColab({...formColab,cargo:e.target.value})} /></div>
              <div><label style={S.label}>PIN (4 dígitos)</label><div style={{ display:'flex', gap:8 }}><input required maxLength={4} style={{ ...S.input, textAlign:'center', fontFamily:'monospace' }} placeholder="••••" value={formColab.pin} onChange={e=>setFormColab({...formColab,pin:e.target.value})} /><button type="submit" style={S.btnGreen}>+</button></div></div>
            </form>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
              <TableHeader cols={['Nome','Cargo','PIN','Ações']} />
              <tbody>
                {state.colaboradores.map(c=>(
                  <tr key={c.id} style={{ borderBottom:'1px solid rgba(30,41,59,0.5)' }}>
                    <td style={{ ...S.td, color:'white', fontWeight:500 }}>{c.nome}</td>
                    <td style={{ ...S.td, color:'#94a3b8' }}>{c.cargo}</td>
                    <td style={{ ...S.td, color:'#64748b', fontFamily:'monospace' }}>••••</td>
                    <td style={S.td}><button onClick={async()=>{ if(!confirm('Excluir?')) return; await supabase.from('colaboradores').delete().eq('id',c.id); reload() }} style={S.btnDanger}><i className="fa-solid fa-trash-can" /> Excluir</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {subTab==='epis' && (
          <>
            <h4 style={{ color:'white', fontWeight:'bold', fontSize:13, textTransform:'uppercase', margin:'0 0 16px' }}>Almoxarifado de EPIs</h4>
            <form onSubmit={addEpi} style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr auto', gap:10, marginBottom:20, background:'rgba(15,23,42,0.6)', padding:16, borderRadius:10, border:'1px solid #1e293b', alignItems:'end' }}>
              <div><label style={S.label}>Nome do EPI</label><input required style={S.input} placeholder="Ex: Capacete" value={formEpi.nome} onChange={e=>setFormEpi({...formEpi,nome:e.target.value})} /></div>
              <div><label style={S.label}>Nº C.A</label><input required style={S.input} placeholder="Ex: 34912" value={formEpi.numero_ca} onChange={e=>setFormEpi({...formEpi,numero_ca:e.target.value})} /></div>
              <div><label style={S.label}>Estoque</label><input type="number" min={0} required style={S.input} value={formEpi.estoque_atual} onChange={e=>setFormEpi({...formEpi,estoque_atual:Number(e.target.value)})} /></div>
              <div><label style={S.label}>Crítico</label><input type="number" min={0} required style={S.input} value={formEpi.estoque_critico} onChange={e=>setFormEpi({...formEpi,estoque_critico:Number(e.target.value)})} /></div>
              <button type="submit" style={S.btnGreen}>+ Cadastrar</button>
            </form>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
              <TableHeader cols={['EPI','C.A','Estoque','Crítico','Ações']} />
              <tbody>
                {state.inventory.map(e=>(
                  <tr key={e.id} style={{ borderBottom:'1px solid rgba(30,41,59,0.5)' }}>
                    <td style={{ ...S.td, color:'white', fontWeight:500 }}>{e.nome}</td>
                    <td style={{ ...S.td, color:'#94a3b8', fontFamily:'monospace' }}>{e.numero_ca}</td>
                    <td style={{ ...S.td, fontWeight:'bold', color:e.estoque_atual<=e.estoque_critico?'#ef4444':'#34d399' }}>{e.estoque_atual} un</td>
                    <td style={{ ...S.td, color:'#64748b' }}>{e.estoque_critico} un</td>
                    <td style={S.td}><button onClick={async()=>{ if(!confirm('Excluir?')) return; await supabase.from('epis_estoque').delete().eq('id',e.id); reload() }} style={S.btnDanger}><i className="fa-solid fa-trash-can" /> Excluir</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {subTab==='maquinas' && (
          <>
            <h4 style={{ color:'white', fontWeight:'bold', fontSize:13, textTransform:'uppercase', margin:'0 0 16px' }}>Máquinas / Equipamentos</h4>
            <form onSubmit={addMaq} style={{ display:'flex', gap:10, marginBottom:20, background:'rgba(15,23,42,0.6)', padding:16, borderRadius:10, border:'1px solid #1e293b', alignItems:'end' }}>
              <div style={{ flex:1 }}><label style={S.label}>Nome da Máquina</label><input required style={S.input} placeholder="Ex: Empilhadeira Hyster H50" value={formMaq.nome} onChange={e=>setFormMaq({ nome:e.target.value })} /></div>
              <button type="submit" style={S.btnGreen}>+ Cadastrar</button>
            </form>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
              <TableHeader cols={['Máquina','Status','Ações']} />
              <tbody>
                {state.maquinas.map(m=>(
                  <tr key={m.id} style={{ borderBottom:'1px solid rgba(30,41,59,0.5)' }}>
                    <td style={{ ...S.td, color:'white', fontWeight:500 }}>{m.nome}</td>
                    <td style={S.td}><span style={{ padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:'bold', background:m.status==='Conforme'?'#052e16':'#1c0a0a', color:m.status==='Conforme'?'#34d399':'#f87171' }}>{m.status}</span></td>
                    <td style={S.td}><button onClick={async()=>{ if(!confirm('Excluir?')) return; await supabase.from('maquinas').delete().eq('id',m.id); reload() }} style={S.btnDanger}><i className="fa-solid fa-trash-can" /> Excluir</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {subTab==='empresa' && (
          <>
            <h4 style={{ color:'white', fontWeight:'bold', fontSize:13, textTransform:'uppercase', margin:'0 0 6px' }}>Dados da Empresa / Empregador</h4>
            <p style={{ color:'#64748b', fontSize:13, margin:'0 0 20px' }}>Esses dados aparecem por padrão em todos os documentos, mas podem ser editados na hora da emissão.</p>
            <form onSubmit={salvarEmpresa} style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div><label style={S.label}>Razão Social / Nome</label><input style={S.input} placeholder="Ex: Metalúrgica SP Ltda" value={empConfig.nome} onChange={e=>setEmpConfig({...empConfig,nome:e.target.value})} /></div>
                <div><label style={S.label}>CNPJ</label><input style={S.input} placeholder="00.000.000/0001-00" value={empConfig.cnpj} onChange={e=>setEmpConfig({...empConfig,cnpj:e.target.value})} /></div>
                <div><label style={S.label}>Endereço</label><input style={S.input} placeholder="Rua, número — Cidade/UF" value={empConfig.endereco} onChange={e=>setEmpConfig({...empConfig,endereco:e.target.value})} /></div>
                <div><label style={S.label}>Responsável SESMT</label><input style={S.input} placeholder="Ex: Eng. Carlos Silva — CREA 12345" value={empConfig.sesmt} onChange={e=>setEmpConfig({...empConfig,sesmt:e.target.value})} /></div>
              </div>
              <div>
                <button type="submit" style={S.btnGreen}><i className="fa-solid fa-floppy-disk" style={{ marginRight:8 }} />Salvar dados da empresa</button>
              </div>
            </form>
          </>
        )}
      </Card>
    </div>
  )
}

// ── ADMIN HISTÓRICO ──
function AdminHistorico() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const BADGE = { EPI:'#1e1b4b', APR:'#1c1407', PT:'#052e16', CHECKLIST:'#1c0a0a' }
  const COLOR = { EPI:'#818cf8', APR:'#fbbf24', PT:'#34d399', CHECKLIST:'#f87171' }

  useEffect(()=>{
    supabase.from('logs').select('*, perfis(nome,cargo)').order('created_at',{ ascending:false }).limit(200)
      .then(({ data })=>{ setLogs(data||[]); setLoading(false) })
  },[])

  function exportCSV() {
    const rows = [['Data/Hora','Usuário','Cargo','Tipo','Descrição','Doc ID']]
    logs.forEach(l=>rows.push([new Date(l.created_at).toLocaleString('pt-BR'),l.perfis?.nome||'—',l.perfis?.cargo||'—',l.tipo,l.descricao,l.doc_id||'—']))
    const csv = rows.map(r=>r.map(c=>`"${c}"`).join(',')).join('\n')
    const blob = new Blob([csv],{ type:'text/csv' })
    const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`historico_${new Date().toISOString().slice(0,10)}.csv`; a.click()
  }

  return (
    <Card>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
        <h3 style={{ fontWeight:'bold', color:'white', fontSize:13, textTransform:'uppercase', margin:0 }}>Histórico Geral de Atividades</h3>
        <button onClick={exportCSV} style={{ ...S.btnView, display:'flex', alignItems:'center', gap:6 }}><i className="fa-solid fa-download" /> Exportar CSV</button>
      </div>
      {loading ? <p style={{ color:'#64748b' }}>Carregando...</p> : (
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <TableHeader cols={['Data/Hora','Usuário','Cargo','Tipo','Descrição','Doc']} />
          <tbody>
            {logs.length===0 && <tr><td colSpan={6} style={{ textAlign:'center', color:'#475569', padding:24 }}>Nenhum registro.</td></tr>}
            {logs.map(l=>(
              <tr key={l.id} style={{ borderBottom:'1px solid rgba(30,41,59,0.6)' }}>
                <td style={{ ...S.td, color:'#64748b', whiteSpace:'nowrap', fontSize:12 }}>{new Date(l.created_at).toLocaleString('pt-BR')}</td>
                <td style={{ ...S.td, color:'white', fontWeight:500 }}>{l.perfis?.nome||'—'}</td>
                <td style={{ ...S.td, color:'#64748b' }}>{l.perfis?.cargo||'—'}</td>
                <td style={S.td}><span style={{ padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:'bold', background:BADGE[l.tipo]||'#0f172a', color:COLOR[l.tipo]||'#94a3b8' }}>{l.tipo}</span></td>
                <td style={{ ...S.td, color:'#94a3b8', maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{l.descricao}</td>
                <td style={{ ...S.td, color:'#64748b', fontFamily:'monospace', fontSize:11 }}>{l.doc_id||'—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  )
}

// ── Badge de modo de assinatura ──
function ModoAssinaturaBadge({ modo }) {
  const configs = {
    pin: { label:'PIN', icon:'fa-key', color:'#6366f1', bg:'#1e1b4b' },
    canvas: { label:'Desenho', icon:'fa-pen-nib', color:'#f59e0b', bg:'#1c1407' },
    ambos: { label:'PIN+Desenho', icon:'fa-shield-halved', color:'#10b981', bg:'#052e16' },
  }
  const c = configs[modo] || configs.pin
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'3px 8px', borderRadius:20, fontSize:11, fontWeight:'bold', background:c.bg, color:c.color }}>
      <i className={`fa-solid ${c.icon}`} /> {c.label}
    </span>
  )
}
