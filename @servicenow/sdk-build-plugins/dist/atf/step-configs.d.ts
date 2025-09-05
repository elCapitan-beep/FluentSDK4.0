import type { ATFType, StandardStepValues } from '@servicenow/sdk-core/runtime/app';
export type ATFVariableInfo = {
    field: string;
    inputVariableId: string;
    type: string;
    order: number;
    default?: any;
};
export type Category = keyof ATFType;
type FunctionParameters<F> = F extends (inputs: infer P) => any ? P extends object ? Exclude<keyof P, keyof StandardStepValues> : never : never;
type ToRecordStepMetadata = {
    [C in keyof ATFType]: {
        [FunctionName in keyof ATFType[C]]: {
            name: string;
            stepConfigId: string;
            variables: {
                [K in FunctionParameters<ATFType[C][FunctionName]>]: ATFVariableInfo;
            };
            defaultTimeout?: string;
        };
    };
};
export declare const ToRecordStepConfigs: ToRecordStepMetadata;
export type ToShapeStepMetadata = Record<string, {
    name: string;
    stepConfig: string;
    callName: string;
    fun: string;
    variables: Record<string, {
        name: string;
        field: string;
        type: string;
        default?: any;
    }>;
}>;
export declare const ToShapeStepConfigs: ToShapeStepMetadata;
export {};
