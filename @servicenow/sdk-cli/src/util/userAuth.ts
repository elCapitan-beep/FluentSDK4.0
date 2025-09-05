import type { OAuthCredential, UserTokenCredential, Credential } from '@servicenow/sdk-api'
import type { SessionOrToken } from '../auth'

export function userSessionToCredential(session: SessionOrToken): Credential {
    if (session.type === 'oauth') {
        return {
            type: 'oauth',
            token: session.token_type,
            instanceUrl: new URL(session.instanceUrl),
        } as OAuthCredential
    }

    return {
        type: 'basic',
        token: session.userToken,
        instanceUrl: new URL(session.instanceUrl),
        cookie: getAuthCookie(session),
    } as UserTokenCredential
}

export function getAuthCookie(auth: SessionOrToken) {
    if (auth.type === 'basic' && auth.cookie) {
        return auth.cookie.getCookieStringSync(auth.instanceUrl)
    }

    return undefined
}
