import { type FileSystem, type Telemetry, NoOpTelemetry } from '@servicenow/sdk-build-core'
import { getAppSeeConfig } from '../config'
import { AppSeeClient } from './appsee-telemetry'

export function createTelemetryClient(
    fileSystem: FileSystem,
    sdkDir: string = __dirname,
    instanceUrl?: URL
): Telemetry {
    const { APPSEE_API_KEY, APPSEE_AUTH_KEY, APPSEE_URL } = getAppSeeConfig()

    if (process.env['NODE_ENV'] === 'test' || !APPSEE_API_KEY || !APPSEE_AUTH_KEY || !APPSEE_URL) {
        return new NoOpTelemetry()
    }

    const hostname = instanceUrl?.hostname

    return new AppSeeClient(
        { APIKey: APPSEE_API_KEY, APIAuth: APPSEE_AUTH_KEY, BaseUrl: APPSEE_URL },
        {
            sdkDir,
            fs: fileSystem,
            hostname,
        }
    )
}
