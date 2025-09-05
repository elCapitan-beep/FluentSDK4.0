import type { Credential } from '@servicenow/sdk-api';
import type { SessionOrToken } from '../auth';
export declare function userSessionToCredential(session: SessionOrToken): Credential;
export declare function getAuthCookie(auth: SessionOrToken): string | undefined;
