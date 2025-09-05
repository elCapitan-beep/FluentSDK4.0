import { type FileSystem, type Telemetry, type TimerMetric, type TelemetryEvent, type TelemetryEventData } from '@servicenow/sdk-build-core';
type InstanceSettings = {
    APIKey: string;
    APIAuth: string;
    BaseUrl: string;
};
export declare class AppSeeClient implements Telemetry {
    private readonly config;
    private readonly project;
    private session?;
    private pkg?;
    private userId?;
    constructor(config: InstanceSettings, project: {
        sdkDir: string;
        fs: FileSystem;
        hostname?: string | undefined;
    });
    start(): Promise<void>;
    sendEvent(events: TelemetryEvent | TelemetryEvent[]): Promise<void>;
    startTimerEvent(name: TelemetryEvent['name']): TimerMetric;
    error(event: string, error: unknown, data?: TelemetryEventData): Promise<void>;
    private getHeaders;
    private getDefaultDataValues;
    private applyCITelemetry;
}
export {};
