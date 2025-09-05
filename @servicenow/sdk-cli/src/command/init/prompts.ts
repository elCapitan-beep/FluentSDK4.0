import { input, confirm, select, Separator } from '@inquirer/prompts'
import { logger } from '../../logger'
import type { Arguments } from './index'
import {
    Connector,
    type Credential,
    ProjectFactory,
    ProjectInitValidation,
    type TemplateInfo,
    type Templates,
} from '@servicenow/sdk-api'

const appNamePrompt = async (defaultAppName: string = 'Now SDK Example App') => {
    function normalize(value: string) {
        return value.trim()
    }

    const raw = await input({
        message: 'Name of ServiceNow Application: ',
        default: defaultAppName,
        validate: (value) => ProjectInitValidation.validateAppName(normalize(value)) ?? true,
    })

    return normalize(raw)
}

const templatePrompt = async (templates: (TemplateInfo & { id: keyof Templates })[]) => {
    type Choice = { value: keyof Templates; name?: string; description?: string }
    const choices: (Separator | Choice)[] = []
    let lastCategory: string | undefined
    for (const template of templates) {
        if (template.category && lastCategory !== template.category) {
            choices.push(new Separator(`-- ${template.category} --`))
            lastCategory = template.category
        }
        choices.push({
            name: template.name,
            value: template.id,
            description: template.description,
        })
    }
    const raw = await select({
        message: 'Select a template:',
        pageSize: choices.length,
        choices,
    })
    return raw
}

const scopeNamePrompt = async (defaultScopeName?: string | undefined) => {
    function normalize(value: string) {
        return value.trim()
    }

    const raw = await input({
        message: 'Scope name: ',
        default: defaultScopeName,
        transformer: normalize,
        // intentionally not validating the vendorPrefix here, so that users
        // can optionally override the whole scope (useful for internal/maint devs)
        validate: (value) => ProjectInitValidation.validateScopeName(normalize(value)) ?? true,
    })

    return normalize(raw)
}

const packageNamePrompt: (name: string) => Promise<string> = (generatedName: string) =>
    input({
        message: `NPM package name: `,
        default: generatedName,
        validate(pkgName: string) {
            const error = ProjectInitValidation.validateNpmPackageName(pkgName)
            if (error) {
                return error
            }
            return true
        },
    })

const needPrompt = (context: any, requiredFields: string[]) => {
    return requiredFields.some((field) => !context[field])
}

export async function askUserIfTheyWantToUpgrade() {
    return confirm({
        message: `Would you like to upgrade the ServiceNow SDK before scaffolding your new app?`,
    })
}

function getVendorPrefix(connector: Connector): Promise<string> {
    try {
        return connector.appCreatorVendorPrefix()
    } catch {
        return Promise.resolve('x_')
    }
}

export async function getPromptAnswers(
    context: Arguments,
    credential: Credential,
    templates: (TemplateInfo & { id: keyof Templates })[]
): Promise<{ appName: string; packageName: string; scopeName: string; templateId: keyof Templates }> {
    if (
        !needPrompt(context, ['appName', 'packageName', 'scopeName']) &&
        context.template &&
        context.template in templates
    ) {
        return { ...context, templateId: context.template } as {
            appName: string
            packageName: string
            scopeName: string
            templateId: keyof Templates
        }
    }

    const hasExistingTemplate = templates.some(({ id }) => id === context.template)
    const templateId = context.template && hasExistingTemplate ? context.template : await templatePrompt(templates)

    const appName = context.appName ?? (await appNamePrompt(context.appName))
    const packageName = context.packageName ?? (await packageNamePrompt(ProjectFactory.createNpmPackageName(appName)))

    const vendorPrefix = await getVendorPrefix(new Connector(credential))

    const defaultScopeName = `${vendorPrefix}${packageName.toLowerCase().replaceAll(/\W/g, '_')}`
        .slice(0, 18)
        .replace(/_$/, '')
    const scopeName = context.scopeName ?? (await scopeNamePrompt(defaultScopeName))
    return {
        appName,
        packageName,
        scopeName,
        templateId,
    }
}

export async function getPromptAnswersForInitConvert(context: Arguments) {
    if (!needPrompt(context, ['packageName'])) {
        return { ...context }
    }

    logger.info(`Please provide the missing required fields:`)
    const packageName = await packageNamePrompt('')
    return {
        packageName,
    }
}
