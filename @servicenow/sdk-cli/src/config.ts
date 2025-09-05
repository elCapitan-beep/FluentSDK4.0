import { config } from 'dotenv'
// biome-ignore lint/style/noRestrictedImports: TODO: can we replace with our path module?
import path from 'path'

config({ path: path.resolve(__dirname, '..', '.env') }) as AppSeeConfiguration

export const getAppSeeConfig = (): AppSeeConfiguration => {
    return {
        APPSEE_API_KEY: process.env['APPSEE_API_KEY'] as string,
        APPSEE_AUTH_KEY: process.env['APPSEE_AUTH_KEY'] as string,
        APPSEE_URL: process.env['APPSEE_URL'] as string,
    }
}

export type AppSeeConfiguration = {
    APPSEE_API_KEY: string
    APPSEE_AUTH_KEY: string
    APPSEE_URL: string
}
