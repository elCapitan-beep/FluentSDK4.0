"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Plugins = exports.Plugin = void 0;
const typescript_1 = require("../typescript");
const shape_1 = require("./shape");
const database_1 = require("./database");
const util_1 = require("../util");
const cache_1 = require("./cache");
function setCreator(creator, result) {
    if (result.success) {
        result.value = Array.isArray(result.value)
            ? result.value.map((r) => r.setCreator(creator))
            : result.value.setCreator(creator);
    }
    return result;
}
class Plugin {
    config;
    nodeToShapeCache = new cache_1.Cache();
    shapeToSubclassCache = new cache_1.Cache();
    shapeToRecordCache = new cache_1.Cache();
    relationships = {};
    references = {};
    constructor(config) {
        this.config = config;
        for (const [table, config] of Object.entries(this.config.records ?? {})) {
            this.parseRelationships([table, config.relationships]);
        }
    }
    parseRelationships([table, relationships]) {
        if (table === '*' || !relationships) {
            return;
        }
        this.relationships[table] = { ...this.relationships[table], ...relationships };
        for (const [subTable, subConfig] of Object.entries(relationships)) {
            if (typeof subConfig.via === 'string') {
                const [parent, child] = subConfig.inverse ? [subTable, table] : [table, subTable];
                this.references[child] = { ...this.references[child], [subConfig.via]: parent };
            }
            this.parseRelationships([subTable, subConfig.relationships]);
        }
    }
    /**
     * Creates a new Fluent plugin from the provided configuration.
     *
     * Plugins are the primary mechanism for extending the Fluent DSL and providing support for
     * new types of ServiceNow entities. Plugins implement handlers responsible for parsing and
     * transforming Fluent code, ServiceNow records, and any other files that exist within a
     * Fluent project.
     *
     * The build system orchestrates the plugins together to carry a project through all the
     * stages of building and bidirectionally syncing a Fluent project, invoking each plugin's
     * handlers at the appropriate points in the process, and providing the relevant inputs and
     * context.
     *
     * During a regular build, the stages are:
     *
     * 1. Traverse the full AST of all the Fluent code, transforming each node into a shape
     * 2. Transform each shape into a more specific subclass of that shape
     * 3. Transform each subclassed shape into one or more ServiceNow records
     * 4. Serialize each record into an output file
     *
     * During bidirectional sync, the stages are:
     *
     * 1. Perform stage 1 from the regular build process to get the existing shapes
     * 2. Perform stage 2 from the regular build process to subclass those existing shapes
     * 3. Perform stage 3 from the regular build process to get the existing records
     * 4. Parse input files (usually XML from a ServiceNow instance) to get the incoming records
     * 5. Merge the incoming records into the existing records so that all changes are reflected
     * 6. Transform each merged record into a shape
     * 7. Commit each shape to the Fluent AST, generating new nodes as needed
     *
     * @example
     * // Stages of a regular build
     * const CoolPlugin = Plugin.create({
     *     name: 'CoolPlugin',
     *     nodes: [
     *         {
     *             node: 'CallExpression',
     *             toShape(node) {
     *                 // BUILD STAGE 1: A CallExpression node is transformed into a CallExpressionShape.
     *             }
     *         }
     *     ],
     *     shapes: [
     *         {
     *             shape: CallExpressionShape,
     *             toSubclass(shape) {
     *                 // BUILD STAGE 2: The CallExpressionShape from stage 1 is transformed into a CoolShape.
     *             }
     *         },
     *         {
     *             shape: CoolShape,
     *             toRecord(shape) {
     *                 // BUILD STAGE 3: The CoolShape from stage 2 is transformed into a cool_table record.
     *             }
     *         }
     *     ],
     *     records: {
     *         cool_table: {
     *             toFile(record) {
     *                 // BUILD STAGE 4: The cool_table record from stage 3 is serialized into an output file.
     *             }
     *         }
     *     },
     * })
     *
     * @example
     * // Stages of bidirectional sync
     * const CoolPlugin = Plugin.create({
     *     name: 'CoolPlugin',
     *     nodes: [
     *         {
     *             node: 'CallExpression',
     *             toShape(node) {
     *                 // SYNC STAGE 1: An existing CallExpression node is transformed into a CallExpressionShape.
     *             }
     *         }
     *     ],
     *     shapes: [
     *         {
     *             shape: CallExpressionShape,
     *             toSubclass(shape) {
     *                 // SYNC STAGE 2: The existing CallExpressionShape from stage 1 is transformed into a CoolShape
     *             },
     *             commit(shape, target) {
     *                 // SYNC STAGE 7: The new CoolShape from stage 6, which now contains the changes from the
     *                 // incoming cool_table record, is committed to the original CallExpression node.
     *                 //
     *                 // NOTES:
     *                 // - Since CoolShape extends CallExpressionShape, and there is no commit function
     *                 //   for CoolShape, this commit function is used. If, for some reason, CoolShape
     *                 //   needed to be committed differently than other CallExpressionShapes, then this
     *                 //   plugin would need to implement a commit function for CoolShape.
     *                 // - If the incoming cool_table record didn't already exist in the code, then the
     *                 //   build system would generate an arbitrary new node before passing it into this
     *                 //   commit function as the target. So the implementation should never assume that
     *                 //   the target is a CallExpression node.
     *             }
     *         },
     *         {
     *             shape: CoolShape,
     *             toRecord(shape) {
     *                 // SYNC STAGE 3: The existing CoolShape from stage 2 is transformed into a cool_table record.
     *             }
     *         }
     *     ],
     *     files: [
     *         {
     *             extension: 'xml',
     *             toRecord(file) {
     *                 // SYNC STAGE 4: An incoming XML file with changes is parsed into a cool_table record.
     *             }
     *         }
     *     ],
     *     records: {
     *         cool_table: {
     *             toShape(record) {
     *                 // SYNC STAGE 6: After the incoming cool_table record from stage 4 is merged into the
     *                 // existing one from stage 3, the merged record is transformed back into a CoolShape.
     *             }
     *         }
     *     },
     * })
     */
    static create(config) {
        return new Plugin(config);
    }
    getName() {
        return this.config.name;
    }
    getDescendants(parent, database) {
        const descendantRelationships = Object.entries(this.relationships[parent.getTable()] ?? {}).filter(([, { descendant }]) => descendant);
        const descendants = [];
        const push = (children) => {
            for (const child of [children].flat()) {
                if (child) {
                    descendants.push(child);
                    descendants.push(...this.getDescendants(child, database));
                }
            }
        };
        for (const [childTable, { via, inverse = false }] of descendantRelationships) {
            if (typeof via === 'string') {
                if (inverse) {
                    parent
                        .get(via)
                        .ifDefined()
                        ?.toString()
                        .pipe((v) => push(database.get(childTable, v.getValue())));
                }
                else {
                    push(database.query(childTable, { [via]: parent.toString().getValue() }));
                }
            }
            else if (typeof via === 'function') {
                push(database.query(childTable).filter((child) => via(parent, child)));
            }
            else {
                push(database.query(childTable, Object.fromEntries(Object.entries(via).map((entry) => {
                    const [parentColumn, childColumn] = inverse ? entry : [entry[1], entry[0]];
                    return [childColumn, parent.get(parentColumn).getValue()];
                }))));
            }
        }
        return descendants;
    }
    getCoalesceStrategy(table) {
        return (this.config.records ?? {})[table]?.coalesce;
    }
    getCoalesceTables() {
        return Object.entries(this.config.records ?? {})
            .filter(([_, val]) => val.coalesce)
            .map(([table]) => table);
    }
    getTables(relationships, tables = []) {
        const tableEntries = relationships
            ? Object.entries(relationships).filter(([, val]) => val.descendant)
            : Object.entries(this.config.records ?? {}).filter(([, val]) => val.toShape);
        tables.push(...tableEntries.filter(([table]) => table !== '*').map(([table]) => table));
        tableEntries
            .filter(([_, val]) => val.relationships)
            .forEach(([_, val]) => this.getTables(val.relationships, tables));
        return new Set(tables);
    }
    getReferenceColumns(table) {
        return this.references[table] ?? {};
    }
    getRelationships() {
        return this.relationships;
    }
    flushCache() {
        this.nodeToShapeCache.clear();
        this.shapeToRecordCache.clear();
    }
    async nodeToShape(node, context) {
        const entry = this.nodeToShapeCache.get(node.compilerNode);
        if (entry) {
            return entry.isError() ? { success: false } : entry.unwrap();
        }
        try {
            for (const config of this.config.nodes ?? []) {
                if (config.toShape &&
                    (0, typescript_1.getKindName)(node) === config.node &&
                    (!config.fileTypes || config.fileTypes.includes((0, util_1.getFileType)(node.getSourceFile().getFilePath())))) {
                    const result = setCreator(this, await config.toShape.bind(this)(node, { ...context, self: this }));
                    if (result.success) {
                        return this.nodeToShapeCache.put(node.compilerNode, result);
                    }
                }
            }
            return this.nodeToShapeCache.put(node.compilerNode, { success: false });
        }
        catch (e) {
            throw this.nodeToShapeCache.error(node.compilerNode, e);
        }
    }
    async commit(shape, target, context) {
        for (const { shape: shapeClass, commit } of this.config.shapes ?? []) {
            if (shape.is(shapeClass) && commit) {
                const result = await commit.bind(this)(shape, target, { ...context, self: this });
                if (result.success) {
                    return result;
                }
            }
        }
        return { success: false };
    }
    shapeToSubclass(shape, context) {
        const entry = this.shapeToSubclassCache.get(shape);
        if (entry) {
            return entry.isError() ? { success: false } : entry.unwrap();
        }
        try {
            for (const config of this.config.shapes ?? []) {
                if (config.toSubclass &&
                    shape.constructor === config.shape &&
                    (!config.fileTypes || config.fileTypes.includes((0, util_1.getFileType)(shape.getOriginalFilePath())))) {
                    const result = setCreator(this, config.toSubclass.bind(this)(shape, {
                        ...context,
                        self: this,
                    }));
                    if (result.success) {
                        if (result.value.constructor === config.shape) {
                            throw new Error(`Result of subclassing "${config.shape.name}" is an instance of the same class. The result MUST be a subclass.`);
                        }
                        return this.shapeToSubclassCache.put(shape, result);
                    }
                }
            }
            return this.shapeToSubclassCache.put(shape, { success: false });
        }
        catch (e) {
            throw this.shapeToSubclassCache.error(shape, e);
        }
    }
    async shapeToRecord(shape, context) {
        const entry = this.shapeToRecordCache.get(shape);
        if (entry) {
            return entry.isError() ? { success: false } : entry.unwrap();
        }
        try {
            for (const config of this.config.shapes ?? []) {
                if (config.toRecord &&
                    shape.is(config.shape) &&
                    (!config.fileTypes || config.fileTypes.includes((0, util_1.getFileType)(shape.getOriginalFilePath())))) {
                    const result = setCreator(this, await config.toRecord.bind(this)(shape, { ...context, self: this }));
                    if (result.success) {
                        return this.shapeToRecordCache.put(shape, result);
                    }
                }
            }
            return this.shapeToRecordCache.put(shape, { success: false });
        }
        catch (e) {
            throw this.shapeToRecordCache.error(shape, e);
        }
    }
    async recordToShape0(record, context) {
        if (record.getAction() !== 'INSERT_OR_UPDATE') {
            return { success: true, value: new shape_1.DeletedShape({ source: record }) };
        }
        const table = record.getTable();
        for (const [configTable, { toShape }] of Object.entries(this.config.records ?? {})) {
            if ((configTable === '*' || configTable === table) && toShape) {
                const result = setCreator(this, await toShape.bind(this)(record, { ...context, self: this }));
                if (result.success) {
                    return result;
                }
            }
        }
        return { success: false };
    }
    async recordToShape({ record, database, context, }) {
        context.logger.debug(`Transforming record into shape: ${record.getTable()}.${record.getId().getValue()}`);
        const descendants = this.getDescendants(record, database);
        return this.recordToShape0(record, {
            ...context,
            database,
            descendants: new database_1.Database(descendants.filter((r) => r.getAction() === 'INSERT_OR_UPDATE')),
        });
    }
    async recordsToShapes({ database, creatorOnly, changedOnly = false, mode, handledRecords, context, }) {
        let success = false;
        const shapes = [];
        for (const [table, { toShape }] of Object.entries(this.config.records ?? {})) {
            if (!toShape) {
                continue;
            }
            else if (mode === 'explicit' && table === '*') {
                continue;
            }
            else if (mode === 'catch-all' && table !== '*') {
                continue;
            }
            for (const record of table === '*' ? database.query() : database.query(table)) {
                if (handledRecords.resolve(record.getId())) {
                    continue;
                }
                if (creatorOnly && record.getCreator() !== this) {
                    continue;
                }
                context.logger.debug(`Transforming record into shape: ${record.getTable()}.${record.getId().getValue()}`);
                const descendants = this.getDescendants(record, database);
                if (changedOnly) {
                    if (!(database instanceof database_1.DiffDatabase)) {
                        throw new Error(`Tried to check for changed records while creating shapes, but the provided database does not support diffing.`);
                    }
                    if (![record, ...descendants].some((r) => database.isChanged(r))) {
                        continue; // If neither the record nor its descendants are in the diff, skip it
                    }
                }
                const result = await this.recordToShape0(record, {
                    ...context,
                    database,
                    descendants: new database_1.Database(descendants.filter((r) => r.getAction() === 'INSERT_OR_UPDATE')),
                });
                if (result.success) {
                    success = true;
                    handledRecords.insert(record);
                    descendants.forEach((d) => handledRecords.insert(d));
                    shapes.push(...[result.value].flat());
                }
            }
        }
        return { success, value: shapes };
    }
    async recordToFile(record, context) {
        const table = record.getTable();
        for (const [configTable, { toFile }] of Object.entries(this.config.records ?? {})) {
            if ((configTable === '*' || configTable === table) && toFile) {
                const result = await toFile.bind(this)(record, { ...context, self: this });
                if (result.success) {
                    return result;
                }
            }
        }
        return { success: false };
    }
    async recordsToFiles({ database, mode, handledGuids, context, }) {
        let success = false;
        const files = [];
        for (const [table, { toFile }] of Object.entries(this.config.records ?? {})) {
            if (!toFile) {
                continue;
            }
            else if (mode === 'explicit' && table === '*') {
                continue;
            }
            else if (mode === 'catch-all' && table !== '*') {
                continue;
            }
            for (const record of table === '*' ? database.query() : database.query(table)) {
                if (handledGuids.has(record.getId().getValue())) {
                    continue;
                }
                const descendants = this.getDescendants(record, database);
                const result = await this.recordToFile(record, {
                    ...context,
                    database,
                    descendants: new database_1.Database(descendants.filter((r) => r.getAction() === 'INSERT_OR_UPDATE')),
                });
                if (result.success) {
                    success = true;
                    handledGuids.add(record.getId().getValue());
                    descendants.forEach((r) => handledGuids.add(r.getId().getValue()));
                    files.push(...[result.value].flat());
                }
            }
        }
        return { success, value: files };
    }
    async isEntryPoint(pathOrNode, context) {
        if (typescript_1.ts.Node.isNode(pathOrNode)) {
            for (const config of this.config.nodes ?? []) {
                if ((0, typescript_1.getKindName)(pathOrNode) !== config.node) {
                    continue;
                }
                const fileType = (0, util_1.getFileType)(pathOrNode.getSourceFile().getFilePath());
                if (config.fileTypes && !config.fileTypes.includes(fileType)) {
                    continue;
                }
                return !!config.entryPoint;
            }
        }
        else {
            for (const config of this.config.files ?? []) {
                if (config.matcher instanceof RegExp && !config.matcher.test(pathOrNode)) {
                    continue;
                }
                if (typeof config.matcher === 'function' &&
                    !(await config.matcher(pathOrNode, { ...context, self: this }))) {
                    continue;
                }
                return !!config.entryPoint;
            }
        }
        return false;
    }
    async fileToRecord(file, context) {
        for (const config of this.config.files ?? []) {
            if (!config.toRecord) {
                continue;
            }
            if (config.matcher instanceof RegExp && !config.matcher.test(file.path)) {
                continue;
            }
            if (typeof config.matcher === 'function' && !config.matcher(file.path, { ...context, self: this })) {
                continue;
            }
            const result = setCreator(this, await config.toRecord.bind(this)(file, { ...context, self: this }));
            if (result.success) {
                return result;
            }
        }
        return { success: false };
    }
    inspect(shape, context) {
        for (const config of this.config.shapes ?? []) {
            if (shape.is(config.shape) && config.inspect) {
                config.inspect.bind(this)(shape, context);
            }
        }
    }
}
exports.Plugin = Plugin;
class Plugins {
    plugins;
    constructor(plugins) {
        this.plugins = plugins;
    }
    toArray() {
        return this.plugins;
    }
    add(plugin) {
        this.plugins.push(plugin);
    }
    getCoalesceStrategy(table) {
        for (const plugin of this.plugins) {
            const coalesceStrategy = plugin.getCoalesceStrategy(table);
            if (coalesceStrategy) {
                return coalesceStrategy;
            }
        }
        return undefined;
    }
    getCoalesceTables() {
        const tables = new Set();
        for (const plugin of this.plugins) {
            plugin.getCoalesceTables().forEach((t) => {
                tables.add(t);
            });
        }
        return tables;
    }
    getReferenceColumns(table) {
        const refColumnEntries = [];
        for (const plugin of this.plugins) {
            refColumnEntries.push(...Object.entries(plugin.getReferenceColumns(table)));
        }
        return Object.fromEntries(refColumnEntries);
    }
    async isEntryPoint(pathOrNode, context) {
        for (const plugin of this.plugins) {
            if (await plugin.isEntryPoint(pathOrNode, context)) {
                return true;
            }
        }
        return false;
    }
}
exports.Plugins = Plugins;
//# sourceMappingURL=plugin.js.map