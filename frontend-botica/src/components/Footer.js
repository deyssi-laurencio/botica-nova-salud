import React from 'react';

function Footer({
  manejarSuscripcion,
  emailSuscripcion,
  setEmailSuscripcion,
  footerMain,
  footerNewsletter,
  newsInput,
  btnNews,
  footerLinksContainer,
  footerColumn,
  footerP,
  socialIcon,
  footerBottom,
  logoIcon
}) {
  return (
    <footer style={footerMain}>
      <div style={footerNewsletter}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px'
        }}>
          <h3 style={{margin: 0, color: '#004aad'}}>
            Recibe ofertas exclusivas en Huánuco
          </h3>

          <form
            onSubmit={manejarSuscripcion}
            style={{
              display: 'flex',
              gap: '10px',
              flex: 1,
              justifyContent: 'flex-end'
            }}
          >
            <input
              type="email"
              placeholder="Ingresa tu correo real"
              style={newsInput}
              required
              value={emailSuscripcion}
              onChange={(e) => setEmailSuscripcion(e.target.value)}
            />

            <button type="submit" style={btnNews}>
              SUSCRIBIRME
            </button>
          </form>
        </div>
      </div>

      <div style={footerLinksContainer}>
        <div style={footerColumn}>
          <div style={{
            display:'flex',
            alignItems:'center',
            gap:'10px',
            marginBottom:'15px'
          }}>
            <div style={{...logoIcon, fontSize:'14px'}}>NS</div>
            <h3 style={{margin:0}}>Nova Salud</h3>
          </div>

          <p style={footerP}>
            Cuidando tu salud y la de tu familia en la ciudad de Huánuco.
            Calidad y confianza en cada producto.
          </p>
        </div>

        <div style={footerColumn}>
          <h4 style={{marginBottom: '15px'}}>
            Atención al Cliente
          </h4>

          <p style={footerP}>📍 Jr. Dos de Mayo #123, Huánuco</p>
          <p style={footerP}>📞 (062) 512345</p>
          <p style={footerP}>📧 contacto@novasalud.pe</p>
          <p style={footerP}>⏰ Lun - Sáb: 8:00 AM - 10:00 PM</p>
        </div>

        <div style={footerColumn}>
          <h4 style={{marginBottom: '15px'}}>Síguenos</h4>

          <div style={{display: 'flex', gap: '12px'}}>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              style={socialIcon}
            >
              FB
            </a>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              style={socialIcon}
            >
              IG
            </a>

            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noreferrer"
              style={socialIcon}
            >
              TK
            </a>

            <a
              href="https://wa.me/51 997670897"
              target="_blank"
              rel="noreferrer"
              style={socialIcon}
            >
              WA
            </a>
          </div>
        </div>
      </div>

      <div style={footerBottom}>
        © 2026 Nova Salud Boticas - Todos los derechos reservados.
      </div>
    </footer>
  );
}

export default Footer;