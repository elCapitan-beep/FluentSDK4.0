import type { choiceDropdownType } from './Choice'
import type { Typed } from '../Column'
import type { TableName } from '../Table'
import type { ChoiceColumnType, Choices, SuggestionOrChoiceType } from './Choice'

export type StringColumnType<
    TChoices extends Choices<string> = Choices<string>,
    Dropdown extends choiceDropdownType = choiceDropdownType,
    Type extends SuggestionOrChoiceType<Dropdown, TChoices> = SuggestionOrChoiceType<Dropdown, TChoices>,
    Default extends Type = Type,
    ReferenceSchema extends TableName = TableName,
> = ChoiceColumnType<TChoices, Type, Default, ReferenceSchema, Dropdown>

/**
 * A Column for a string type field.
 *
 * @see https://docs.servicenow.com/csh?topicname=table-api-now-ts.html&version=latest
 *
 * @param config - an object that can include all base `Column` properties
 *   * **maxLength**? - maximum number of characters allowed in this field
 */
export function StringColumn<
    const TChoices extends Choices<string>,
    const Type extends SuggestionOrChoiceType<Dropdown, TChoices>,
    const Default extends Type,
    const C extends StringColumnType<TChoices, Dropdown, Type, Default, ReferenceSchema>,
    const ReferenceSchema extends TableName = TableName,
    const Dropdown extends choiceDropdownType = 'none',
>(choices: C & StringColumnType<TChoices, Dropdown, Type, Default, ReferenceSchema>) {
    return choices as Typed<Type, C>
}
