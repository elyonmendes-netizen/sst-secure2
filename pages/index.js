import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'

export default function Home() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push('/login')
      else setLoading(false)
    })
  }, [])

  if (loading) return (
    <div style={{minHeight:'100vh',background:'#090d16',display:'flex',alignItems:'center',justifyContent:'center',color:'#94a3b8',fontSize:'1rem'}}>
      Carregando...
    </div>
  )

  return (
    <div style={{minHeight:'100vh',background:'#090d16',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:'1rem'}}>
      <div style={{color:'white',fontSize:'1.5rem',fontWeight:'bold'}}>✅ SST SECURE funcionando!</div>
      <p style={{color:'#94a3b8'}}>Sistema online com sucesso.</p>
      <button onClick={async()=>{await supabase.auth.signOut();router.push('/login')}}
        style={{background:'#dc2626',color:'white',padding:'0.5rem 1.5rem',borderRadius:'0.5rem',border:'none',cursor:'pointer'}}>
        Sair
      </button>
    </div>
  )
}
