import { ClientScript } from '@servicenow/sdk/core'

ClientScript({
    $id: Now.ID['script-id'],
    type: 'onCellEdit',
    table: 'x_cs_table',
    script: `function onCellEdit() {
    g_form.addInfoMessage('cool')
}`,
    name: 'my_scripts',
    description: 'cool',
    global: false,
    view: 'app_task_view',
    field: 'state',
    uiType: 'mobile_or_service_portal',
})
