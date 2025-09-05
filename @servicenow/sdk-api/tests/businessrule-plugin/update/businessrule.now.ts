import { BusinessRule } from '@servicenow/sdk/core'

BusinessRule({
    $id: Now.ID['28dbe31d7fb0ebeb72c32b371a6f554a'],
    name: 'custom_rule',
    table: 'sn_itam_recomm_workspace',
    when: 'async',
    action: ['update'],
    message: '<p>simple message</p>',
    addMessage: true,
    condition: 'false',
    script: `gs.addInfoMessage('script');
gs.addInfoMessage("Update from the instance");`,
})
