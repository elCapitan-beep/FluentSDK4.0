"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UiPagePlugin = void 0;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const sdk_build_core_2 = require("@servicenow/sdk-build-core");
const fast_xml_parser_1 = require("fast-xml-parser");
const now_id_plugin_1 = require("./now-id-plugin");
const parserOptions = {
    ignoreAttributes: false,
    alwaysCreateTextNode: true,
    htmlEntities: true,
    preserveOrder: true,
    attributeNamePrefix: '@_',
    commentPropName: '@_comment',
    processEntities: false,
};
const builderOptions = {
    ignoreAttributes: false,
    preserveOrder: true,
    attributeNamePrefix: '@_',
    commentPropName: '@_comment',
    format: true,
    processEntities: true,
    // A valid but undocumented option
    // https://github.com/NaturalIntelligence/fast-xml-parser/blob/master/src/xmlbuilder/json2xml.js#L26
    // @ts-ignore
    entities: [
        // Match on &, &test, but not &amp;, &lt;, &gt;, &apos;, and &quot;
        // See: https://en.wikipedia.org/wiki/List_of_XML_and_HTML_character_entity_references#Standard_public_entity_sets_for_characters for the list of default XML entities
        { regex: /&(?!(amp;|lt;|gt;|apos;|quot;))/g, val: '$[AMP]' },
    ],
};
const POLARIS_APPSHELL_THEME_ID = 'c86a62e2c7022010099a308dc7c26022';
const parser = new fast_xml_parser_1.XMLParser(parserOptions);
// TODO: Remove this shim tag once we've shipped Glide support for this feature.
const nowUxGlobals = (themeId = POLARIS_APPSHELL_THEME_ID) => {
    return parser.parse(`<!-- @sdk:now-ux-globals -->
<!-- Resolved from sdk:now-ux-globals tag at NowSDK build time to support earlier Glide releases -->
<script>
window.NOW = {};
window.NOW.user = {};
window.NOW.batch_glide_ajax_requests = false;
window.g_ck = "$[gs.getSession().getSessionToken()]";
</script>
<!-- Include ServiceNow's required scripts -->
<g:requires name="scripts/doctype/functions_bootstrap14.js" />
<g:requires name="scripts/lib/prototype.js" />
<g:requires name="scripts/classes/ajax/GlideURL.js" />
<g:requires name="scripts/doctype/CustomEventManager.js" />
<g:requires name="scripts/classes/ajax/GlideAjax.js" />
<g:requires name="scripts/classes/GlideUser.js" />
<g2:client_script type="user" />
<link rel="preload" href="/uxasset/set-cache-buster/$[UxFrameworkScriptables.getFlushTimestamp()].js" as="script"></link>
<link data-source-id="glide-theme" rel="stylesheet" href="/$uxappimmutables.do?sysparm_request_type=ux_theme$[AMP]sysparm_app_sys_id=${themeId}$[AMP]uxpcb=$[UxFrameworkScriptables.getFlushTimestamp()]"></link>
<script type="module" src="/uxasset/externals/@devsnc/library-uxf/index.jsdbx"></script>
<!-- @sdk:now-ux-globals -->
`);
};
/**
 * Allows us to replace some tags at build time for an improved authoring experience.
 * These are tags that should eventually be supported natively by Glide. These tags
 * should resolve to behavior that will work on earlier versions of Glide in lieu
 * of platform support.
 * @param nodes - parsed XML nodes
 * @returns - parsed XML nodes and any replacements of synthetic tags
 */
const nodeTransformer = (nodes) => {
    for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const tag = Object.keys(node)[0];
        if (tag === 'sdk:now-ux-globals') {
            const themeId = node[':@']?.['@_theme-id'];
            nodes.splice(i, 1, ...nowUxGlobals(themeId));
            continue;
        }
        const body = node[tag];
        if (Array.isArray(body)) {
            node[tag] = nodeTransformer(body);
        }
    }
    return nodes;
};
exports.UiPagePlugin = sdk_build_core_1.Plugin.create({
    name: 'UiPagePlugin',
    records: {
        sys_ui_page: {
            toShape(record) {
                return {
                    success: true,
                    value: new sdk_build_core_1.CallExpressionShape({
                        source: record,
                        callee: 'UiPage',
                        args: [
                            record.transform(({ $ }) => ({
                                $id: $.val(now_id_plugin_1.NowIdShape.from(record)),
                                category: $.def(''),
                                endpoint: $,
                                description: $.def(''),
                                direct: $.toBoolean().def(false),
                                html: $.def(''),
                                clientScript: $.from('client_script').def(''),
                                processingScript: $.from('processing_script').def(''),
                            })),
                        ],
                    }),
                };
            },
        },
    },
    shapes: [
        {
            shape: sdk_build_core_1.CallExpressionShape,
            fileTypes: ['fluent'],
            async toRecord(callExpression, { config, factory, diagnostics }) {
                if (callExpression.getCallee() !== 'UiPage') {
                    return { success: false };
                }
                const arg = callExpression.getArgument(0).asObject();
                const endpoint = arg.get('endpoint').asString();
                const scope = config.scope;
                if (scope !== 'global' && !(0, sdk_build_core_2.isSNScope)(scope) && !endpoint.getValue().startsWith(`${scope}_`)) {
                    diagnostics.error(endpoint.getOriginalNode(), `endpoint must begin with '${scope}_'`);
                    return { success: false };
                }
                const name = endpoint.asString().getValue().replace(`${scope}_`, '').replace(/\.do$/, '');
                let html = arg.get('html').toString().getValue();
                if (html) {
                    try {
                        const nodes = parser.parse(html);
                        const transformed = nodeTransformer(nodes);
                        html = new fast_xml_parser_1.XMLBuilder(builderOptions).build(transformed);
                    }
                    catch (error) {
                        if (error instanceof Error) {
                            diagnostics.error(arg.get('html'), error.message);
                        }
                        else {
                            diagnostics.error(arg.get('html'), `html must be valid`);
                        }
                        return { success: false };
                    }
                }
                return {
                    success: true,
                    value: factory.createRecord({
                        source: callExpression,
                        table: 'sys_ui_page',
                        explicitId: arg.get('$id'),
                        properties: arg.transform(({ $ }) => ({
                            name: $.val(name),
                            endpoint: $.val(endpoint),
                            description: $,
                            direct: $.def(false),
                            category: $,
                            html: $.val(html).toCdata(),
                            client_script: $.from('clientScript').toCdata(),
                            processing_script: $.from('processingScript').toCdata(),
                        })),
                    }),
                };
            },
        },
    ],
});
//# sourceMappingURL=ui-page-plugin.js.map