import fs from 'fs'
import { createConsoleLogger, FileSystem, path } from '@servicenow/sdk-build-core'
import { createProject } from '../test-utils'

describe('Static Content', () => {
    test('asset files to XML', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'assets')
        const loggerWarnings: string[] = []
        const project = createProject({
            rootDir,
            config: {
                staticContentDir: 'static',
            },
            logger: { ...createConsoleLogger(), warn: (message) => loggerWarnings.push(message) },
        })
        const assetId = project.registerExplicitId(
            'sys_ux_lib_asset',
            'x_test/asset',
            '4d2cd7687b634d6abbcbada089d7d9a9'
        )
        const sourceMapId = project.registerExplicitId(
            'sys_ux_lib_asset',
            'x_test/asset.js.map',
            'e10705d6324e4705b83e418fe3630ac2'
        )
        const output = await project.getOutput()
        expect(loggerWarnings).toEqual([])
        const assetXml = output.find((x) => x.path.includes(assetId))
        expect(assetXml.content).toMatchInlineSnapshot(`
"<?xml version="1.0"?>
<record_update>
  <sys_ux_lib_asset action="INSERT_OR_UPDATE">
    <sys_id>4d2cd7687b634d6abbcbada089d7d9a9</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <category>component</category>
    <checksum>27340b676ebd4d36356ba5e8acda9226</checksum>
    <content><![CDATA[console.log('hello world')
]]></content>
    <engine>21</engine>
    <es_module>true</es_module>
    <is_attachment>false</is_attachment>
    <mime_type>application/javascript</mime_type>
    <name>x_test/asset</name>
    <sys_package>11111111111111111111111111111111</sys_package>
  </sys_ux_lib_asset>
</record_update>"
`)
        const sourceMapXml = output.find((x) => x.path.includes(sourceMapId))
        expect(sourceMapXml.content).toMatchInlineSnapshot(`
"<?xml version="1.0"?>
<record_update>
  <sys_ux_lib_asset action="INSERT_OR_UPDATE">
    <sys_id>e10705d6324e4705b83e418fe3630ac2</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <category>source_map</category>
    <checksum>1872c9b0325d740d1387d68151cb5d55</checksum>
    <content><![CDATA[{
    "version": 3,
    "file": "asset.js",
    "sourceRoot": "",
    "sources": [
        "foo.js",
        "bar.js"
    ],
    "names": [
        "src",
        "maps",
        "are",
        "fun"
    ],
    "mappings": "AAgBC,SAAQ,CAAEA"
}
]]></content>
    <es_module>false</es_module>
    <is_attachment>false</is_attachment>
    <mime_type>application/json</mime_type>
    <name>x_test/asset.js.map</name>
    <sys_package>11111111111111111111111111111111</sys_package>
  </sys_ux_lib_asset>
</record_update>"
`)
    })
    test('warnings for unsupported or unknown content types', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'unsupported')
        const loggerWarnings: string[] = []
        const project = createProject({
            rootDir,
            config: {
                staticContentDir: 'static',
            },
            logger: { ...createConsoleLogger(), warn: (message) => loggerWarnings.push(message) },
        })
        const output = await project.getOutput()
        const assetXmls = output.filter((x) => x.path.includes('sys_ux_lib_asset'))
        expect(assetXmls).toEqual([])
        expect(loggerWarnings).toEqual([
            "Skipping packaging of 'unknown.zzz'. Unknown content type.",
            "Skipping packaging of 'unsupported.zip'. Unsupported content type application/zip.",
        ])
    })
    test('use attachment for large files', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'large')
        const staticDir = path.join(rootDir, 'dist', 'static')
        if (fs.existsSync(staticDir)) {
            fs.rmSync(staticDir, { recursive: true, force: true })
        }
        FileSystem.ensureDirSync(fs, staticDir)
        const largeFilePath = path.join(staticDir, 'large.js')
        const largeContent = 'A'.repeat(4194305)
        fs.writeFileSync(largeFilePath, largeContent, 'utf-8')

        const loggerWarnings: string[] = []
        const project = createProject({
            rootDir,
            logger: { ...createConsoleLogger(), warn: (message) => loggerWarnings.push(message) },
        })
        project.registerExplicitId('sys_ux_lib_asset', 'x_test/large', 'f881f04062524d3e9143ffaa4fdb746c')
        const output = await project.getOutput()
        const assetXmls = output.filter((x) => x.path.includes('sys_ux_lib_asset'))
        expect(loggerWarnings).toEqual([])
        expect(
            assetXmls.map((asset) => ({ path: path.basename(asset.path), content: asset.content }))
        ).toMatchSnapshot()
    })
    test('use attachment for invalid characters', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'invalid')
        const staticDir = path.join(rootDir, 'dist', 'static')
        if (fs.existsSync(staticDir)) {
            fs.rmSync(staticDir, { recursive: true, force: true })
        }
        FileSystem.ensureDirSync(fs, staticDir)
        const invalidFilePath = path.join(staticDir, 'invalid.js')
        const invalidContent = 'console.log("Invalid \0 characters");'
        fs.writeFileSync(invalidFilePath, invalidContent, 'utf-8')

        const loggerWarnings: string[] = []
        const project = createProject({
            rootDir,
            logger: { ...createConsoleLogger(), warn: (message) => loggerWarnings.push(message) },
        })
        project.registerExplicitId('sys_ux_lib_asset', 'x_test/invalid', 'dfb1229d1a214c858638f349a0758329')
        const output = await project.getOutput()
        expect(loggerWarnings).toEqual([])
        const assetXmls = output.filter((x) => x.path.includes('sys_ux_lib_asset'))
        expect(
            assetXmls.map((asset) => ({ path: path.basename(asset.path), content: asset.content }))
        ).toMatchInlineSnapshot(`
[
  {
    "content": "<?xml version="1.0"?>
<record_update>
  <sys_ux_lib_asset action="INSERT_OR_UPDATE">
    <sys_id>dfb1229d1a214c858638f349a0758329</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <category>component</category>
    <checksum>67ebd165682f3c6c7ac9318c3d1c8bbf</checksum>
    <content/>
    <engine>21</engine>
    <es_module>true</es_module>
    <is_attachment>true</is_attachment>
    <mime_type>application/javascript</mime_type>
    <name>x_test/invalid</name>
    <sys_package>11111111111111111111111111111111</sys_package>
  </sys_ux_lib_asset>
  <sys_attachment action="INSERT_OR_UPDATE">
    <sys_id>c53ec5131c28a333c171dd2e4e7de54d</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <chunk_size_bytes>933336</chunk_size_bytes>
    <compressed>true</compressed>
    <content_type>application/javascript</content_type>
    <file_name>x_test/invalid</file_name>
    <hash>67ebd165682f3c6c7ac9318c3d1c8bbf</hash>
    <size_bytes>36</size_bytes>
    <size_compressed>56</size_compressed>
    <state>available</state>
    <table_name>sys_ux_lib_asset</table_name>
    <table_sys_id>dfb1229d1a214c858638f349a0758329</table_sys_id>
  </sys_attachment>
  <sys_attachment_doc action="INSERT_OR_UPDATE">
    <sys_id>f7e69b2a67b64796750ff393749f50ba</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <data>H4sIAAAAAAAAA0vOzyvOz0nVy8lP11DyzCtLzMlMUWBQSM5ILEpMLkktKlbStAYA379d/SQAAAA=</data>
    <length>76</length>
    <position>0</position>
    <sys_attachment>c53ec5131c28a333c171dd2e4e7de54d</sys_attachment>
  </sys_attachment_doc>
</record_update>",
    "path": "sys_ux_lib_asset_dfb1229d1a214c858638f349a0758329.xml",
  },
]
`)
    })
    test('use attachment for images', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'image')

        const loggerWarnings: string[] = []
        const project = createProject({
            rootDir,
            config: {
                staticContentDir: 'static',
            },
            logger: { ...createConsoleLogger(), warn: (message) => loggerWarnings.push(message) },
        })
        project.registerExplicitId('db_image', 'x_test/emoji.svg', '915a0fb4aa254394a7fccda11d007bef')
        const output = await project.getOutput()
        expect(loggerWarnings).toEqual([])
        const imageXmls = output.filter((x) => x.path.includes('db_image'))
        expect(
            imageXmls.map((asset) => ({ path: path.basename(asset.path), content: asset.content }))
        ).toMatchInlineSnapshot(`
[
  {
    "content": "<?xml version="1.0"?>
<record_update>
  <db_image action="INSERT_OR_UPDATE">
    <sys_id>915a0fb4aa254394a7fccda11d007bef</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <active>true</active>
    <image>64069189d307be4a67f98aaa6ef6f2ea</image>
    <name>x_test/emoji.svg</name>
    <size_bytes>655</size_bytes>
  </db_image>
  <sys_attachment action="INSERT_OR_UPDATE">
    <sys_id>64069189d307be4a67f98aaa6ef6f2ea</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <chunk_size_bytes>933336</chunk_size_bytes>
    <compressed>true</compressed>
    <content_type>image/svg+xml</content_type>
    <file_name>x_test/emoji.svg</file_name>
    <hash>049b2c09c027fec276e659bb4dd13626</hash>
    <size_bytes>655</size_bytes>
    <size_compressed>355</size_compressed>
    <state>available</state>
    <table_name>db_image</table_name>
    <table_sys_id>915a0fb4aa254394a7fccda11d007bef</table_sys_id>
  </sys_attachment>
  <sys_attachment_doc action="INSERT_OR_UPDATE">
    <sys_id>c2c1e9368592f8a212e0aa019c61aacd</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <data>H4sIAAAAAAAAA61SzW6EIBC+71NMuIMgLGqjbrZNeuutfQCrVGlQN6ur+/gdxEuzPdYxzDf/wxfy0713sJjrZMehIIJxAmaox8YObUE+3l9pSk7lIZ+WFmpXTVNBTD9+Wzr11hk63mZnB0Pn7tZ/DpV1BLDfgFndPF+eomhdV7ZKNl7bKOacR9iHwGqbucNhmkBnbNvNAS/WrM/jvSAcOAiNPykPgF/ewpd1jl5vzuD8xQxj0+yxLX6p5g6agrylIFRNJZM8A041jZnOBGo97QgQg4bNQr1nBK+vflFMKBAoO0gn6UESBFt7gwaACoWUeeQX+GsfDUnNjkfhL0SZUhkqNKj3bTZFGyXkYCj4cC4H7wslXnoF/L9a0RhUFbMskUiEPzfCNyqwgiXi6CjLuGRKniXL9BHC6dM4IEtx9eiWTPMYe8TpXo1LyfPDFF8uflOWRy2+MP80yh+InLPljwIAAA==</data>
    <length>476</length>
    <position>0</position>
    <sys_attachment>64069189d307be4a67f98aaa6ef6f2ea</sys_attachment>
  </sys_attachment_doc>
</record_update>",
    "path": "db_image_915a0fb4aa254394a7fccda11d007bef.xml",
  },
]
`)
    })
    test('use attachment for fonts', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'font')

        const loggerWarnings: string[] = []
        const project = createProject({
            rootDir,
            config: {
                staticContentDir: 'static',
            },
            logger: { ...createConsoleLogger(), warn: (message) => loggerWarnings.push(message) },
        })
        project.registerExplicitId('sys_ux_theme_asset', 'dot.woff2', '915a0fb4aa254394a7fccda11d007bef')
        const output = await project.getOutput()
        expect(loggerWarnings).toEqual([])
        const fontXmls = output.filter((x) => x.path.includes('sys_ux_theme_asset'))
        expect(
            fontXmls.map((asset) => ({ path: path.basename(asset.path), content: asset.content }))
        ).toMatchInlineSnapshot(`
[
  {
    "content": "<?xml version="1.0"?>
<record_update>
  <sys_ux_theme_asset action="INSERT_OR_UPDATE">
    <sys_id>915a0fb4aa254394a7fccda11d007bef</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <category>font</category>
    <name>dot.woff2</name>
  </sys_ux_theme_asset>
  <sys_attachment action="INSERT_OR_UPDATE">
    <sys_id>9e363842e4c038915e99f9d36169d7b5</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <chunk_size_bytes>933336</chunk_size_bytes>
    <compressed>true</compressed>
    <content_type>font/woff2</content_type>
    <file_name>dot.woff2</file_name>
    <hash>37f2a4a5cb7c14f09e89582c3404cbe4</hash>
    <size_bytes>636</size_bytes>
    <size_compressed>656</size_compressed>
    <state>available</state>
    <table_name>sys_ux_theme_asset</table_name>
    <table_sys_id>915a0fb4aa254394a7fccda11d007bef</table_sys_id>
  </sys_attachment>
  <sys_attachment_doc action="INSERT_OR_UPDATE">
    <sys_id>2937bac9be06facc297f6173ca9b53b9</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <data>H4sIAAAAAAAAAyv3dzNiYGQAAqYaBl4QzcYBZGtAxDCBvZtbiK8MWwJDkxMHiyAHV0YpNwcDoxmTCjMPiwJrizm7nrQmq4Ie15u09maDDuGLaTNM9wfNC/Z5VJmxrqZe7WTuulRfhf6SxoOh8z6ylm38uiL67CFljr1hvtu3qKkYqy/8335Jpdm1bGqR5wrfxs8aBWLH3C20LJ48U7eKaGlkefa0vjb3dMW6qObnt0+6/mPY86/UsdzzC2P599ZkOY+LOVYb7j593Muw/K3SJ5EzrsFCqoatB47fj2XdZ7lW3jN47p3rQXnTpu9YK3ZWfXOh88VvDBwMMvvvGRU07nLjOcXA1GAas2JFxEFWs88cYR+imKV6D8z4PVWY8ZIjg+YCBgalO5m5lo09mgua+ERtxRilfAq5fR93/Ui6d67JLGet7K+Hz2ddr7X9+u9BpU/+Pn+TH+c/r6vNqwvk/vc4THUfb9HbmPoVmg3rnzlVbP184PGtSWf7P1goZx7dOoE/9YAH40KeHRH1jnYcDAvCjt969cT5b+sCKc0FCk1vixjEqpUafG9NeHF3wYwPM7IWi/faTbo2iYfdqvaczaWWA4kMnU/LRLptF1m98EqufLQlbGlhbnql2iyxaX7X3HS26U5a4K3E5Rg4yXGX2DIfsatzQn/0SN7gsU7M/nE8/XLtt645FlNdXz0sNq44ph7HnH4mtzfH17C5xfjz5SM9ig9V0m7ODFr7kMmY+VtUyNQ306/p9GgUsQS586pP9BS9qfJ95QOZtAvW2d2Zeuor/FiUQiJPujnt715lnZ0trZzl1ZKpstQpPGfdNknF4kNlphVxjMdmMjMyBHhwvnnmflqYgQEAVfpYx3wCAAA=</data>
    <length>876</length>
    <position>0</position>
    <sys_attachment>9e363842e4c038915e99f9d36169d7b5</sys_attachment>
  </sys_attachment_doc>
</record_update>",
    "path": "sys_ux_theme_asset_915a0fb4aa254394a7fccda11d007bef.xml",
  },
]
`)
    })
    test('use attachment for css', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'css')

        const loggerWarnings: string[] = []
        const project = createProject({
            rootDir,
            config: {
                staticContentDir: 'static',
            },
            logger: { ...createConsoleLogger(), warn: (message) => loggerWarnings.push(message) },
        })
        project.registerExplicitId('sys_ux_theme_asset', 'styles.css', '915a0fb4aa254394a7fccda11d007bef')
        const output = await project.getOutput()
        expect(loggerWarnings).toEqual([])
        const cssXmls = output.filter((x) => x.path.includes('sys_ux_theme_asset'))
        expect(
            cssXmls.map((asset) => ({ path: path.basename(asset.path), content: asset.content }))
        ).toMatchInlineSnapshot(`
[
  {
    "content": "<?xml version="1.0"?>
<record_update>
  <sys_ux_theme_asset action="INSERT_OR_UPDATE">
    <sys_id>915a0fb4aa254394a7fccda11d007bef</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <category>font</category>
    <name>styles.css</name>
  </sys_ux_theme_asset>
  <sys_attachment action="INSERT_OR_UPDATE">
    <sys_id>779c20fe9d7638a01e43294a86da94e1</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <chunk_size_bytes>933336</chunk_size_bytes>
    <compressed>true</compressed>
    <content_type>text/css</content_type>
    <file_name>styles.css</file_name>
    <hash>26e1223874615486e78e1612ed432e14</hash>
    <size_bytes>22</size_bytes>
    <size_compressed>40</size_compressed>
    <state>available</state>
    <table_name>sys_ux_theme_asset</table_name>
    <table_sys_id>915a0fb4aa254394a7fccda11d007bef</table_sys_id>
  </sys_attachment>
  <sys_attachment_doc action="INSERT_OR_UPDATE">
    <sys_id>f453906eb9b32c6ed3d836256a85315b</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <data>H4sIAAAAAAAAAytQqOZSAILk/Jz8IiuFotQUa65aLgCEemYgFgAAAA==</data>
    <length>56</length>
    <position>0</position>
    <sys_attachment>779c20fe9d7638a01e43294a86da94e1</sys_attachment>
  </sys_attachment_doc>
</record_update>",
    "path": "sys_ux_theme_asset_915a0fb4aa254394a7fccda11d007bef.xml",
  },
]
`)
    })
    test('should not transform asset XML into any Fluent changes', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'assets')
        const project = createProject({
            rootDir,
            config: {
                staticContentDir: 'static',
            },
        })
        const assetId = project.registerExplicitId('sys_ux_lib_asset', 'x_test/asset')
        const { changedFiles } = await project.transform({
            path: 'changes.xml',
            content: `<?xml version="1.0"?>
<record_update>
  <sys_ux_lib_asset action="INSERT_OR_UPDATE">
    <sys_id>${assetId}</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <category>component</category>
    <checksum>27340b676ebd4d36356ba5e8acda9226</checksum>
    <content><![CDATA[console.log('hello world')
]]></content>
    <engine>21</engine>
    <es_module>true</es_module>
    <is_attachment>false</is_attachment>
    <mime_type>application/javascript</mime_type>
    <name>x_test/asset</name>
    <sys_package>11111111111111111111111111111111</sys_package>
  </sys_ux_lib_asset>
</record_update>`,
        })
        expect(changedFiles).toHaveLength(0)
    })
    test('should not transform image XML into any Fluent changes', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'assets')
        const project = createProject({
            rootDir,
            config: {
                staticContentDir: 'static',
            },
        })
        const { changedFiles } = await project.transform({
            path: 'changes.xml',
            content: `<?xml version="1.0"?>
<record_update>
  <db_image action="INSERT_OR_UPDATE">
    <sys_id>915a0fb4aa254394a7fccda11d007bef</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <active>true</active>
    <image>4a2b7da814384f6299b0c38a77d5abc7</image>
    <name>x_test/emoji.svg</name>
    <size_bytes>655</size_bytes>
  </db_image>
  <sys_attachment action="INSERT_OR_UPDATE">
    <sys_id>4a2b7da814384f6299b0c38a77d5abc7</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <chunk_size_bytes>933336</chunk_size_bytes>
    <compressed>true</compressed>
    <content_type>image/svg+xml</content_type>
    <file_name>x_test/emoji.svg</file_name>
    <hash>049b2c09c027fec276e659bb4dd13626</hash>
    <size_bytes>655</size_bytes>
    <size_compressed>355</size_compressed>
    <state>available</state>
    <table_name>db_image</table_name>
    <table_sys_id>915a0fb4aa254394a7fccda11d007bef</table_sys_id>
  </sys_attachment>
  <sys_attachment_doc action="INSERT_OR_UPDATE">
    <sys_id>f86f1eea9ac9415ebabd5bf88fe93d78</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <data>H4sIAAAAAAAAA61SzW6EIBC+71NMuIMgLGqjbrZNeuutfQCrVGlQN6ur+/gdxEuzPdYxzDf/wxfy0713sJjrZMehIIJxAmaox8YObUE+3l9pSk7lIZ+WFmpXTVNBTD9+Wzr11hk63mZnB0Pn7tZ/DpV1BLDfgFndPF+eomhdV7ZKNl7bKOacR9iHwGqbucNhmkBnbNvNAS/WrM/jvSAcOAiNPykPgF/ewpd1jl5vzuD8xQxj0+yxLX6p5g6agrylIFRNJZM8A041jZnOBGo97QgQg4bNQr1nBK+vflFMKBAoO0gn6UESBFt7gwaACoWUeeQX+GsfDUnNjkfhL0SZUhkqNKj3bTZFGyXkYCj4cC4H7wslXnoF/L9a0RhUFbMskUiEPzfCNyqwgiXi6CjLuGRKniXL9BHC6dM4IEtx9eiWTPMYe8TpXo1LyfPDFF8uflOWRy2+MP80yh+InLPljwIAAA==</data>
    <length>476</length>
    <position>0</position>
    <sys_attachment>4a2b7da814384f6299b0c38a77d5abc7</sys_attachment>
  </sys_attachment_doc>
</record_update>`,
        })
        expect(changedFiles).toHaveLength(0)
    })
    test('should not transform font XML into any Fluent changes', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'assets')
        const project = createProject({
            rootDir,
            config: {
                staticContentDir: 'static',
            },
        })
        const { changedFiles } = await project.transform({
            path: 'changes.xml',
            content: `<?xml version="1.0"?>
<record_update>
  <sys_ux_theme_asset action="INSERT_OR_UPDATE">
    <sys_id>915a0fb4aa254394a7fccda11d007bef</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <category>font</category>
    <name>dot.woff2</name>
  </sys_ux_theme_asset>
  <sys_attachment action="INSERT_OR_UPDATE">
    <sys_id>9e363842e4c038915e99f9d36169d7b5</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <chunk_size_bytes>933336</chunk_size_bytes>
    <compressed>true</compressed>
    <content_type>font/woff2</content_type>
    <file_name>dot.woff2</file_name>
    <hash>37f2a4a5cb7c14f09e89582c3404cbe4</hash>
    <size_bytes>636</size_bytes>
    <size_compressed>656</size_compressed>
    <state>available</state>
    <table_name>sys_ux_theme_asset</table_name>
    <table_sys_id>915a0fb4aa254394a7fccda11d007bef</table_sys_id>
  </sys_attachment>
  <sys_attachment_doc action="INSERT_OR_UPDATE">
    <sys_id>2937bac9be06facc297f6173ca9b53b9</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <data>H4sIAAAAAAAAAyv3dzNiYGQAAqYaBl4QzcYBZGtAxDCBvZtbiK8MWwJDkxMHiyAHV0YpNwcDoxmTCjMPiwJrizm7nrQmq4Ie15u09maDDuGLaTNM9wfNC/Z5VJmxrqZe7WTuulRfhf6SxoOh8z6ylm38uiL67CFljr1hvtu3qKkYqy/8335Jpdm1bGqR5wrfxs8aBWLH3C20LJ48U7eKaGlkefa0vjb3dMW6qObnt0+6/mPY86/UsdzzC2P599ZkOY+LOVYb7j593Muw/K3SJ5EzrsFCqoatB47fj2XdZ7lW3jN47p3rQXnTpu9YK3ZWfXOh88VvDBwMMvvvGRU07nLjOcXA1GAas2JFxEFWs88cYR+imKV6D8z4PVWY8ZIjg+YCBgalO5m5lo09mgua+ERtxRilfAq5fR93/Ui6d67JLGet7K+Hz2ddr7X9+u9BpU/+Pn+TH+c/r6vNqwvk/vc4THUfb9HbmPoVmg3rnzlVbP184PGtSWf7P1goZx7dOoE/9YAH40KeHRH1jnYcDAvCjt969cT5b+sCKc0FCk1vixjEqpUafG9NeHF3wYwPM7IWi/faTbo2iYfdqvaczaWWA4kMnU/LRLptF1m98EqufLQlbGlhbnql2iyxaX7X3HS26U5a4K3E5Rg4yXGX2DIfsatzQn/0SN7gsU7M/nE8/XLtt645FlNdXz0sNq44ph7HnH4mtzfH17C5xfjz5SM9ig9V0m7ODFr7kMmY+VtUyNQ306/p9GgUsQS586pP9BS9qfJ95QOZtAvW2d2Zeuor/FiUQiJPujnt715lnZ0trZzl1ZKpstQpPGfdNknF4kNlphVxjMdmMjMyBHhwvnnmflqYgQEAVfpYx3wCAAA=</data>
    <length>876</length>
    <position>0</position>
    <sys_attachment>9e363842e4c038915e99f9d36169d7b5</sys_attachment>
  </sys_attachment_doc>
</record_update>`,
        })
        expect(changedFiles).toHaveLength(0)
    })
    test('should not transform CSS XML into any Fluent changes', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'assets')
        const project = createProject({
            rootDir,
            config: {
                staticContentDir: 'static',
            },
        })
        const { changedFiles } = await project.transform({
            path: 'changes.xml',
            content: `<?xml version="1.0"?>
<record_update>
  <sys_ux_theme_asset action="INSERT_OR_UPDATE">
    <sys_id>915a0fb4aa254394a7fccda11d007bef</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <category>font</category>
    <name>styles.css</name>
  </sys_ux_theme_asset>
  <sys_attachment action="INSERT_OR_UPDATE">
    <sys_id>779c20fe9d7638a01e43294a86da94e1</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <chunk_size_bytes>933336</chunk_size_bytes>
    <compressed>true</compressed>
    <content_type>text/css</content_type>
    <file_name>styles.css</file_name>
    <hash>26e1223874615486e78e1612ed432e14</hash>
    <size_bytes>22</size_bytes>
    <size_compressed>40</size_compressed>
    <state>available</state>
    <table_name>sys_ux_theme_asset</table_name>
    <table_sys_id>915a0fb4aa254394a7fccda11d007bef</table_sys_id>
  </sys_attachment>
  <sys_attachment_doc action="INSERT_OR_UPDATE">
    <sys_id>f453906eb9b32c6ed3d836256a85315b</sys_id>
    <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
    <data>H4sIAAAAAAAAAytQqOZSAILk/Jz8IiuFotQUa65aLgCEemYgFgAAAA==</data>
    <length>56</length>
    <position>0</position>
    <sys_attachment>779c20fe9d7638a01e43294a86da94e1</sys_attachment>
  </sys_attachment_doc>
</record_update>`,
        })
        expect(changedFiles).toHaveLength(0)
    })
    // TODO: remove when we have generic attachment support
    test('should not transform attachment XML into any Fluent changes', async () => {
        const rootDir = path.resolve(__dirname, 'apps', 'assets')
        const project = createProject({
            rootDir,
            config: {
                staticContentDir: 'static',
            },
        })
        const { changedFiles } = await project.transform({
            path: 'changes.xml',
            content: `<?xml version="1.0" encoding="UTF-8"?>
<record_update table="sys_store_app">
    <sys_store_app action="INSERT_OR_UPDATE">
        <active>true</active>
        <name>ServiceNow IDE</name>
        <version>3.0.0-rc.9-1752203724849</version>
        <sys_id>fd254d9443a161100967247e6bb8f200</sys_id>
    </sys_store_app>
    <sys_attachment action="INSERT_OR_UPDATE">
        <content_type>application/zip</content_type>
        <file_name>sncencZZYY.application.zip</file_name>
        <sys_id>f23bec3bff6a62107b61ffffffffff27</sys_id>
    </sys_attachment>
    <sys_attachment_doc action="INSERT_OR_UPDATE">
        <data>PgRgyYFSnHA1Q3pnwJdIdSp+s/PPbwmtZqp</data>
        <length>123</length>
        <sys_attachment sys_id="f23bec3bff6a62107b61ffffffffff27">f23bec3bff6a62107b61ffffffffff27</sys_attachment>
        <sys_id>d94b207bff6a62107b61ffffffffff83</sys_id>
    </sys_attachment_doc>
</record_update>`,
        })
        expect(changedFiles).toHaveLength(0)
    })
})
