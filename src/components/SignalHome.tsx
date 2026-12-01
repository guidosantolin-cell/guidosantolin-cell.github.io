import type { ReactNode } from 'react'
import './signal-home.css'

const assets = '/case-studies/signal-personalizado/assets/home'

function HomeAsset({ name, className = '' }: { name: string; className?: string }) {
  return <img className={className} src={`${assets}/${name}.svg`} alt="" />
}

/** Context around the existing minicard, from the market-specific Figma Home. */
export function SignalHome({ children, brazil = false }: { children: ReactNode; brazil?: boolean }) {
  return <div className={`signal-home${brazil ? ' signal-home-br' : ''}`} aria-label={`Home de Mercado Pago · ${brazil ? 'Brasil' : 'México'}`}>
    <HomeAsset name={brazil ? 'br-background' : 'background'} className="signal-home-background" />
    <div className="signal-home-status" aria-hidden="true">
      <span>{brazil ? '9:30' : '9:41'}</span>
      {brazil ? <HomeAsset name="br-camera" className="signal-home-android-camera" /> : <div className="signal-home-island"><HomeAsset name="camera" /><img src={`${assets}/camera-lens.png`} alt="" /></div>}
      <div className="signal-home-status-icons"><HomeAsset name={brazil ? 'br-wifi' : 'signal'} /><HomeAsset name={brazil ? 'br-signal' : 'wifi'} /><HomeAsset name={brazil ? 'br-battery' : 'battery'} /></div>
    </div>
    <div className="signal-home-header" aria-hidden="true">
      <div className="signal-home-profile"><img src={`${assets}/${brazil ? 'br-avatar' : 'avatar'}.png`} alt="" /><strong>{brazil ? 'Olá, Paulo' : 'Olá Paulo'}</strong></div>
      <div className="signal-home-header-icons"><span><HomeAsset name={brazil ? 'br-search' : 'search'} /></span><span><HomeAsset name={brazil ? 'br-notifications' : 'notifications'} /></span></div>
    </div>
    <div className="signal-home-content">
      <div className="signal-home-banking" aria-label="Saldo de ejemplo">
        <div className="signal-home-tabs" aria-hidden="true"><span className="signal-home-tab-active">Saldo<HomeAsset name="corner" /></span>{(brazil ? ['Cofrinhos', 'Investimentos', 'Cripto'] : ['Apartados', 'Criptomonedas']).map(tab => <span key={tab}>{tab}</span>)}</div>
        <div className="signal-home-bank-panel">
          <div className="signal-home-balance">
            <div className="signal-home-balance-row"><div className="signal-home-money"><span>{brazil ? 'R$' : '$'} 0</span><span className="signal-home-eye"><HomeAsset name="visibility" /></span></div><span className="signal-home-textlink">{brazil ? 'Extrato' : 'Entrar'}<HomeAsset name="arrow" /></span></div>
            <p>{brazil ? '↑ 100% do CDI' : '↑ Generando ganancias del 13% anual 🔥'}</p>
          </div>
          {brazil ? <div className="signal-home-income signal-home-income-br"><div><strong>Garanta o melhor rendimento</strong><span className="signal-home-chevron"><HomeAsset name="chevron" /></span></div><div><p>Deposite R$ 1.000 todo mês para ter <strong>105% do CDI. 🔥</strong></p><span className="signal-home-deposit">Depositar</span></div></div> : <>
            <div className="signal-home-income"><div><p>Conoce cómo ingresar dinero y <strong>recibir ganancias todos los días</strong></p><span className="signal-home-chevron"><HomeAsset name="chevron" /></span></div><span className="signal-home-deposit">Ingresar dinero</span></div>
            <div className="signal-home-debit"><strong>Tarjeta Debit Mastercard®</strong><span className="signal-home-debit-logos"><HomeAsset name="mastercard" /><HomeAsset name="mercado-logo" /></span><span className="signal-home-chevron"><HomeAsset name="chevron" /></span></div>
          </>}
        </div>
      </div>
      <div className="signal-home-minicard">{children}</div>
      <div className="signal-home-following" aria-hidden="true"><h4>Empréstimos</h4><span className="signal-home-textlink">Consultar<HomeAsset name="arrow" /></span></div>
    </div>
    <div className="signal-home-tabbar" aria-hidden="true">
      <div className="signal-home-nav-items">
        <span className="signal-home-nav-active"><HomeAsset name="home" />Conta</span>
        <span><span className="signal-home-nav-icon"><HomeAsset name={brazil ? 'br-cards' : 'cards'} /></span>Cartões</span>
        <span className="signal-home-nav-pix"><span><HomeAsset name={brazil ? 'br-pix' : 'pix'} /></span>Pix</span>
        <span><span className="signal-home-nav-icon"><HomeAsset name={brazil ? 'br-payments' : 'payments'} /></span>Pagamentos</span>
        <span><HomeAsset name={brazil ? 'br-more' : 'more'} />Mais</span>
      </div>
      <div className="signal-home-bottom-indicator" />
    </div>
  </div>
}

/** Non-interactive gallery thumbnail; the full player uses the same phone shell. */
export function SignalHomePreview({ children, brazil = false }: { children: ReactNode; brazil?: boolean }) {
  return <div className="signal-home-preview" aria-hidden="true" inert><div className="signal-phone-shell"><SignalHome brazil={brazil}>{children}</SignalHome></div></div>
}
