import { useEffect, useRef, useState } from 'react'

export default function SignatureModal({ onConfirm, onCancel, titulo = 'Assinar Documento' }) {
  const [modo, setModo] = useState('pin') // 'pin' | 'canvas' | 'ambos'
  const [pin, setPin] = useState('')
  const [assinatura, setAssinatura] = useState(null)
  const canvasRef = useRef(null)
  const drawing = useRef(false)
  const last = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (modo === 'canvas' || modo === 'ambos') {
      setTimeout(() => initCanvas(), 100)
    }
  }, [modo])

  function initCanvas() {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width
    canvas.height = rect.height
    const ctx = canvas.getContext('2d')
    ctx.strokeStyle = '#022c22'
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    function coords(e) {
      const r = canvas.getBoundingClientRect()
      const cx = e.touches ? e.touches[0].clientX : e.clientX
      const cy = e.touches ? e.touches[0].clientY : e.clientY
      return { x: cx - r.left, y: cy - r.top }
    }

    canvas.onmousedown = (e) => { drawing.current = true; last.current = coords(e) }
    canvas.onmousemove = (e) => {
      if (!drawing.current) return
      const c = coords(e)
      ctx.beginPath(); ctx.moveTo(last.current.x, last.current.y); ctx.lineTo(c.x, c.y); ctx.stroke()
      last.current = c
      setAssinatura(canvas.toDataURL())
    }
    canvas.onmouseup = canvas.onmouseleave = () => { drawing.current = false }
    canvas.ontouchstart = (e) => { drawing.current = true; last.current = coords(e) }
    canvas.ontouchmove = (e) => {
      if (!drawing.current) return
      e.preventDefault()
      const c = coords(e)
      ctx.beginPath(); ctx.moveTo(last.current.x, last.current.y); ctx.lineTo(c.x, c.y); ctx.stroke()
      last.current = c
      setAssinatura(canvas.toDataURL())
    }
    canvas.ontouchend = () => { drawing.current = false }
  }

  function clearCanvas() {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
    setAssinatura(null)
  }

  function handleConfirm() {
    if (modo === 'pin' && !pin) return alert('Digite o PIN.')
    if (modo === 'canvas' && !assinatura) return alert('Desenhe a assinatura.')
    if (modo === 'ambos' && (!pin || !assinatura)) return alert('Preencha o PIN e a assinatura.')
    onConfirm({ pin, assinatura, modo })
  }

  const overlay = { position: 'fixed', inset: 0, background: 'rgba(2,6,23,0.85)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }
  const box = { background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24, width: '100%', maxWidth: 480, fontFamily: 'Inter, sans-serif' }

  return (
    <div style={overlay} onClick={e => e.target === e.currentTarget && onCancel()}>
      <div style={box}>
        <h3 style={{ color: 'white', fontWeight: 'bold', fontSize: 16, marginBottom: 20 }}>
          <i className="fa-solid fa-signature" style={{ color: '#10b981', marginRight: 8 }} />
          {titulo}
        </h3>

        {/* Escolha do modo */}
        <div style={{ marginBottom: 20 }}>
          <p style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', marginBottom: 10 }}>Forma de assinatura</p>
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { id: 'pin', label: 'PIN', icon: 'fa-key' },
              { id: 'canvas', label: 'Desenhar', icon: 'fa-pen-nib' },
              { id: 'ambos', label: 'PIN + Desenho', icon: 'fa-shield-halved' },
            ].map(m => (
              <button key={m.id} onClick={() => { setModo(m.id); setPin(''); setAssinatura(null) }}
                style={{ flex: 1, padding: '8px 4px', borderRadius: 8, border: `1px solid ${modo === m.id ? '#10b981' : '#1e293b'}`, background: modo === m.id ? 'rgba(16,185,129,0.1)' : '#020617', color: modo === m.id ? '#34d399' : '#64748b', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                <i className={`fa-solid ${m.icon}`} style={{ display: 'block', fontSize: 18, marginBottom: 4 }} />
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* PIN */}
        {(modo === 'pin' || modo === 'ambos') && (
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', fontWeight: 600, marginBottom: 6 }}>
              <i className="fa-solid fa-key" style={{ marginRight: 6, color: '#10b981' }} /> PIN de 4 dígitos
            </label>
            <input type="password" maxLength={4} placeholder="••••" value={pin} onChange={e => setPin(e.target.value)}
              style={{ width: '100%', background: '#020617', border: '1px solid #1e293b', borderRadius: 8, padding: '10px 12px', color: 'white', fontSize: 20, textAlign: 'center', fontFamily: 'monospace', letterSpacing: '0.4em', outline: 'none', boxSizing: 'border-box' }} />
          </div>
        )}

        {/* Canvas */}
        {(modo === 'canvas' || modo === 'ambos') && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>
                <i className="fa-solid fa-pen-nib" style={{ marginRight: 6, color: '#10b981' }} /> Assinatura na tela
              </label>
              <button onClick={clearCanvas} style={{ fontSize: 11, color: '#64748b', background: 'none', border: 'none', cursor: 'pointer' }}>Limpar</button>
            </div>
            <div style={{ background: 'white', borderRadius: 8, border: '1px solid #1e293b', overflow: 'hidden', height: 100, position: 'relative' }}>
              <canvas ref={canvasRef} style={{ width: '100%', height: '100%', cursor: 'crosshair', display: 'block', touchAction: 'none' }} />
              {!assinatura && <p style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: 13, pointerEvents: 'none', margin: 0 }}>Desenhe aqui</p>}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button onClick={onCancel} style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1px solid #1e293b', background: '#020617', color: '#94a3b8', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>
            Cancelar
          </button>
          <button onClick={handleConfirm} style={{ flex: 2, padding: '10px', borderRadius: 8, border: 'none', background: '#059669', color: 'white', fontWeight: 'bold', cursor: 'pointer', fontSize: 13 }}>
            <i className="fa-solid fa-check" style={{ marginRight: 6 }} /> Confirmar Assinatura
          </button>
        </div>
      </div>
    </div>
  )
}
