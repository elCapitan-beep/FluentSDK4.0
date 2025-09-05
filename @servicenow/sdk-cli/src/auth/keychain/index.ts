export class KeyChain {
    private readonly account = 'now-sdk'
    constructor(private readonly service: string) {}

    private async getSingleton() {
        return require('keytar') as typeof import('keytar')
    }

    async getPassword(): Promise<string | null> {
        return this.getSingleton().then((k) => k.getPassword(this.service, this.account))
    }

    async setPassword(password: string): Promise<void> {
        return this.getSingleton().then((k) => k.setPassword(this.service, this.account, password))
    }

    async deletePassword(): Promise<boolean> {
        return this.getSingleton().then((k) => k.deletePassword(this.service, this.account))
    }

    /**
     * @deprecated
     */
    async deletePasswordLegacy(account: string): Promise<boolean> {
        return this.getSingleton().then((k) => k.deletePassword(this.service, account))
    }

    /**
     * @deprecated
     */
    async findCredentials(): Promise<Array<{ account: string; password: string }>> {
        return this.getSingleton().then((k) => k.findCredentials(this.service))
    }
}
