"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KeyChain = void 0;
class KeyChain {
    service;
    account = 'now-sdk';
    constructor(service) {
        this.service = service;
    }
    async getSingleton() {
        return require('keytar');
    }
    async getPassword() {
        return this.getSingleton().then((k) => k.getPassword(this.service, this.account));
    }
    async setPassword(password) {
        return this.getSingleton().then((k) => k.setPassword(this.service, this.account, password));
    }
    async deletePassword() {
        return this.getSingleton().then((k) => k.deletePassword(this.service, this.account));
    }
    /**
     * @deprecated
     */
    async deletePasswordLegacy(account) {
        return this.getSingleton().then((k) => k.deletePassword(this.service, account));
    }
    /**
     * @deprecated
     */
    async findCredentials() {
        return this.getSingleton().then((k) => k.findCredentials(this.service));
    }
}
exports.KeyChain = KeyChain;
//# sourceMappingURL=index.js.map