import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    '0': {
                        table: 'sys_script'
                        id: '12345'
                    }
                    '192f111f0100438481fb5866ea23c54e': {
                        table: 'sys_module'
                        id: '192f111f0100438481fb5866ea23c54e'
                        deleted: true
                    }
                    bom_json: {
                        table: 'sys_module'
                        id: '5de022bf4b4a4d7780b4b256b12032f4'
                    }
                    'lodash@4.17.21/has.js': {
                        table: 'sys_module'
                        id: '706f89682bbd4c8db56c3d587446c1cb'
                    }
                    'lodash@4.17.21/package.json': {
                        table: 'sys_module'
                        id: 'f50738ee010a4b4ba20b000719c93ba6'
                    }
                    'lodash@4.17.21/toUpper.js': {
                        table: 'sys_module'
                        id: '66bc52cf79f344049cda21e38386bd14'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '85ebf9d8990a436d8ad687264a7e38f4'
                    }
                    src_server_script_ts: {
                        table: 'sys_module'
                        id: 'd7f24d4aeef54eacba90eac62dbb194f'
                    }
                }
                deleted: {
                    sys_module: ['192f111f0100438481fb5866ea23c54e']
                }
            }
        }
    }
}
