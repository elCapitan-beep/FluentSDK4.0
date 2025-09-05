"use strict";
// import chalk = require('chalk')
// import { logger } from '../logger'
// import * as fs from 'fs'
Object.defineProperty(exports, "__esModule", { value: true });
// const commandsForUpdateCheck = ['build', 'install', 'deploy', 'dependencies']
// export function logUpdateMessage(command: string) {
//     if (!commandsForUpdateCheck.includes(command)) {
//         return
//     }
//     const workingDir = nowConfigDir(fs)
//     if (!workingDir) {
//         return
//     }
//     const info = shouldLogUpgradeInfo(__dirname, fs, logger, workingDir)
//     if (info.result) {
//         formatAndLogMessage(info.latest_version)
//         return
//     }
//     checkForLatestVersion(fs, logger)
// }
// function formatAndLogMessage(latest_version: string) {
//     const consoleColumns = process.stdout.columns || 80
//     const messageLength = Math.min(60, consoleColumns)
//     const whiteSpaceLength = Math.max((consoleColumns - messageLength) / 2, 0)
//     const whiteSpace = ` `.repeat(whiteSpaceLength)
//     const lineBreak = `${'='.repeat(messageLength)}`
//     console.log(`${whiteSpace}${chalk.yellow(lineBreak)}`)
//     console.log(`${whiteSpace}${chalk.green(`       A new version (${latest_version}) of the SDK is available`)}`)
//     console.log(`${whiteSpace}${chalk.green(`           Run "now-sdk upgrade" to update!`)}`)
//     console.log(`${whiteSpace}${chalk.yellow(lineBreak)}`)
// }
//# sourceMappingURL=index.js.map