import { ClientScript } from '@servicenow/sdk/core'

ClientScript({
    $id: Now.ID['script-id'],
    type: 'onSubmit',
    table: 'x_cs_table',
    script: `function onSubmit() {
    g_form.addInfoMessage('cool')
}`,
    name: 'my_scripts',
    description: 'cool',
    uiType: 'all',
})
