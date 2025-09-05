"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userSessionToCredential = userSessionToCredential;
exports.getAuthCookie = getAuthCookie;
function userSessionToCredential(session) {
    if (session.type === 'oauth') {
        return {
            type: 'oauth',
            token: session.token_type,
            instanceUrl: new URL(session.instanceUrl),
        };
    }
    return {
        type: 'basic',
        token: session.userToken,
        instanceUrl: new URL(session.instanceUrl),
        cookie: getAuthCookie(session),
    };
}
function getAuthCookie(auth) {
    if (auth.type === 'basic' && auth.cookie) {
        return auth.cookie.getCookieStringSync(auth.instanceUrl);
    }
    return undefined;
}
//# sourceMappingURL=userAuth.js.map