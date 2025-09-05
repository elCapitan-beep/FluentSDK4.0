import { ClientScript } from '@servicenow/sdk/core'

ClientScript({
    $id: Now.ID['script-id'],
    type: 'onLoad',
    table: 'x_cs_table',
    script: 'function onLoad(){ g_form.addInfoMessage("hello") }',
    name: 'my_scripts',
    description: 'cool',
    global: false,
    view: 'app_task_view',
})
