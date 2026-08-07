import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Campo de empregador — carrega do banco e permite editar na hora
export default function EmpregadorField({ value, onChange }) {
  const [padrao, setPadrao] = useState(null)

  useEffect(() => {
    // Tenta carregar configuração padrão salva
    supabase.from('config_empresa').select('*').limit(1).single()
      .then(({ data }) => {
        if (data && !value.nome) {
          onChange({ nome: data.nome || '', cnpj: data.cnpj || '', endereco: data.endereco || '' })
        }
        setPadrao(data)
      })
      .catch(() => {}) // tabela pode não existir ainda
  }, [])

  const inputStyle = { width: '100%', background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, padding: '8px 12px', color: '#e2e8f0', fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'Inter, sans-serif' }
  const labelStyle = { display: 'block', fontSize: 11, color: '#94a3b8', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase' }

  return (
    <div style={{ border: '1px solid #1e293b', borderRadius: 10, padding: 14, background: 'rgba(2,6,23,0.5)' }}>
      <p style={{ fontSize: 12, fontWeight: 'bold', color: '#e2e8f0', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
        <i className="fa-solid fa-building" style={{ color: '#10b981', marginRight: 6 }} /> Dados do Empregador
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Razão Social / Nome da Empresa</label>
          <input style={inputStyle} placeholder="Ex: Metalúrgica SP Ltda (ou deixe vazio)" value={value.nome || ''} onChange={e => onChange({ ...value, nome: e.target.value })} />
        </div>
        <div>
          <label style={labelStyle}>CNPJ (opcional)</label>
          <input style={inputStyle} placeholder="00.000.000/0001-00" value={value.cnpj || ''} onChange={e => onChange({ ...value, cnpj: e.target.value })} />
        </div>
        <div>
          <label style={labelStyle}>Endereço (opcional)</label>
          <input style={inputStyle} placeholder="Rua, número — Cidade/UF" value={value.endereco || ''} onChange={e => onChange({ ...value, endereco: e.target.value })} />
        </div>
      </div>
      {padrao?.nome && (
        <button type="button" onClick={() => onChange({ nome: padrao.nome, cnpj: padrao.cnpj || '', endereco: padrao.endereco || '' })}
          style={{ fontSize: 11, color: '#34d399', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
          ↺ Restaurar padrão ({padrao.nome})
        </button>
      )}
    </div>
  )
}
