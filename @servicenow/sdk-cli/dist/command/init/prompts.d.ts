import type { Arguments } from './index';
import { type Credential, type TemplateInfo, type Templates } from '@servicenow/sdk-api';
export declare function askUserIfTheyWantToUpgrade(): Promise<boolean>;
export declare function getPromptAnswers(context: Arguments, credential: Credential, templates: (TemplateInfo & {
    id: keyof Templates;
})[]): Promise<{
    appName: string;
    packageName: string;
    scopeName: string;
    templateId: keyof Templates;
}>;
export declare function getPromptAnswersForInitConvert(context: Arguments): Promise<{
    scopeName?: string | undefined;
    appName?: string | undefined;
    from?: string | undefined;
    packageName?: string | undefined;
    auth?: string | undefined;
    template?: keyof Templates | undefined;
    sdkVersion?: string | undefined;
    noUpdate?: boolean | undefined;
}>;
