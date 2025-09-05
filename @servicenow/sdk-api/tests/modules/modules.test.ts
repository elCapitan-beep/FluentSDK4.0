import { type BuildResultSuccess, Orchestrator, Project } from '../../src'
import { path } from '@servicenow/sdk-build-core'
import * as fs from 'fs/promises'

describe('Modules tests', () => {
    test('Package JSON wired up', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'javascript-only')
        const project = new Project({ rootDir })
        project.registerExplicitId('sys_module', 'package_json', '11111')

        const output = Object.fromEntries(
            (await project.getOutput()).map((file) => [path.relative(rootDir, file.path), file.content])
        )

        expect(output['dist/app/scope/sys_app_11111111111111111111111111111111.xml']).toMatch(
            '<package_json>sn_app_a/javascript-only/0.0.1/package.json</package_json>'
        )

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch(
            '<path>sn_app_a/javascript-only/0.0.1/package.json</path>'
        )
    })

    test('JavaScript only', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'javascript-only')
        const project = new Project({ rootDir })
        project.registerExplicitId('sys_module', 'src_server_script_js', '11111')
        project.registerExplicitId('sys_module', 'package_json', '11112')

        const output = Object.fromEntries(
            (await project.getOutput()).map((file) => [path.relative(rootDir, file.path), file.content])
        )

        expect(output['dist/app/update/sys_script_12345.xml']).toMatch(
            "require('sn_app_a/javascript-only/0.0.1/src/server/script.js')"
        )

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch(
            '<path>sn_app_a/javascript-only/0.0.1/src/server/script.js</path>'
        )
        expect(output['dist/app/update/sys_module_11112.xml']).toMatch(
            '<path>sn_app_a/javascript-only/0.0.1/package.json</path>'
        )

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch('<external_source>false</external_source>')

        expect(
            output['dist/app/update/sys_module_11111.xml']
        ).toMatch(`<content><![CDATA[import { gs } from '@servicenow/glide'

export function rule(current, previous) {
    gs.info(current + previous)
}
]]></content>`)
    })

    test('TypeScript with automatic transpilation', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'typescript-auto')
        const project = new Project({ rootDir })
        project.registerExplicitId('sys_module', 'src_server_script_ts', '11111')

        const output = Object.fromEntries(
            (await project.getOutput()).map((file) => [path.relative(rootDir, file.path), file.content])
        )

        expect(output['dist/app/update/sys_script_12345.xml']).toMatch(
            "require('sn_app_a/typescript-auto/0.0.1/src/server/script.ts')"
        )

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch(
            '<path>sn_app_a/typescript-auto/0.0.1/src/server/script.ts</path>'
        )

        expect(
            output['dist/app/update/sys_module_11111.xml']
        ).toMatch(`<content><![CDATA[import { gs } from '@servicenow/glide';
export function rule(current, previous) {
    gs.info(current.getValue() + previous.getValue());
}
]]></content>`)
    })

    test('TypeScript with automatic transpilation generates typescript diagnostics', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'typescript-auto-diag')
        const project = new Project({ rootDir })
        const diagnostics = await project.getDiagnostics()
        expect(diagnostics).toHaveLength(1)
        expect({
            message: diagnostics[0].message,
            source: diagnostics[0].source,
        }).toEqual({
            message: "Argument of type 'number' is not assignable to parameter of type 'string'.",
            source: 'ts',
        })
    })

    test('TypeScript with manual transpilation', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'typescript-manual')
        const project = new Project({ rootDir })
        project.registerExplicitId('sys_module', 'js_server_script_js', '11111')

        const output = Object.fromEntries(
            (await project.getOutput()).map((file) => [path.relative(rootDir, file.path), file.content])
        )

        expect(output['dist/app/update/sys_script_12345.xml']).toMatch(
            "require('sn_app_a/typescript-manual/0.0.1/js/server/script.js')"
        )

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch(
            '<path>sn_app_a/typescript-manual/0.0.1/js/server/script.js</path>'
        )

        const content = await fs.readFile(path.resolve(rootDir, 'js', 'server', 'script.js'), 'utf-8')

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch(`<content><![CDATA[${content}]]></content>`)
    })

    test('TypeScript with manual transpilation importing d.ts', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'typescript-manual')
        const project = new Project({ rootDir })
        project.registerExplicitId('sys_module', 'js_server_script_js', '11111')
        project.registerExplicitId('sys_module', 'js_server_script-types_js', '22222')
        project.registerExplicitId('sys_module', 'js_server_constants_js', '33333')

        const projectOutput = await project.getOutput()

        const output = Object.fromEntries(
            projectOutput.map((file) => [path.relative(rootDir, file.path), file.content])
        )

        expect(output['dist/app/update/sys_module_22222.xml']).toMatch(
            '<path>sn_app_a/typescript-manual/0.0.1/js/server/script-types.js</path>'
        )
        expect(output['dist/app/update/sys_module_33333.xml']).toMatch(
            '<path>sn_app_a/typescript-manual/0.0.1/js/server/constants.js</path>'
        )

        const scriptTypesContent = await fs.readFile(path.resolve(rootDir, 'js', 'server', 'script-types.js'), 'utf-8')
        expect(output['dist/app/update/sys_module_22222.xml']).toMatch(
            `<content><![CDATA[${scriptTypesContent}]]></content>`
        )

        const constContent = await fs.readFile(path.resolve(rootDir, 'js', 'server', 'constants.js'), 'utf-8')

        expect(output['dist/app/update/sys_module_33333.xml']).toMatch(`<content><![CDATA[${constContent}]]></content>`)
    })

    test('Path mapping regex', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'javascript-only-regex-testing')
        const project = new Project({ rootDir })
        project.registerExplicitId('sys_module', 'src_server_scripts_js', '11111')

        const projOutput = await project.getOutput()
        const output = Object.fromEntries(projOutput.map((file) => [path.relative(rootDir, file.path), file.content]))

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch(
            '<path>sn_app_a/javascript-only-regex-testing/0.0.1/src/server/scripts.js</path>'
        )

        expect(
            output['dist/app/update/sys_module_11111.xml']
        ).toMatch(`<content><![CDATA[import { gs } from '@servicenow/glide'

export function rule(current, previous) {
    gs.info(current + previous)
}
]]></content>`)
    })

    test('TypeScript with custom tsconfig automatic transpilation', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'typescript-custom')
        const project = new Project({ rootDir })
        project.registerExplicitId('sys_module', 'src_server_script_ts', '11111')

        const output = Object.fromEntries(
            (await project.getOutput()).map((file) => [path.relative(rootDir, file.path), file.content])
        )

        expect(output['dist/app/update/sys_script_12345.xml']).toMatch(
            "require('sn_app_a/typescript-custom/0.0.1/src/server/script.ts')"
        )

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch(
            '<path>sn_app_a/typescript-custom/0.0.1/src/server/script.ts</path>'
        )

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch(`<content><![CDATA["use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rule = rule;
var glide_1 = require("@servicenow/glide");
function rule(current, previous) {
    glide_1.gs.info(current.getValue() + previous.getValue());
}
]]></content>`)
    })

    test('Dont build modules from test.ts files', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'ts-test')
        const project = new Project({ rootDir })
        project.registerExplicitId('sys_module', 'src_server_script_ts', '11111')

        const output = Object.fromEntries(
            (await project.getOutput()).map((file) => [path.relative(rootDir, file.path), file.content])
        )

        expect(output['dist/app/update/sys_script_12345.xml']).toMatch(
            "require('sn_app_a/ts-test/0.0.1/src/server/script.ts')"
        )

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch(
            '<path>sn_app_a/ts-test/0.0.1/src/server/script.ts</path>'
        )

        // sys_module_script, sys_script, sys_script, sys_module_package.json, sys_app
        expect(Object.entries(output).length).toBe(6)

        Object.values(output).forEach((file) => {
            expect(file).not.toMatch('<path>sn_app_a/ts-test/0.0.1/src/server/script.test.ts</path>')
        })
    })

    test('Does not produce errors for ts files', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'ts-test')
        const project = new Project({ rootDir })

        project.registerExplicitId('sys_module', 'src_server_script_ts', '11111')

        const diagnostics = await project.getDiagnostics()
        if (diagnostics.length > 0) {
            diagnostics.forEach((diag) => diag.print(console))
            fail('Diagnostics were found')
        }
    })

    test('TypeScript transpilation should respect custom tsconfig used and capture all diagnostic errors', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'diagnostic-failures')
        const project = new Project({ rootDir })
        const diagnostics = await project.getDiagnostics()
        expect(diagnostics.length).toBeGreaterThan(0)
        const diagnosticStrings = diagnostics.map((diag) => diag.message.trim())
        expect(diagnosticStrings).toContain(
            "Cannot find module '@servicenow/glide' or its corresponding type declarations."
        )
        expect(diagnosticStrings).toContain(
            "Argument of type 'number' is not assignable to parameter of type 'string'."
        )
        expect(diagnosticStrings).toContain("Parameter 'b' implicitly has an 'any' type.")
        const output = await project.getOutput()
        expect(output).toHaveLength(5)
    })

    test('DEF0652475: Build produces both module and typescript diagnostics for missing module path, typescript erros and missing dependencies inside package.json ', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'mod-diag')
        const project = new Project({ rootDir })
        const diagnostics = await project.getDiagnostics()
        expect(diagnostics).toHaveLength(3)
        const expectedDiagnostics = [
            {
                message: `Dependency lodash is not found in package.json`,
                source: 'fluent',
            },
            {
                message: `Module path was mapped from '${rootDir}/src/server/unmapped.ts' to '${rootDir}/js/server/unmapped.js' but no file exists at the mapped location.`,
                source: 'fluent',
            },
            {
                message: `Unable to resolve the script reference, ensure the imported module is within the src/server directory.`,
                source: 'fluent',
            },
        ]
        expectedDiagnostics.forEach((expected) => {
            expect(diagnostics.some((d) => d.message === expected.message && d.source === expected.source)).toBe(true)
        })
    })

    test('Modules using arrow function export from TypeScript file should work', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'arrow-function-export', 'ts')
        const project = new Project({ rootDir })
        project.registerExplicitId('sys_module', 'src_server_script_ts', '11111')

        const diagnostics = await project.getDiagnostics()
        expect(diagnostics.length).toBe(0)

        const output = Object.fromEntries(
            (await project.getOutput()).map((file) => [path.relative(rootDir, file.path), file.content])
        )

        expect(Object.entries(output).length).toBe(5)

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch(
            `<?xml version="1.0"?>
<record_update>
  <sys_module action="INSERT_OR_UPDATE">
    <sys_id>11111</sys_id>
    <sys_scope display_value="sn_app_a">11111111111111111111111111111111</sys_scope>
    <content><![CDATA["use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rule = void 0;
//@ts-expect-error it might cause lint error but this is not a real project so it's expected
var glide_1 = require("@servicenow/glide");
var rule = function (current, previous) {
    glide_1.gs.info("Current: ".concat(current.getValue(), ", Previous: ").concat(previous.getValue()));
};
exports.rule = rule;
]]></content>
    <external_source>false</external_source>
    <path>sn_app_a/arrow-function-export/0.0.1/src/server/script.ts</path>
    <sys_name>sn_app_a/arrow-function-export/0.0.1/src/server/script.ts</sys_name>
  </sys_module>
</record_update>`
        )

        expect(output['dist/app/update/sys_script_12345.xml']).toMatch(
            `<?xml version="1.0"?>
<record_update>
  <sys_script action="INSERT_OR_UPDATE">
    <sys_id>12345</sys_id>
    <sys_scope display_value="sn_app_a">11111111111111111111111111111111</sys_scope>
    <abort_action>false</abort_action>
    <access>package_private</access>
    <action_delete>false</action_delete>
    <action_insert>true</action_insert>
    <action_query>false</action_query>
    <action_update>false</action_update>
    <active>true</active>
    <add_message>false</add_message>
    <advanced>true</advanced>
    <change_fields>false</change_fields>
    <client_callable>false</client_callable>
    <collection>incident</collection>
    <condition/>
    <description/>
    <execute_function>false</execute_function>
    <filter_condition/>
    <is_rest>false</is_rest>
    <message/>
    <name>Test</name>
    <order>100</order>
    <priority>100</priority>
    <rest_method/>
    <rest_method_text/>
    <rest_service/>
    <rest_service_text/>
    <rest_variables/>
    <role_conditions/>
    <script><![CDATA[// @fluent-module rule;false;sn_app_a/arrow-function-export/0.0.1/src/server/script.ts
// WARNING: This code is generated by the ServiceNow SDK in order to provide
// support for modular JavaScript. Modifications of any kind are likely to
// result in unintended behavior. In most cases, you should edit the source
// file of the module imported below. If you are absolutely certain you want
// to take control of this code, you can remove this comment to prevent the
// SDK from regenerating it. However, you will then be responsible for the
// management of this code in your Fluent file.
const { rule } = require('sn_app_a/arrow-function-export/0.0.1/src/server/script.ts');
rule(current, previous);]]></script>
    <sys_policy/>
    <template/>
    <when>after</when>
  </sys_script>
</record_update>`
        )
    })

    test('Modules using arrow function export from JavaScript file should work', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'arrow-function-export', 'js')
        const project = new Project({ rootDir })
        project.registerExplicitId('sys_module', 'src_server_script_js', '11111')

        const diagnostics = await project.getDiagnostics()
        expect(diagnostics.length).toBe(0)

        const output = Object.fromEntries(
            (await project.getOutput()).map((file) => [path.relative(rootDir, file.path), file.content])
        )

        expect(Object.entries(output).length).toBe(5)

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch(
            `<?xml version="1.0"?>
<record_update>
  <sys_module action="INSERT_OR_UPDATE">
    <sys_id>11111</sys_id>
    <sys_scope display_value="sn_app_a">11111111111111111111111111111111</sys_scope>
    <content><![CDATA[import { gs } from '@servicenow/glide'

export const rule = (current, previous) => {
    gs.info(\`Current: \${current.getValue()}, Previous: \${previous.getValue()}\`)
}
]]></content>
    <external_source>false</external_source>
    <path>sn_app_a/arrow-function-export/0.0.1/src/server/script.js</path>
    <sys_name>sn_app_a/arrow-function-export/0.0.1/src/server/script.js</sys_name>
  </sys_module>
</record_update>`
        )

        expect(output['dist/app/update/sys_script_12345.xml']).toMatch(
            `<?xml version="1.0"?>
<record_update>
  <sys_script action="INSERT_OR_UPDATE">
    <sys_id>12345</sys_id>
    <sys_scope display_value="sn_app_a">11111111111111111111111111111111</sys_scope>
    <abort_action>false</abort_action>
    <access>package_private</access>
    <action_delete>false</action_delete>
    <action_insert>true</action_insert>
    <action_query>false</action_query>
    <action_update>false</action_update>
    <active>true</active>
    <add_message>false</add_message>
    <advanced>true</advanced>
    <change_fields>false</change_fields>
    <client_callable>false</client_callable>
    <collection>incident</collection>
    <condition/>
    <description/>
    <execute_function>false</execute_function>
    <filter_condition/>
    <is_rest>false</is_rest>
    <message/>
    <name>Test</name>
    <order>100</order>
    <priority>100</priority>
    <rest_method/>
    <rest_method_text/>
    <rest_service/>
    <rest_service_text/>
    <rest_variables/>
    <role_conditions/>
    <script><![CDATA[// @fluent-module rule;false;sn_app_a/arrow-function-export/0.0.1/src/server/script.js
// WARNING: This code is generated by the ServiceNow SDK in order to provide
// support for modular JavaScript. Modifications of any kind are likely to
// result in unintended behavior. In most cases, you should edit the source
// file of the module imported below. If you are absolutely certain you want
// to take control of this code, you can remove this comment to prevent the
// SDK from regenerating it. However, you will then be responsible for the
// management of this code in your Fluent file.
const { rule } = require('sn_app_a/arrow-function-export/0.0.1/src/server/script.js');
rule(current, previous);]]></script>
    <sys_policy/>
    <template/>
    <when>after</when>
  </sys_script>
</record_update>`
        )
    })

    test("(DEF0676063 & DEF0702536): Don't package stale data from older builds and ensure package json has all the sub-path exports", async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'old-stale-data')
        const stalePackageJson = `{
  "name": "lodash",
  "version": "4.17.21",
  "description": "Lodash modular utilities.",
  "keywords": "modules, stdlib, util",
  "homepage": "https://lodash.com/",
  "repository": "lodash/lodash",
  "icon": "https://lodash.com/icon.svg",
  "license": "MIT",
  "author": "John-David Dalton <john.david.dalton@gmail.com>",
  "contributors": [
    "John-David Dalton <john.david.dalton@gmail.com>",
    "Mathias Bynens <mathias@qiwi.be>"
  ],
  "scripts": {
    "test": "echo \\"See https://travis-ci.org/lodash-archive/lodash-cli for testing details.\\""
  },
  "exports": {
    "./toUpper": "./toUpper.js",
    "./has": "./has.js",
    "./staleData": "./staleData.js"
  },
  "dependencies": {}
}`
        await fs.mkdir(`${rootDir}/.now/.output/lodash/4.17.21/`, { recursive: true })
        await fs.writeFile(`${rootDir}/.now/.output/lodash/4.17.21/package.json`, stalePackageJson)
        const project = new Project({ rootDir })
        const orchestrator = new Orchestrator(project)
        const buildResult = await orchestrator.build()
        expect(buildResult.success).toBe(true)
        const output = Object.fromEntries(
            (buildResult as BuildResultSuccess).files.map((file) => [path.relative(rootDir, file.path), file.content])
        )
        // dependency should resolve to exact versions
        expect(output['dist/app/update/sys_module_85ebf9d8990a436d8ad687264a7e38f4.xml']).toMatch('"lodash": "4.17.21"')

        // check for lodash sys_module files
        expect(output['dist/app/update/sys_module_f50738ee010a4b4ba20b000719c93ba6.xml']).toMatch(
            '<path>sn_app_a/lodash/4.17.21/package.json</path>'
        )
        expect(output['dist/app/update/sys_module_706f89682bbd4c8db56c3d587446c1cb.xml']).toMatch(
            '<path>sn_app_a/lodash/4.17.21/has.js</path>'
        )
        expect(output['dist/app/update/sys_module_66bc52cf79f344049cda21e38386bd14.xml']).toMatch(
            '<path>sn_app_a/lodash/4.17.21/toUpper.js</path>'
        )

        expect(output['dist/app/update/sys_module_f50738ee010a4b4ba20b000719c93ba6.xml']).toMatchInlineSnapshot(`
"<?xml version="1.0"?>
<record_update>
  <sys_module action="INSERT_OR_UPDATE">
    <sys_id>f50738ee010a4b4ba20b000719c93ba6</sys_id>
    <sys_scope display_value="sn_app_a">11111111111111111111111111111111</sys_scope>
    <content><![CDATA[{
  "name": "lodash",
  "version": "4.17.21",
  "description": "Lodash modular utilities.",
  "keywords": "modules, stdlib, util",
  "homepage": "https://lodash.com/",
  "repository": "lodash/lodash",
  "icon": "https://lodash.com/icon.svg",
  "license": "MIT",
  "author": "John-David Dalton <john.david.dalton@gmail.com>",
  "contributors": [
    "John-David Dalton <john.david.dalton@gmail.com>",
    "Mathias Bynens <mathias@qiwi.be>"
  ],
  "scripts": {
    "test": "echo \\"See https://travis-ci.org/lodash-archive/lodash-cli for testing details.\\""
  },
  "exports": {
    "./toUpper": "./toUpper.js",
    "./has": "./has.js"
  },
  "dependencies": {}
}]]></content>
    <external_source>true</external_source>
    <path>sn_app_a/lodash/4.17.21/package.json</path>
    <sys_name>sn_app_a/lodash/4.17.21/package.json</sys_name>
  </sys_module>
</record_update>"
`)
    })

    test('Ensure we generate a single valid SBOM file for the project with multiple dependencies', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'validate-SBOM')
        const project = new Project({ rootDir })
        project.registerExplicitId('sys_module', 'package_json', '11111')
        const output = Object.fromEntries(
            (await project.getOutput()).map((file) => [path.relative(rootDir, file.path), file.content])
        )

        const fileNames = Object.keys(output)
        expect(fileNames).toHaveLength(15)

        const hasBomJsonPath = (xmlContent: string): boolean => /<path>([^<]+bom\.json)<\/path>/g.test(xmlContent)
        const getContent = (xmlContent: string): string =>
            /<content><!\[CDATA\[(.*?)\]\]><\/content>/s.exec(xmlContent)?.[1] || ''
        const bomJsonFiles = fileNames.filter((fileName) => hasBomJsonPath(output[fileName]))

        expect(bomJsonFiles).toHaveLength(1)
        const sbomObject = JSON.parse(getContent(output[bomJsonFiles[0]]))
        //remove randomized serialNumber and timestamp values before checking
        delete sbomObject.serialNumber
        delete sbomObject.metadata.timestamp
        expect(sbomObject).toMatchObject({
            $schema: 'http://cyclonedx.org/schema/bom-1.6.schema.json',
            bomFormat: 'CycloneDX',
            specVersion: '1.6',
            version: 1,
            metadata: {
                tools: {
                    components: [
                        {
                            type: 'library',
                            name: 'sdk-build-plugins',
                            group: '@servicenow',
                            version: '0.0.1',
                            author: 'ServiceNow',
                        },
                    ],
                },
                component: {
                    type: 'application',
                    name: 'validate-sbom',
                    version: '0.0.1',
                    'bom-ref': 'pkg:servicenow/validate-sbom@0.0.1?sys_scope_id=11111111111111111111111111111111',
                    purl: 'pkg:servicenow/validate-sbom@0.0.1?sys_scope_id=11111111111111111111111111111111',
                },
            },
            components: [
                {
                    type: 'application',
                    name: 'crypto-js',
                    version: '4.2.0',
                    'bom-ref': 'pkg:npm/crypto-js@4.2.0?vcs_url=http%3A%2F%2Fgithub.com%2Fbrix%2Fcrypto-js.git',
                    author: 'Evan Vosberg',
                    description: 'JavaScript library of crypto standards.',
                    licenses: [
                        {
                            license: {
                                id: 'MIT',
                            },
                        },
                    ],
                    purl: 'pkg:npm/crypto-js@4.2.0?vcs_url=http%3A%2F%2Fgithub.com%2Fbrix%2Fcrypto-js.git',
                    externalReferences: [
                        {
                            url: 'http://github.com/brix/crypto-js.git',
                            type: 'vcs',
                            comment: 'as detected from PackageJson property "repository.url"',
                        },
                        {
                            url: 'http://github.com/brix/crypto-js',
                            type: 'website',
                            comment: 'as detected from PackageJson property "homepage"',
                        },
                    ],
                },
                {
                    type: 'application',
                    name: 'crypto',
                    version: '1.0.0',
                    'bom-ref': 'pkg:npm/crypto@1.0.0',
                    purl: 'pkg:npm/crypto@1.0.0',
                },
                {
                    type: 'application',
                    name: 'fs',
                    version: '1.0.0',
                    'bom-ref': 'pkg:npm/fs@1.0.0',
                    purl: 'pkg:npm/fs@1.0.0',
                },
                {
                    type: 'application',
                    name: 'handlebars',
                    version: '4.7.8',
                    'bom-ref':
                        'pkg:npm/handlebars@4.7.8?vcs_url=https%3A%2F%2Fgithub.com%2Fhandlebars-lang%2Fhandlebars.js.git',
                    author: 'Yehuda Katz',
                    description:
                        'Handlebars provides the power necessary to let you build semantic templates effectively with no frustration',
                    licenses: [
                        {
                            license: {
                                id: 'MIT',
                            },
                        },
                    ],
                    purl: 'pkg:npm/handlebars@4.7.8?vcs_url=https%3A%2F%2Fgithub.com%2Fhandlebars-lang%2Fhandlebars.js.git',
                    externalReferences: [
                        {
                            url: 'https://github.com/handlebars-lang/handlebars.js.git',
                            type: 'vcs',
                            comment: 'as detected from PackageJson property "repository.url"',
                        },
                        {
                            url: 'https://www.handlebarsjs.com/',
                            type: 'website',
                            comment: 'as detected from PackageJson property "homepage"',
                        },
                    ],
                },
                {
                    type: 'application',
                    name: 'source-map',
                    version: '0.6.1',
                    'bom-ref': 'pkg:npm/source-map@0.6.1?vcs_url=http%3A%2F%2Fgithub.com%2Fmozilla%2Fsource-map.git',
                    author: 'Nick Fitzgerald <nfitzgerald@mozilla.com>',
                    description: 'Generates and consumes source maps',
                    licenses: [
                        {
                            license: {
                                id: 'BSD-3-Clause',
                            },
                        },
                    ],
                    purl: 'pkg:npm/source-map@0.6.1?vcs_url=http%3A%2F%2Fgithub.com%2Fmozilla%2Fsource-map.git',
                    externalReferences: [
                        {
                            url: 'http://github.com/mozilla/source-map.git',
                            type: 'vcs',
                            comment: 'as detected from PackageJson property "repository.url"',
                        },
                        {
                            url: 'https://github.com/mozilla/source-map',
                            type: 'website',
                            comment: 'as detected from PackageJson property "homepage"',
                        },
                    ],
                },
            ],
            dependencies: [
                {
                    ref: 'pkg:npm/crypto-js@4.2.0?vcs_url=http%3A%2F%2Fgithub.com%2Fbrix%2Fcrypto-js.git',
                },
                {
                    ref: 'pkg:npm/crypto@1.0.0',
                },
                {
                    ref: 'pkg:npm/fs@1.0.0',
                },
                {
                    ref: 'pkg:npm/handlebars@4.7.8?vcs_url=https%3A%2F%2Fgithub.com%2Fhandlebars-lang%2Fhandlebars.js.git',
                },
                {
                    ref: 'pkg:npm/source-map@0.6.1?vcs_url=http%3A%2F%2Fgithub.com%2Fmozilla%2Fsource-map.git',
                },
                {
                    ref: 'pkg:servicenow/validate-sbom@0.0.1?sys_scope_id=11111111111111111111111111111111',
                    dependsOn: [
                        'pkg:npm/crypto-js@4.2.0?vcs_url=http%3A%2F%2Fgithub.com%2Fbrix%2Fcrypto-js.git',
                        'pkg:npm/crypto@1.0.0',
                        'pkg:npm/fs@1.0.0',
                        'pkg:npm/handlebars@4.7.8?vcs_url=https%3A%2F%2Fgithub.com%2Fhandlebars-lang%2Fhandlebars.js.git',
                        'pkg:npm/source-map@0.6.1?vcs_url=http%3A%2F%2Fgithub.com%2Fmozilla%2Fsource-map.git',
                    ],
                },
            ],
        })
    })

    test('TypeScript with imports to other ts files', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'typescript-imports')
        const project = new Project({ rootDir })
        project.registerExplicitId('sys_module', 'src_server_script_ts', '11111')
        project.registerExplicitId('sys_module', 'src_server_other_ts', '22222')
        project.registerExplicitId('sys_module', 'src_server_one_more_ts', '33333')

        const output = Object.fromEntries(
            (await project.getOutput()).map((file) => [path.relative(rootDir, file.path), file.content])
        )

        expect(output['dist/app/update/sys_script_12345.xml']).toMatch(
            "require('sn_app_a/typescript-imports/0.0.1/src/server/script.ts')"
        )

        expect(output['dist/app/update/sys_module_11111.xml']).toMatch(
            '<path>sn_app_a/typescript-imports/0.0.1/src/server/script.ts</path>'
        )
        expect(output['dist/app/update/sys_module_22222.xml']).toMatch(
            '<path>sn_app_a/typescript-imports/0.0.1/src/server/other.ts</path>'
        )
        expect(output['dist/app/update/sys_module_33333.xml']).toMatch(
            '<path>sn_app_a/typescript-imports/0.0.1/src/server/one/more.ts</path>'
        )

        expect(
            output['dist/app/update/sys_module_11111.xml']
        ).toMatch(`<content><![CDATA[import { gs } from '@servicenow/glide';
import other from './other.ts';
export function rule(current, previous) {
    gs.info(other(current.getValue()));
    gs.info(current.getValue() + previous.getValue());
}
]]></content>`)

        expect(
            output['dist/app/update/sys_module_22222.xml']
        ).toMatch(`<content><![CDATA[import { time } from './one/more.ts';
export default (foo) => \`other \${foo} \${time()}\`;
]]></content>`)

        expect(
            output['dist/app/update/sys_module_33333.xml']
        ).toMatch(`<content><![CDATA[export const time = () => 'waka';
]]></content>`)
    })
})
