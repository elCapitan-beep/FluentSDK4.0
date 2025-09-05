import { DocumentIdColumn, StringColumn, Table, TableNameColumn } from '../../../db'

const model_table = TableNameColumn({})

export const atf_input_variable = Table({
    name: 'atf_input_variable',
    schema: {
        element: StringColumn({}),
        model_table,
        model_id: DocumentIdColumn({ dependent: model_table }),
    },
})
