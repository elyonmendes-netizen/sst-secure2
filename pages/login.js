import { useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'

export default function Login() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setErro('')
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
    if (error) { setErro('E-mail ou senha incorretos.'); setLoading(false) }
    else router.push('/')
  }

  return (
    <div style={{minHeight:'100vh',background:'#090d16',display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem'}}>
      <div style={{background:'#0f172a',border:'1px solid #1e293b',padding:'2rem',borderRadius:'1rem',width:'100%',maxWidth:'400px'}}>
        <div style={{textAlign:'center',marginBottom:'1.5rem'}}>
          <div style={{width:56,height:56,background:'#059669',borderRadius:'0.75rem',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 0.75rem',fontSize:'1.5rem',fontWeight:'bold',color:'white'}}>S</div>
          <h1 style={{color:'white',fontSize:'1.25rem',fontWeight:'bold'}}>SST SECURE</h1>
          <p style={{color:'#94a3b8',fontSize:'0.75rem',marginTop:'0.25rem'}}>Portal de Segurança do Trabalho</p>
        </div>
        <form onSubmit={handleLogin}>
          <div style={{marginBottom:'1rem'}}>
            <label style={{display:'block',color:'#94a3b8',fontSize:'0.75rem',fontWeight:'600',marginBottom:'0.25rem'}}>E-mail</label>
            <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@email.com"
              style={{width:'100%',background:'#020617',border:'1px solid #1e293b',borderRadius:'0.5rem',padding:'0.625rem 0.75rem',color:'#e2e8f0',fontSize:'0.875rem',outline:'none'}} />
          </div>
          <div style={{marginBottom:'1rem'}}>
            <label style={{display:'block',color:'#94a3b8',fontSize:'0.75rem',fontWeight:'600',marginBottom:'0.25rem'}}>Senha</label>
            <input type="password" required value={senha} onChange={e=>setSenha(e.target.value)} placeholder="••••••••"
              style={{width:'100%',background:'#020617',border:'1px solid #1e293b',borderRadius:'0.5rem',padding:'0.625rem 0.75rem',color:'#e2e8f0',fontSize:'0.875rem',outline:'none'}} />
          </div>
          {erro && <p style={{color:'#f87171',fontSize:'0.75rem',marginBottom:'0.75rem'}}>⚠ {erro}</p>}
          <button type="submit" disabled={loading}
            style={{width:'100%',background:'#059669',color:'white',fontWeight:'bold',padding:'0.625rem',borderRadius:'0.5rem',border:'none',cursor:'pointer',fontSize:'0.875rem'}}>
            {loading ? 'Entrando...' : 'Acessar o Sistema'}
          </button>
        </form>
        <p style={{textAlign:'center',color:'#475569',fontSize:'0.75rem',marginTop:'1.5rem'}}>Acesso liberado pelo administrador.</p>
      </div>
    </div>
  )
}
