import Keycloak from 'keycloak-js'

const keycloak = new Keycloak({
    url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080',
    realm: 'login',
    clientId: 'app-frontend',
})

// Variable para almacenar la promesa del popup login
let popupLoginPromise = null
let popupWindow = null

export const initKeycloak = (onAppReady) => {
    const initConfig = {
        onLoad: 'check-sso',
        checkLoginIframe: false,
    }

    keycloak.init(initConfig).then((auth) => {
        if (auth) {
            console.log('✅ Keycloak autenticado')
            console.log('👤 Usuario:', keycloak.tokenParsed?.preferred_username)
        } else {
            console.log('ℹ️ Keycloak no autenticado')
            
            // Verificar si hay tokens de respaldo del login QR
            const backupToken = localStorage.getItem('kc-token-backup')
            const backupRefresh = localStorage.getItem('kc-refresh-token-backup')
            
            if (backupToken) {
                console.log('🔐 Restaurando sesión desde backup QR...')
                try {
                    keycloak.token = backupToken
                    keycloak.refreshToken = backupRefresh
                    const payload = JSON.parse(atob(backupToken.split('.')[1]))
                    keycloak.tokenParsed = payload
                    keycloak.authenticated = true
                    keycloak.subject = payload.sub
                    
                    console.log('✅ Sesión restaurada para:', payload.preferred_username)
                } catch (e) {
                    console.error('❌ Error al restaurar sesión:', e)
                    localStorage.removeItem('kc-token-backup')
                    localStorage.removeItem('kc-refresh-token-backup')
                }
            }
        }
        
        // Llamar al callback para montar la aplicación Vue
        if (onAppReady) {
            onAppReady()
        }
    }).catch((err) => {
        console.error('❌ Error al inicializar Keycloak:', err)
    })

}

export const logout = () => {
    keycloak.logout({
        redirectUri: window.location.origin
    })
}

/**
 * Login tradicional con redirección
 */
export const login = () => {
    keycloak.login()
}

/**
 * Login con ventana emergente (popup)
 * @returns {Promise<boolean>} - Retorna true si la autenticación fue exitosa
 */
export const loginWithPopup = () => {
    return new Promise((resolve, reject) => {
        // Configuración del popup
        const popupWidth = 500
        const popupHeight = 600
        const left = window.screenX + (window.outerWidth - popupWidth) / 2
        const top = window.screenY + (window.outerHeight - popupHeight) / 2
        
        // Construir la URL de autenticación de Keycloak
        const redirectUri = window.location.origin + '/popup-callback.html'
        const loginUrl = keycloak.createLoginUrl({
            redirectUri: redirectUri
        })

        // Abrir el popup
        popupWindow = window.open(
            loginUrl,
            'keycloak-login-popup',
            `width=${popupWidth},height=${popupHeight},left=${left},top=${top},resizable=yes,scrollbars=yes,status=yes`
        )

        if (!popupWindow) {
            reject(new Error('No se pudo abrir la ventana emergente. Por favor, permite las ventanas emergentes para este sitio.'))
            return
        }

        // Función para manejar los mensajes del popup
        const handleMessage = async (event) => {
            // Verificar el origen del mensaje
            if (event.origin !== window.location.origin) {
                return
            }

            if (event.data && event.data.type === 'keycloak-popup-callback') {
                // Remover el listener
                window.removeEventListener('message', handleMessage)
                
                // Cerrar el popup si aún está abierto
                if (popupWindow && !popupWindow.closed) {
                    popupWindow.close()
                }
                popupWindow = null

                try {
                    // Extraer el código de autorización de la URL
                    const callbackUrl = new URL(event.data.url)
                    const code = callbackUrl.searchParams.get('code')
                    const state = callbackUrl.searchParams.get('state')
                    const sessionState = callbackUrl.searchParams.get('session_state')

                    if (code) {
                        // Re-inicializar Keycloak para procesar el código
                        // Esto intercambiará el código por tokens
                        await keycloak.init({
                            onLoad: 'check-sso',
                            checkLoginIframe: false,
                            // Pasamos la información del callback para que Keycloak procese el código
                            redirectUri: redirectUri
                        })

                        // Si la inicialización no autentica automáticamente,
                        // intentamos con login silencioso o verificamos el estado
                        if (keycloak.authenticated) {
                            resolve(true)
                        } else {
                            // Intentar actualizar el token o reiniciar
                            // A veces necesitamos forzar una verificación
                            const authenticated = await forceTokenRefresh()
                            resolve(authenticated)
                        }
                    } else {
                        // Verificar si hay error en la URL
                        const error = callbackUrl.searchParams.get('error')
                        if (error) {
                            reject(new Error(`Error de autenticación: ${error}`))
                        } else {
                            reject(new Error('No se recibió código de autorización'))
                        }
                    }
                } catch (error) {
                    reject(error)
                }
            }
        }

        // Escuchar mensajes del popup
        window.addEventListener('message', handleMessage)

        // Verificar periódicamente si el popup fue cerrado manualmente
        const checkPopupClosed = setInterval(() => {
            if (popupWindow && popupWindow.closed) {
                clearInterval(checkPopupClosed)
                window.removeEventListener('message', handleMessage)
                popupWindow = null
                
                // Verificar si se autenticó antes de cerrar
                if (!keycloak.authenticated) {
                    reject(new Error('La ventana de autenticación fue cerrada'))
                }
            }
        }, 500)

        // Timeout de seguridad (5 minutos)
        setTimeout(() => {
            clearInterval(checkPopupClosed)
            window.removeEventListener('message', handleMessage)
            if (popupWindow && !popupWindow.closed) {
                popupWindow.close()
            }
            if (!keycloak.authenticated) {
                reject(new Error('Tiempo de espera agotado para la autenticación'))
            }
        }, 300000)
    })
}

/**
 * Fuerza la actualización/verificación del token
 */
const forceTokenRefresh = async () => {
    try {
        // Intentar actualizar el token
        const refreshed = await keycloak.updateToken(30)
        return keycloak.authenticated
    } catch (error) {
        console.error('Error al actualizar token:', error)
        return false
    }
}

/**
 * Login con popup - Versión simplificada usando adapter interno
 * Esta versión aprovecha mejor el adapter de keycloak-js
 */
export const loginWithPopupSimple = async () => {
    const popupWidth = 500
    const popupHeight = 600
    const left = window.screenX + (window.outerWidth - popupWidth) / 2
    const top = window.screenY + (window.outerHeight - popupHeight) / 2
    
    const redirectUri = window.location.origin + '/popup-callback.html'
    
    // createLoginUrl puede retornar una Promise en versiones recientes de keycloak-js
    let loginUrl = keycloak.createLoginUrl({ redirectUri })
    if (loginUrl instanceof Promise) {
        loginUrl = await loginUrl
    }

    return new Promise((resolve, reject) => {
        const popup = window.open(
            loginUrl,
            'keycloak-login',
            `width=${popupWidth},height=${popupHeight},left=${left},top=${top}`
        )

        if (!popup) {
            reject(new Error('Popup bloqueado. Habilita las ventanas emergentes.'))
            return
        }

        const handleMessage = async (event) => {
            if (event.origin !== window.location.origin) return
            if (event.data?.type !== 'keycloak-popup-callback') return

            window.removeEventListener('message', handleMessage)
            clearInterval(interval)
            
            if (!popup.closed) popup.close()

            // La forma más confiable es recargar la página para que keycloak-js
            // procese la nueva sesión desde las cookies
            // Resolvemos con true para indicar éxito y luego recargamos
            resolve(true)
            
            // Pequeño delay para asegurar que el popup se cerró
            setTimeout(() => {
                window.location.reload()
            }, 100)
        }

        window.addEventListener('message', handleMessage)

        // Monitorear cierre manual del popup
        const interval = setInterval(() => {
            if (popup.closed) {
                clearInterval(interval)
                window.removeEventListener('message', handleMessage)
                // No rechazar inmediatamente, verificar si se autenticó
                setTimeout(() => {
                    if (!keycloak.authenticated) {
                        resolve(false)
                    }
                }, 1000)
            }
        }, 500)
    })
}

export const isAuthenticated = () => {
    return keycloak.authenticated
}

export const getUsername = () => {
    return keycloak.tokenParsed?.preferred_username || keycloak.tokenParsed?.name || 'Usuario'
}

export const getToken = () => {
    return keycloak.token
}

/**
 * Actualiza el token si está próximo a expirar
 * @param {number} minValidity - Segundos mínimos de validez
 */
export const updateToken = (minValidity = 30) => {
    return keycloak.updateToken(minValidity)
}

/**
 * Inicializa Keycloak con un token existente (usado en login QR con Token Exchange)
 * Este token ya viene del cliente correcto (app-frontend) gracias al Token Exchange,
 * por lo que Keycloak puede establecer la sesión correctamente
 * @param {string} token - Access token de Keycloak (ya intercambiado para app-frontend)
 * @param {string} refreshToken - Refresh token de Keycloak (opcional)
 */
export const initWithToken = async (token, refreshToken = null) => {
    try {
        console.log('🔐 Iniciando sesión con token intercambiado...')
        
        // Validar que el token sea válido
        const tokenParts = token.split('.')
        if (tokenParts.length !== 3) {
            throw new Error('Token inválido: formato incorrecto')
        }
        
        // Parsear para verificar contenido
        const payload = JSON.parse(atob(tokenParts[1]))
        console.log('✅ Token válido para:', payload.preferred_username)
        console.log('📋 Token emitido para cliente:', payload.azp || payload.aud)
        
        // Configurar el token en la instancia de Keycloak
        keycloak.token = token
        keycloak.refreshToken = refreshToken
        keycloak.tokenParsed = payload
        keycloak.authenticated = true
        keycloak.subject = payload.sub
        
        if (refreshToken) {
            try {
                const refreshParts = refreshToken.split('.')
                if (refreshParts.length === 3) {
                    keycloak.refreshTokenParsed = JSON.parse(atob(refreshParts[1]))
                }
            } catch (e) {
                console.warn('⚠️ Error al parsear refreshToken:', e)
            }
        }
        
        // Configurar renovación automática de token
        if (refreshToken) {
            keycloak.onTokenExpired = () => {
                console.log('⏰ Token expirado, renovando...')
                keycloak.updateToken(30).then((refreshed) => {
                    if (refreshed) {
                        console.log('✅ Token renovado exitosamente')
                        // Guardar el nuevo token en localStorage
                        localStorage.setItem('kc-token-backup', keycloak.token)
                        if (keycloak.refreshToken) {
                            localStorage.setItem('kc-refresh-token-backup', keycloak.refreshToken)
                        }
                    }
                }).catch((error) => {
                    console.error('❌ No se pudo renovar el token:', error)
                    console.log('🚪 Cerrando sesión...')
                    keycloak.logout()
                })
            }
        }
        
        console.log('✅ Keycloak configurado exitosamente')
        console.log('📊 authenticated:', keycloak.authenticated)
        console.log('🔑 token presente:', !!keycloak.token)
        console.log('🔄 refresh token presente:', !!keycloak.refreshToken)
        
        // Guardar tokens en localStorage como respaldo
        try {
            localStorage.setItem('kc-token-backup', token)
            if (refreshToken) {
                localStorage.setItem('kc-refresh-token-backup', refreshToken)
            }
            console.log('💾 Tokens guardados en localStorage')
        } catch (e) {
            console.warn('⚠️ No se pudo guardar en localStorage:', e)
        }
        
        return true
    } catch (error) {
        console.error('❌ Error al procesar token:', error)
        return false
    }
}

export default keycloak
