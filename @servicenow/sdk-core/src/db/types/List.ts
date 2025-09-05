import type { Column, Typed } from '../Column'
import type { Record } from '../Record'
import type { TableName } from '..'

type ListColumnType<
    RefTable extends TableName = TableName,
    Type extends Record<RefTable>[] = Record<RefTable>[],
    Default extends Type = Type,
> = Column<Type, Default> & {
    referenceTable?: RefTable
}

/**
 * A Column for a list type field.
 *
 * @see https://docs.servicenow.com/csh?topicname=table-api-now-ts.html&version=latest
 *
 * @param config - an object that can include all base `Column` properties
 *   * **referenceTable**? - table containing possible values for this list
 */
export function ListColumn<
    const RefTable extends TableName,
    const Type extends Record<RefTable>[],
    const Default extends Type,
    const C extends ListColumnType<RefTable, Type, Default>,
>(config: C & ListColumnType<RefTable, Type, Default>) {
    return config as Typed<Type, C>
}
