export type File = {
    path: string
    content: string
}

export type InstallCategory =
    | 'dictionary'
    | 'unload'
    | 'unload.demo'
    | 'update'
    | 'apply_once'
    | 'scope'
    | 'author_elective_update'

export type OutputFile = {
    name: string
    category: InstallCategory
    content: string
}
