import * as os from 'os'
import {
    type FileSystem,
    type Package,
    parsePackageJson,
    crypto,
    type Telemetry,
    type TimerMetric,
    type TelemetryEvent,
    type TelemetryEventData,
} from '@servicenow/sdk-build-core'
import ciInfo from 'ci-info'
import { findRoot } from '../util/fshelpers'

const NETWORK_TIMEOUT_MS = 2000

type InstanceSettings = {
    APIKey: string
    APIAuth: string
    BaseUrl: string
}

type Session = {
    SessionId: string
    ClientId: string
    TabId: string
}

enum DatapointType {
    Page = 0,
    Event = 1,
    User = 2,
    PerformanceTrace = 3,
}

type Datapoint = {
    t: DatapointType

    /**
     * Epoch time in milliseconds
     */
    d: number

    /**
     * Event name
     */
    n: string

    /**
     * Event properties
     */
    p?: Record<string, unknown>
}

type HeartbeatBody = {
    SessionId: string
    DataPoints: Datapoint[]
    TabId: string
    ClientTime: string
    ConfigReceivedTime: string
}

function generateHexString() {
    // biome-ignore lint/style/noRestrictedImports: TODO: can we replace with our path module?
    const crypto = require('crypto')
    return crypto.randomBytes(16).toString('hex')
}

async function getUserHash() {
    const user = `${os.userInfo().username}:${os.hostname()}`
    if (!user) {
        return 'unknown'
    }

    const bytes = new TextEncoder().encode(user)
    const byteHash = await crypto.subtle.digest('SHA-256', bytes)
    return Buffer.from(byteHash).toString('hex')
}

export class AppSeeClient implements Telemetry {
    private session?: Session
    private pkg?: Package
    private userId?: string

    constructor(
        private readonly config: InstanceSettings,
        private readonly project: { sdkDir: string; fs: FileSystem; hostname?: string | undefined }
    ) {}

    async start(): Promise<void> {
        if (this.session) {
            return
        }

        this.userId = await getUserHash()

        this.pkg = parsePackageJson(findRoot(this.project.sdkDir, this.project.fs), this.project.fs)

        const tabId = generateHexString()
        const body = {
            RequestId: generateHexString(),
            TabId: tabId,
            SystemLocale: (process.env['LANG'] || 'unknown').split('.')[0],
            AppUserId: this.userId,
            ScreenHeight: 0,
            ScreenWidth: 0,
            ClientTime: new Date().toISOString(),
            TrackingLevel: 'Full',
        }

        try {
            const response = await fetch(new URL('/web/config', this.config.BaseUrl), {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify(body),
                signal: AbortSignal.timeout(NETWORK_TIMEOUT_MS),
            })

            const bodyResponse = await response.json()
            if (response.ok) {
                this.session = { ...bodyResponse, TabId: tabId }
            } else {
                throw new Error(`Failed to start session with status ${response.status}: ${bodyResponse.Error}`)
            }
        } catch (_error) {
            //ignore
        }
    }

    public async sendEvent(events: TelemetryEvent | TelemetryEvent[]): Promise<void> {
        await this.start()

        //Check if we have a session
        if (!this.session) {
            return
        }

        const defaultValues = this.getDefaultDataValues()
        const eventData = Array.isArray(events) ? events : [events]
        const now = Date.now()
        const hostname = this.project.hostname ? { hostname: this.project.hostname } : {}

        const dataPoints = eventData.map<Datapoint>((d) => ({
            t: DatapointType.Event,
            d: now,
            n: d.name,
            p: { scopeId: d.appInfo?.scopeId, ...hostname, ...defaultValues, ...d.data },
        }))

        const userProps = this.applyCITelemetry({ ...hostname })

        dataPoints.push({
            t: DatapointType.User,
            d: now,
            n: this.userId!,
            p: userProps,
        })

        const body: HeartbeatBody = {
            SessionId: this.session.SessionId,
            DataPoints: dataPoints,
            TabId: this.session.TabId || '0',
            ClientTime: new Date().toISOString(),
            ConfigReceivedTime: new Date().toISOString(),
        }

        try {
            await fetch(new URL('/web/heartbeat', this.config.BaseUrl), {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify(body),
                signal: AbortSignal.timeout(NETWORK_TIMEOUT_MS),
            })
        } catch (_error) {
            //ignore errors from telemetry
        }
    }

    startTimerEvent(name: TelemetryEvent['name']): TimerMetric {
        return new AppSeeTimerMetric(name)
    }

    public async error(event: string, error: unknown, data?: TelemetryEventData) {
        await this.sendEvent([
            {
                name: 'error',
                data: {
                    event,
                    ...(error instanceof Error
                        ? {
                              name: error.name,
                              message: error.message,
                              stack: error.stack,
                          }
                        : { message: error?.toString() }),
                    ...data,
                },
            },
        ])
    }

    private getHeaders() {
        return {
            APIKey: this.config.APIKey,
            APIAuth: this.config.APIAuth,
            BrowserId: '0',
            ClientId: this.session?.ClientId || '0',
            Version: this.pkg?.version || 'unknown',
            'Content-Type': 'application/json',
        }
    }

    private getDefaultDataValues() {
        const defaultValues: TelemetryEventData = {
            os: os.type(),
            version: this.pkg?.version || 'unknown',
            nodeVersion: process.version,
        }

        return this.applyCITelemetry(defaultValues)
    }

    private applyCITelemetry(data: TelemetryEventData) {
        if (ciInfo.isCI) {
            return { ...data, ci: true, ciName: ciInfo.name, ciPR: ciInfo.isPR }
        }

        return data
    }
}

class AppSeeTimerMetric implements TimerMetric {
    private readonly startTime: number

    constructor(private readonly name: TelemetryEvent['name']) {
        this.startTime = Date.now()
    }

    getDurationMs() {
        const now = Date.now()
        return {
            duration: now - this.startTime,
            now,
        }
    }

    end(eventData?: Pick<TelemetryEvent, 'appInfo' | 'data'>): TelemetryEvent {
        const durationMs = Date.now() - this.startTime
        /**
         * Create a an event containing the duration and all checkpoint durations
         */

        return {
            name: this.name,
            appInfo: eventData?.appInfo || {},
            data: {
                ...eventData?.data,
                durationMs,
            },
        }
    }
}
