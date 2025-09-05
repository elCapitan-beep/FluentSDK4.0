import { ClientScript } from '@servicenow/sdk/core'

ClientScript({
    $id: Now.ID['script-id'],
    type: 'onChange',
    table: 'x_cs_table',
    script: `function onChange() {
    g_form.addInfoMessage('cool')
}`,
    name: 'my_scripts',
    description: 'cool',
    global: false,
    view: 'app_task_view',
    field: 'state',
})
