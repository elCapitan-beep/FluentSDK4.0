export declare class KeyChain {
    private readonly service;
    private readonly account;
    constructor(service: string);
    private getSingleton;
    getPassword(): Promise<string | null>;
    setPassword(password: string): Promise<void>;
    deletePassword(): Promise<boolean>;
    /**
     * @deprecated
     */
    deletePasswordLegacy(account: string): Promise<boolean>;
    /**
     * @deprecated
     */
    findCredentials(): Promise<Array<{
        account: string;
        password: string;
    }>>;
}
