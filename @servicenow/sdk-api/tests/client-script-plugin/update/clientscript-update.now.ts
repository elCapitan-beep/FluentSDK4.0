import { ClientScript } from '@servicenow/sdk/core'

ClientScript({
    $id: Now.ID['40d145bffd224a09f6c60a7676d985e6'],
    type: 'onLoad',
    table: 'incident',
    script: 'function onLoad(){ console.log("execute this code") }',
    name: 'handle_incidents',
    description: 'cool',
    uiType: 'all',
})
