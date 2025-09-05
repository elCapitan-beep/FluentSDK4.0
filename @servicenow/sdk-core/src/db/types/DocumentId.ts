import type { Column, Typed } from '../Column'
import type { Record } from '../Record'
import type { TableNameColumnType } from './TableName'

type DocumentIdColumnType<
    Type extends Record | string = Record | string, // Allowing strings to be assigned is an escape hatch
    Default extends Type = Type,
> = Column<Type, Default> & {
    dependent?: TableNameColumnType
}

// TODO: Figure out how to properly constrain values for this
/**
 * A Column for a document ID type field.
 *
 * @see https://docs.servicenow.com/csh?topicname=table-api-now-ts.html&version=latest
 *
 * @param config - an object that can include all base `Column` properties
 */
export function DocumentIdColumn<
    const Type extends Record | string,
    const Default extends Type,
    const C extends DocumentIdColumnType<Type, Default>,
>(config: C & DocumentIdColumnType<Type, Default>) {
    return config as Typed<Type, C>
}
