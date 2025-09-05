export interface TemplateInfo {
    name: string
    description: string
    category: string
}

export interface TemplateFile {
    path: string
    content: string
}

export interface TemplateLeaf {
    info: TemplateInfo
    files: TemplateFile[]
}

export interface Templates {
    base: TemplateLeaf
    'javascript.react': TemplateLeaf
    'typescript.basic': TemplateLeaf
    'typescript.react': TemplateLeaf
    'javascript.basic': TemplateLeaf
}

export const templates: Templates
