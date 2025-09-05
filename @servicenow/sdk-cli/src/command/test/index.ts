import type { Argv, CommandModule } from 'yargs'
import { install } from '../install'
import { transform } from '../transform'
import { init } from '../init'

export const TEST_COMMAND = 'test'

export const test: CommandModule<unknown, any> = {
    describe: 'Test command for development and testing purposes',
    builder: (yargs: Argv) => {
        return yargs
            .option('host', {
                describe: 'Target host for application installation',
                type: 'string',
            })
            .option('username', {
                describe: 'The username to authenticate with host',
                type: 'string',
            })
            .option('password', {
                describe: 'The password to authenticate with host',
                type: 'string',
            })
            .command(install)
            .command(transform)
            .command(init)
            .demandCommand(1)
            .check((args) => {
                const { username, password, host } = args
                if (!username || !password || !host) {
                    throw new Error('Missing required arguments, please provide username, password and host')
                }
                return true
            })
    },
    handler: async (): Promise<void> => {},
}
