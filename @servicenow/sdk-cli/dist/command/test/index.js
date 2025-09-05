"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.test = exports.TEST_COMMAND = void 0;
const install_1 = require("../install");
const transform_1 = require("../transform");
const init_1 = require("../init");
exports.TEST_COMMAND = 'test';
exports.test = {
    describe: 'Test command for development and testing purposes',
    builder: (yargs) => {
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
            .command(install_1.install)
            .command(transform_1.transform)
            .command(init_1.init)
            .demandCommand(1)
            .check((args) => {
            const { username, password, host } = args;
            if (!username || !password || !host) {
                throw new Error('Missing required arguments, please provide username, password and host');
            }
            return true;
        });
    },
    handler: async () => { },
};
//# sourceMappingURL=index.js.map