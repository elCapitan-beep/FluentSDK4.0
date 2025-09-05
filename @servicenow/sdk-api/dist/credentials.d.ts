type BaseCredential = {
    instanceUrl: URL;
};
export type UserTokenCredential = BaseCredential & {
    type: 'basic';
    token?: string;
    cookie?: string;
};
export type OAuthCredential = BaseCredential & {
    type: 'oauth';
    token: string;
};
export type Credential = UserTokenCredential | OAuthCredential;
export {};
