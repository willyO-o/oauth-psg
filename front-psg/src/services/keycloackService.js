import Keycloak from 'keycloak-js'

const keycloak = new Keycloak({
    url: 'http://keycloak.posgradoupea.edu.bo',
    realm: 'login',
    clientId: 'app-frontend',
})

export const initKeycloak = (onAppReady) => {
    keycloak.init({
        // onLoad: 'login-required', //bloquea la app hasta loguearse
        onLoad: 'check-sso', //no bloquea la app, pero si no esta logueado no deja acceder a rutas protegidas
        // silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
        // silentCheckSsoRedirectUri: window.location.origin + '/dashboard',
        checkLoginIframe: false,
    }).then((auth) => {
        if (auth) {
            console.log('Authenticated')
        } else {
            console.log('Not authenticated')
        }
        // Llamar al callback para montar la aplicación Vue
        if (onAppReady) {
            onAppReady()
        }
    }).catch((err) => {
        console.error('Keycloak initialization error:', err)
    })

}

export const logout = () => {
    keycloak.logout({
        redirectUri: window.location.origin
    })
}

export const login = () => {
    keycloak.login()
}

export const isAuthenticated = () => {
    return keycloak.authenticated
}

export const getUsername = () => {
    return keycloak.tokenParsed?.preferred_username || keycloak.tokenParsed?.name || 'Usuario'
}

export default keycloak