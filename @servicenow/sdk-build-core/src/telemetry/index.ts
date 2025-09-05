export interface Telemetry {
    sendEvent(eventData: TelemetryEvent | TelemetryEvent[]): Promise<void>
    error(event: string, error: unknown, data?: TelemetryEventData): Promise<void>
    startTimerEvent(name: TelemetryEvent['name']): TimerMetric
}

export interface TimerMetric {
    end(eventData?: Pick<TelemetryEvent, 'appInfo' | 'data'>): TelemetryEvent
}

export type TelemetryEventData = Record<string, unknown>

export type TelemetryEvent = { name: string; appInfo?: { scopeId?: string }; data?: TelemetryEventData }

/**
 * This is a no-op telemetry implementation that does nothing.
 */
export class NoOpTelemetry implements Telemetry {
    startTimerEvent(): TimerMetric {
        return {
            end: () => ({ name: '', data: {} }),
        }
    }
    start = () => Promise.resolve()
    sendEvent = () => Promise.resolve()
    error = () => Promise.resolve()
}
