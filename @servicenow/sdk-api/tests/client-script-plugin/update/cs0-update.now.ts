import { ClientScript } from '@servicenow/sdk/core'

ClientScript({
    $id: Now.ID['a660db2d62aee789011544ab0656752a'],
    type: 'onChange',
    table: 'x_cs_test',
    script: `function onChange() {
    g_form.addInfoMessage('cool')
}`,
    name: 'modified_name',
    description: 'changed',
    messages: 'changed',
    global: false,
    active: false,
    view: 'app_task_view',
    field: 'active',
    uiType: 'mobile_or_service_portal',
})
