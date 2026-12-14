import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { guardarSesion, renovarSesion } from '../../data/authService'
import {
  AUTH_SESSION_CHANGED_EVENT,
  AUTH_SESSION_EXPIRED_EVENT,
  expirarAccessToken,
  obtenerAccessToken,
  obtenerExpiracionAccessToken,
} from '../../data/apiClient'

const MENSAJE_SESION_EXPIRADA =
  'Tu sesión expiró o dejó de ser válida. Inicia sesión nuevamente.'

function AuthSessionMonitor() {
  const navigate = useNavigate()

  useEffect(() => {
    let timer: number | undefined
    const refreshLeadTime = 60_000

    function cancelarTemporizador() {
      if (timer !== undefined) {
        window.clearTimeout(timer)
        timer = undefined
      }
    }

    function irAlLogin() {
      cancelarTemporizador()
      navigate('/login', {
        replace: true,
        state: { mensaje: MENSAJE_SESION_EXPIRADA },
      })
    }

    async function renovarToken() {
      const tokenAnterior = obtenerAccessToken()
      if (!tokenAnterior) return

      try {
        const sesionRenovada = await renovarSesion()
        if (obtenerAccessToken() !== tokenAnterior) return
        guardarSesion(sesionRenovada)
      } catch {
        const expiration = obtenerExpiracionAccessToken()
        if (expiration === null || !obtenerAccessToken()) return

        timer = window.setTimeout(
          expirarAccessToken,
          Math.max(0, expiration - Date.now()),
        )
      }
    }

    function programarExpiracion() {
      cancelarTemporizador()
      if (!obtenerAccessToken()) return

      const expiration = obtenerExpiracionAccessToken()
      if (expiration === null) {
        expirarAccessToken()
        return
      }

      const remaining = expiration - Date.now()
      const refreshDelay = Math.max(
        0,
        remaining - Math.min(refreshLeadTime, remaining / 2),
      )
      timer = window.setTimeout(
        () => void renovarToken(),
        refreshDelay,
      )
    }

    window.addEventListener(AUTH_SESSION_CHANGED_EVENT, programarExpiracion)
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, irAlLogin)
    programarExpiracion()

    return () => {
      cancelarTemporizador()
      window.removeEventListener(
        AUTH_SESSION_CHANGED_EVENT,
        programarExpiracion,
      )
      window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, irAlLogin)
    }
  }, [navigate])

  return null
}

export default AuthSessionMonitor
