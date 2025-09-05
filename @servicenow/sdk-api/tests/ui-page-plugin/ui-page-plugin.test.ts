import { Project } from '../../src'
import { createProject, FluentXmlFluentTest, xml, XmlFluentXmlTest } from '../test-utils'
import { path, GUID } from '@servicenow/sdk-build-core'

const SCOPE_ID = '11111111111111111111111111111111'
const SCOPE = 'x_test_snc'
describe('UI Pages', () => {
    test('fluent to XML with scope diagnostic message', async () => {
        const project = createProject({ config: { scope: 'x_test_snc' } })
        project.addFile({
            path: 'src/fluent/my-page.now.ts',
            content: `import { UiPage } from '@servicenow/sdk/core'
UiPage({
    $id: Now.ID['my-page'],
    endpoint: 'x_snc_boats.do',
    })
   
`,
        })
        const diagnostics = await project.getDiagnostics()
        expect(diagnostics).toHaveLength(1)
        expect(diagnostics[0].message).toEqual("endpoint must begin with 'x_test_snc_'")
    })
    test('fluent to XML with only mandatory fields', async () => {
        const project = createProject({ config: { scope: SCOPE } })
        const recordId = project.registerExplicitId('sys_ui_page', 'my-page')
        const fluentFile = project.addFile({
            path: 'src/fluent/my-page.now.ts',
            content: `import { UiPage } from '@servicenow/sdk/core'
UiPage({
    $id: Now.ID['my-page'],
    endpoint: 'x_test_snc_boats.do',
}) 
`,
        })
        const output = await fluentFile.getOutput()
        expect(output).toHaveLength(1)
        expect(output[0].content).toEqual(`<?xml version="1.0"?>
<record_update>
  <sys_ui_page action="INSERT_OR_UPDATE">
    <sys_id>${recordId}</sys_id>
    <sys_scope display_value="${SCOPE}">${SCOPE_ID}</sys_scope>
    <category/>
    <client_script/>
    <description/>
    <direct>false</direct>
    <endpoint>x_test_snc_boats.do</endpoint>
    <html/>
    <name>boats</name>
    <processing_script/>
  </sys_ui_page>
</record_update>`)
    })

    test('fluent to XML with html file', async () => {
        const project = createProject({ config: { scope: SCOPE } })
        const recordId = project.registerExplicitId('sys_ui_page', 'hello-id')

        project.addFile({ path: 'src/ui/hello.html', content: '<h1>Hello</h1>' })
        const fluentFile = project.addFile({
            path: 'src/fluent/hello.now.ts',
            content: `import { UiPage } from '@servicenow/sdk/core'
UiPage({
    $id: Now.ID['hello-id'],
    endpoint: 'x_test_snc_boats.do',
    html: Now.include('../ui/hello.html')
})`,
        })

        const output = await fluentFile.getOutput()
        expect(output).toHaveLength(1)
        expect(output[0].content).toEqual(`<?xml version="1.0"?>
<record_update>
  <sys_ui_page action="INSERT_OR_UPDATE">
    <sys_id>${recordId}</sys_id>
    <sys_scope display_value="${SCOPE}">${SCOPE_ID}</sys_scope>
    <category/>
    <client_script/>
    <description/>
    <direct>false</direct>
    <endpoint>x_test_snc_boats.do</endpoint>
    <html><![CDATA[
<h1>Hello</h1>]]></html>
    <name>boats</name>
    <processing_script/>
  </sys_ui_page>
</record_update>`)
    })

    test('fluent to XML with inline html', async () => {
        const project = createProject({ config: { scope: SCOPE } })
        const recordId = project.registerExplicitId('sys_ui_page', 'hello-id')

        const fluentFile = project.addFile({
            path: 'src/fluent/hello.now.ts',
            content: `import { UiPage } from '@servicenow/sdk/core'
UiPage({
    $id: Now.ID['hello-id'],
    endpoint: 'x_test_snc_boats.do',
    html: '<h1>Hello</h1>'
})`,
        })

        const output = await fluentFile.getOutput()
        expect(output).toHaveLength(1)
        expect(output[0].content).toEqual(`<?xml version="1.0"?>
<record_update>
  <sys_ui_page action="INSERT_OR_UPDATE">
    <sys_id>${recordId}</sys_id>
    <sys_scope display_value="${SCOPE}">${SCOPE_ID}</sys_scope>
    <category/>
    <client_script/>
    <description/>
    <direct>false</direct>
    <endpoint>x_test_snc_boats.do</endpoint>
    <html><![CDATA[
<h1>Hello</h1>]]></html>
    <name>boats</name>
    <processing_script/>
  </sys_ui_page>
</record_update>`)
    })

    test('fluent to XML with html and tag replacement', async () => {
        const project = createProject({ config: { scope: SCOPE } })
        const recordId = project.registerExplicitId('sys_ui_page', 'hello-id')

        project.addFile({
            path: 'src/ui/hello.html',
            content: `<html>
    <head>
        <title>Example</title>
        <sdk:now-ux-globals theme-id="1234abc"></sdk:now-ux-globals>
    </head>
    <body>
        <span style='{"color":"salmon"}'>This is an example</span>
    </body>
</html>`,
        })
        const fluentFile = project.addFile({
            path: 'src/fluent/hello.now.ts',
            content: `import { UiPage } from '@servicenow/sdk/core'
UiPage({
    $id: Now.ID['hello-id'],
    endpoint: 'x_test_snc_boats.do',
    html: Now.include('../ui/hello.html')
})`,
        })

        const output = await fluentFile.getOutput()
        expect(output).toHaveLength(1)
        expect(output[0].content).toEqual(`<?xml version="1.0"?>
<record_update>
  <sys_ui_page action="INSERT_OR_UPDATE">
    <sys_id>${recordId}</sys_id>
    <sys_scope display_value="${SCOPE}">${SCOPE_ID}</sys_scope>
    <category/>
    <client_script/>
    <description/>
    <direct>false</direct>
    <endpoint>x_test_snc_boats.do</endpoint>
    <html><![CDATA[
<html>
  <head>
    <title>Example</title>
    <!-- @sdk:now-ux-globals -->
    <!-- Resolved from sdk:now-ux-globals tag at NowSDK build time to support earlier Glide releases -->
    <script>window.NOW = {};
window.NOW.user = {};
window.NOW.batch_glide_ajax_requests = false;
window.g_ck = "$[gs.getSession().getSessionToken()]";</script>
    <!-- Include ServiceNow's required scripts -->
    <g:requires name="scripts/doctype/functions_bootstrap14.js"></g:requires>
    <g:requires name="scripts/lib/prototype.js"></g:requires>
    <g:requires name="scripts/classes/ajax/GlideURL.js"></g:requires>
    <g:requires name="scripts/doctype/CustomEventManager.js"></g:requires>
    <g:requires name="scripts/classes/ajax/GlideAjax.js"></g:requires>
    <g:requires name="scripts/classes/GlideUser.js"></g:requires>
    <g2:client_script type="user"></g2:client_script>
    <link rel="preload" href="/uxasset/set-cache-buster/$[UxFrameworkScriptables.getFlushTimestamp()].js" as="script"></link>
    <link data-source-id="glide-theme" rel="stylesheet" href="/$uxappimmutables.do?sysparm_request_type=ux_theme$[AMP]sysparm_app_sys_id=1234abc$[AMP]uxpcb=$[UxFrameworkScriptables.getFlushTimestamp()]"></link>
    <script type="module" src="/uxasset/externals/@devsnc/library-uxf/index.jsdbx"></script>
    <!-- @sdk:now-ux-globals -->
  </head>
  <body>
    <span style="{"color":"salmon"}">This is an example</span>
  </body>
</html>]]></html>
    <name>boats</name>
    <processing_script/>
  </sys_ui_page>
</record_update>`)
    })

    test('fluent to XML with html file import', async () => {
        const rootDir = path.resolve(__dirname, 'import')
        const project = createProject({
            rootDir,
            config: {
                scope: SCOPE,
                staticContentPaths: {
                    'src/ui/*.html': 'module-alias/*.html',
                },
            },
        })
        const recordId = project.registerExplicitId('sys_ui_page', 'hello-id')
        const fluentFile = project.addFile({
            path: 'src/fluent/hello.now.ts',
            content: `import { UiPage } from '@servicenow/sdk/core'
import hello from '../ui/hello.html'
UiPage({
    $id: Now.ID['hello-id'],
    endpoint: 'x_test_snc_boats.do',
    html: hello
})
`,
        })

        const output = await fluentFile.getOutput()
        const diagnostics = await fluentFile.getDiagnostics()
        expect(diagnostics.map((d) => d.message)).toHaveLength(0)
        expect(output).toHaveLength(1)
        expect(output[0].content).toEqual(`<?xml version="1.0"?>
<record_update>
  <sys_ui_page action="INSERT_OR_UPDATE">
    <sys_id>${recordId}</sys_id>
    <sys_scope display_value="${SCOPE}">${SCOPE_ID}</sys_scope>
    <category/>
    <client_script/>
    <description/>
    <direct>false</direct>
    <endpoint>x_test_snc_boats.do</endpoint>
    <html><![CDATA[
<!-- @fluent-import-html WARNING: This file was imported from the output of a static build. Modifications of any kind are likely to result in unintended behavior. In most cases, you should edit the source file of the HTML imported below. If you are absolutely certain you want to take control of this HTML, you can remove this comment to prevent the SDK from regenerating it. However, you will then be responsible for the management of this HTML in your Fluent file. -->
<h1>Hello Import Resolved</h1>]]></html>
    <name>boats</name>
    <processing_script/>
  </sys_ui_page>
</record_update>`)
    })

    test('fluent to XML with html file diagnostic message', async () => {
        const project = createProject({ config: { scope: SCOPE } })
        project.addFile({
            path: 'src/ui/hello.html',
            content:
                '<?xml version="1.0" \n' +
                '<j:jelly trim="false" xmlns:j="jelly:core" xmlns:g="glide" xmlns:j2="null" xmlns:g2="null">\n' +
                '</j:jelly>',
        })
        project.addFile({
            path: 'src/fluent/hello.now.ts',
            content: `import { UiPage } from '@servicenow/sdk/core'
UiPage({
    $id: Now.ID['hello-id'],
    endpoint: 'x_test_snc_boats.do',
    html: Now.include('../ui/hello.html')
    })
`,
        })
        const diagnostics = await project.getDiagnostics()
        expect(diagnostics).toHaveLength(1)
        expect(diagnostics[0].message).toEqual('Pi Tag is not closed.')
    })
    test('XML to fluent', async () => {
        const project = createProject({ config: { scope: SCOPE } })
        const id = GUID()
        const { changedFiles } = await project.transform({
            path: 'changes.xml',
            content: `<?xml version="1.0"?>
<record_update>
  <sys_ui_page action="INSERT_OR_UPDATE">
    <sys_id>${id}</sys_id>
    <sys_scope display_value="x_test_snc">11111111111111111111111111111111</sys_scope>
    <category>general</category>
    <description>Test UI Page</description>
    <client_script/>
    <direct>false</direct>
    <endpoint>x_test_snc_boats.do</endpoint>
    <html><![CDATA[<h1>Hello</h1>]]></html> 
    <name>boats</name>
    <processing_script/>
   </sys_ui_page> 
</record_update>`,
        })

        expect(changedFiles).toHaveLength(1)
        const newFile = changedFiles[0]
        expect(newFile).toBeDefined()
        expect(newFile.getPath()).toBe(path.join(project.getRootDir(), 'src', 'fluent', 'generated', 'changes.now.ts'))
        expect(newFile.getContent()).toBe(`import { UiPage } from '@servicenow/sdk/core'

UiPage({
    $id: Now.ID['${id}'],
    category: 'general',
    endpoint: 'x_test_snc_boats.do',
    description: 'Test UI Page',
    html: '<h1>Hello</h1>',
})
`)
    })
    test('transform with existing and required fields should result in the same code', async () => {
        const project = new Project()
        const recordId = GUID()
        const uiPageContent = `import { UiPage } from '@servicenow/sdk/core'

UiPage({
    $id: Now.ID['${recordId}'],
    endpoint: 'x_test_snc_boats.do',
})
`
        project.addFile({
            path: 'src/fluent/my-page.now.ts',
            content: uiPageContent,
        })
        const { changedFiles } = await project.transform({
            path: 'changes.xml',
            content: `<?xml version="1.0"?>
<record_update>
  <sys_ui_page action="INSERT_OR_UPDATE">
    <sys_id>${recordId}</sys_id>
    <sys_scope display_value="${SCOPE}">${SCOPE_ID}</sys_scope>
    <category/>
    <client_script/>
    <description/>
    <direct>false</direct>
    <endpoint>x_test_snc_boats.do</endpoint>
    <html/>
    <name>boats</name>
    <processing_script/>
  </sys_ui_page>
</record_update>`,
        })

        expect(changedFiles).toHaveLength(0)
    })
    test('fluent to XML with scripts in clientscript and processing_script fields', async () => {
        const project = createProject({
            rootDir: __dirname,
            config: { scope: 'x_test_snc', fluentDir: 'fluent', serverModulesDir: 'server' },
        })
        const recordId = project.registerExplicitId('sys_ui_page', 'my-page')
        const file = project.addFile({
            path: 'fluent/ui-page.now.ts',
            content: `import { UiPage } from '@servicenow/sdk/core'
import { myUiScript } from '../server/script.js'

UiPage({
    $id: Now.ID['my-page'],
    endpoint: 'x_test_snc_boats.do',
    clientScript: 'console.log("hello world")',
    processingScript: myUiScript
})`,
        })
        project.addFile({
            path: 'server/script.js',
            content: `export function myUiScript() {
    console.log('testing')
}`,
        })
        const output = await file.getOutput()
        const diagnostics = await project.getDiagnostics()
        expect(diagnostics).toHaveLength(0)
        expect(output).toHaveLength(1)
        expect(output[0].content).toEqual(`<?xml version="1.0"?>
<record_update>
  <sys_ui_page action="INSERT_OR_UPDATE">
    <sys_id>${recordId}</sys_id>
    <sys_scope display_value="${SCOPE}">${SCOPE_ID}</sys_scope>
    <category/>
    <client_script><![CDATA[console.log("hello world")]]></client_script>
    <description/>
    <direct>false</direct>
    <endpoint>x_test_snc_boats.do</endpoint>
    <html/>
    <name>boats</name>
    <processing_script><![CDATA[// @fluent-module myUiScript;false;x_test_snc/x_test/1.0.0/server/script.js
// WARNING: This code is generated by the ServiceNow SDK in order to provide
// support for modular JavaScript. Modifications of any kind are likely to
// result in unintended behavior. In most cases, you should edit the source
// file of the module imported below. If you are absolutely certain you want
// to take control of this code, you can remove this comment to prevent the
// SDK from regenerating it. However, you will then be responsible for the
// management of this code in your Fluent file.
const { myUiScript } = require('x_test_snc/x_test/1.0.0/server/script.js');
myUiScript();]]></processing_script>
  </sys_ui_page>
</record_update>`)
    })

    test("XML to fluent shouldn't replace the module/identifier with glue code if it's unchanged", async () => {
        const project = createProject({
            rootDir: __dirname,
            config: { scope: 'x_test_snc', fluentDir: 'fluent', serverModulesDir: 'server' },
        })
        project.addFile({
            path: 'server/script.js',
            content: `export function myUiScript() {
    console.log('testing')
}`,
        })
        project.addFile({
            path: 'fluent/ui-page.now.ts',
            content: `import { UiPage } from '@servicenow/sdk/core'
import { myUiScript } from '../server/script.js'

UiPage({
    $id: '11111111111111111111111111111112',
    endpoint: 'x_test_snc_boats.do',
    clientScript: \`console.log("hello world")\`,
    processingScript: myUiScript,
})`,
        })

        const { changedFiles } = await project.transform([
            {
                path: 'ui-page.xml',
                content: `<?xml version="1.0"?>
<record_update>
    <sys_ui_page action="INSERT_OR_UPDATE">
        <sys_id>11111111111111111111111111111112</sys_id>
        <sys_scope display_value="${SCOPE}">${SCOPE_ID}</sys_scope>
        <category/>
        <client_script><![CDATA[console.log("hello world")]]></client_script>
        <description>Boats</description>
        <direct>false</direct>
        <endpoint>x_test_snc_boats.do</endpoint>
        <html/>
        <name>boats</name>
        <processing_script><![CDATA[// @fluent-module myUiScript;false;x_test_snc/x_test/1.0.0/server/script.js
// WARNING: This code is generated by the ServiceNow SDK in order to provide
// support for modular JavaScript. Modifications of any kind are likely to
// result in unintended behavior. In most cases, you should edit the source
// file of the module imported below. If you are absolutely certain you want
// to take control of this code, you can remove this comment to prevent the
// SDK from regenerating it. However, you will then be responsible for the
// management of this code in your Fluent file.
const { myUiScript } = require('x_test_snc/x_test/1.0.0/server/script.js');
myUiScript();]]></processing_script>
    </sys_ui_page>
</record_update>`,
            },
            {
                path: 'script.xml',
                content: `<?xml version="1.0"?>
<record_update>
<sys_module action="INSERT_OR_UPDATE">
    <sys_id>11111111111111111111111111111113</sys_id>
    <content><![CDATA[export function myUiScript() {
    console.log('testing')
}
]]></content>
    <external_source>false</external_source>
    <path>x_test_snc/x_test/1.0.0/server/script.js</path>    
</sys_module>
</record_update>
`,
            },
        ])
        expect(changedFiles).toHaveLength(1)
        expect(changedFiles[0].getName()).toBe('ui-page.now.ts')
        const newFile = changedFiles[0]
        expect(newFile).toBeDefined()
        const expected = `import { UiPage } from '@servicenow/sdk/core'
import { myUiScript } from '../server/script.js'

UiPage({
    $id: '11111111111111111111111111111112',
    endpoint: 'x_test_snc_boats.do',
    clientScript: \`console.log("hello world")\`,
    processingScript: myUiScript,
    description: 'Boats',
})`
        expect(changedFiles[0].getContent().trim()).toEqual(expected.trim())
    })

    test('fluent to XML with html file with proper escaping', async () => {
        const project = createProject({ config: { scope: SCOPE } })
        const recordId = project.registerExplicitId('sys_ui_page', 'hello-id')

        project.addFile({
            path: 'src/ui/hello.html',
            content:
                '<h1>&laquo; &gt; Hello Friends &Pals! &lt; &raquo;</h1><p>Welcome to our party &amp; mingle thing!</p><span>We hope you enjoy $[AMP] have a good time.</span>',
        })
        const fluentFile = project.addFile({
            path: 'src/fluent/hello.now.ts',
            content: `import { UiPage } from '@servicenow/sdk/core'
UiPage({
    $id: Now.ID['hello-id'],
    endpoint: 'x_test_snc_boats.do',
    html: Now.include('../ui/hello.html')
})`,
        })

        const output = await fluentFile.getOutput()
        expect(output).toHaveLength(1)
        expect(output[0].content).toEqual(`<?xml version="1.0"?>
<record_update>
  <sys_ui_page action="INSERT_OR_UPDATE">
    <sys_id>${recordId}</sys_id>
    <sys_scope display_value="${SCOPE}">${SCOPE_ID}</sys_scope>
    <category/>
    <client_script/>
    <description/>
    <direct>false</direct>
    <endpoint>x_test_snc_boats.do</endpoint>
    <html><![CDATA[
<h1>$[AMP]laquo; &gt; Hello Friends $[AMP]Pals! &lt; $[AMP]raquo;</h1>
<p>Welcome to our party &amp; mingle thing!</p>
<span>We hope you enjoy $[AMP] have a good time.</span>]]></html>
    <name>boats</name>
    <processing_script/>
  </sys_ui_page>
</record_update>`)
    })

    test('fluent to XML with inline html with proper escaping', async () => {
        const project = createProject({ config: { scope: SCOPE } })
        const recordId = project.registerExplicitId('sys_ui_page', 'hello-id')

        const fluentFile = project.addFile({
            path: 'src/fluent/hello.now.ts',
            content: `import { UiPage } from '@servicenow/sdk/core'
UiPage({
    $id: Now.ID['hello-id'],
    endpoint: 'x_test_snc_boats.do',
    html: '<h1>&laquo; &gt; Hello Friends &Pals! &lt; &raquo;</h1><p>Welcome to our party &amp; mingle thing!</p><span>We hope you enjoy $[AMP] have a good time.</span>'
})`,
        })

        const output = await fluentFile.getOutput()
        expect(output).toHaveLength(1)
        expect(output[0].content).toEqual(`<?xml version="1.0"?>
<record_update>
  <sys_ui_page action="INSERT_OR_UPDATE">
    <sys_id>${recordId}</sys_id>
    <sys_scope display_value="${SCOPE}">${SCOPE_ID}</sys_scope>
    <category/>
    <client_script/>
    <description/>
    <direct>false</direct>
    <endpoint>x_test_snc_boats.do</endpoint>
    <html><![CDATA[
<h1>$[AMP]laquo; &gt; Hello Friends $[AMP]Pals! &lt; $[AMP]raquo;</h1>
<p>Welcome to our party &amp; mingle thing!</p>
<span>We hope you enjoy $[AMP] have a good time.</span>]]></html>
    <name>boats</name>
    <processing_script/>
  </sys_ui_page>
</record_update>`)
    })
})
describe('XML => Fluent => XML', () => {
    test('UI-Page with ClientScript and ProcessingScript round-trips correctly', async () => {
        const project = new Project({ rootDir: path.resolve(__dirname, 'project') })
        project.registerExplicitId('sys_script', 'br_id', '11111111111111111111111111111112')
        const originalFiles = [
            {
                path: 'sys_ui_page_11111111111111111111111111111112.xml',
                content: xml`<?xml version="1.0"?>
<record_update>
  <sys_ui_page action="INSERT_OR_UPDATE">
    <sys_id>11111111111111111111111111111112</sys_id>
    <sys_scope display_value="x_test">aaaa1111bbbb2222cccc3333dddd4444</sys_scope>
    <category/>
    <client_script><![CDATA[console.log("hello world")]]></client_script>
    <description/>
    <direct>false</direct>
    <endpoint>x_test_snc_boats.do</endpoint>
    <html><![CDATA[
<j:if test="\${true &amp;&amp; true}">hello world $[AMP] friends</j:if>]]></html>
    <name>snc_boats</name>
    <processing_script><![CDATA[console.log("hello world")]]></processing_script>
  </sys_ui_page>
</record_update>`,
            },
        ]
        const roundTripTest = new XmlFluentXmlTest(project, __dirname, originalFiles)
        await roundTripTest.verify()
    })
})
describe('Fluent => XML => Fluent', () => {
    test('Ui-Page round-trips correctly', async () => {
        const project = new Project({ rootDir: path.resolve(__dirname, 'project') })
        const roundTripTest = new FluentXmlFluentTest(project)

        roundTripTest.addId('sys_ui_page', 'ui_id')

        roundTripTest.addFluentFragment(
            `import { UiPage } from '@servicenow/sdk/core'
import { myUiScript } from './src/server/script.js'
UiPage({
    $id: Now.ID['ui_id'],
    endpoint: 'x_test_snc_boats.do',
    clientScript: \`console.log("hello world")\`,
    processingScript: myUiScript,
})`
        )

        await roundTripTest.verify()
    })
})
