"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// virtual:virtual:templates
var require_virtual_templates = __commonJS({
  "virtual:virtual:templates"(exports, module2) {
    var data = {
      "templates": {
        "base": {
          "info": {
            "name": "now-sdk boilerplate",
            "description": "An empty NowSDK application with only the necessary boilerplate to get started",
            "category": "Basic"
          },
          "files": [
            {
              "path": ".eslintrc",
              "content": '{\n  "env": {\n    "node": true\n  },\n  "parserOptions": {\n    "ecmaVersion": "latest",\n    "sourceType": "module"\n  },\n  "plugins": ["n","@servicenow/sdk-app-plugin"],\n  "extends": ["plugin:@servicenow/sdk-app-plugin/recommended"]\n}'
            },
            {
              "path": ".gitignore",
              "content": ".DS_Store\n.now/\ndist/\nnode_modules/\ntarget/\n*.tsbuildinfo\n.jest_cache"
            },
            {
              "path": "now.config.json",
              "content": '{\n    "scope": "{{{scope}}}",\n    "scopeId": "{{scopeId}}",\n    "name": "{{{name}}}"\n}\n'
            },
            {
              "path": "package.json",
              "content": '{\n    "name": "{{{packageName}}}",\n    "version": "{{{projectVersion}}}",\n    "description": "{{{description}}}",\n    "license": "UNLICENSED",\n    "scripts": {\n        "build": "now-sdk build",\n        "deploy": "now-sdk install",\n        "transform": "now-sdk transform",\n        "types": "now-sdk dependencies"\n    },\n    "devDependencies": {\n        "@servicenow/sdk": "{{sdkVersion}}",\n        "@servicenow/glide": "26.0.1",\n        "eslint": "8.50.0",\n        "@servicenow/eslint-plugin-sdk-app-plugin": "{{sdkVersion}}"\n    }\n}\n'
            },
            {
              "path": ".vscode/extensions.json",
              "content": '{\n    "recommendations": [\n        "servicenow.fluent-language-extension"\n    ]\n}\n'
            },
            {
              "path": "src/fluent/index.now.ts",
              "content": "//Add your Fluent APIs here and in other now.ts files under src/fluent\n"
            }
          ]
        },
        "javascript.react": {
          "info": {
            "name": "now-sdk + fullstack React",
            "description": "A fullstack incident response application using NowSDK, React, and JavaScript",
            "category": "JavaScript"
          },
          "files": [
            {
              "path": "now.prebuild.mjs",
              "content": "import { servicenowFrontEndPlugins, rollup, glob } from '@servicenow/isomorphic-rollup'\n\n/**\n * Prebuild script for building the client assets of the application before running the rest of the build.\n * Export an async function that accepts useful modules for building the application as arguments.\n * This function returns a Promise that resolves when the build is complete.\n * You can also export an array of functions if you want to run multiple prebuild steps.\n */\nexport default async ({ rootDir, config, fs, path, logger, registerExplicitId }) => {\n    // This is where all the client source files are located\n    const clientDir = path.join(rootDir, config.clientDir)\n    const htmlFilePattern = path.join('**', '*.html')\n    const htmlFiles = await glob(htmlFilePattern, { cwd: clientDir, fs })\n    if (!htmlFiles.length) {\n        logger.warn(`No HTML files found in ${clientDir}, skipping UI build.`)\n        return\n    }\n\n    // This is the destination for the build output\n    const staticContentDir = path.join(rootDir, config.staticContentDir)\n    // Clean up any previous build output\n    fs.rmSync(staticContentDir, { recursive: true, force: true })\n\n    // Call the rollup build\n    const rollupBundle = await rollup({\n        // Use the file system module provided by the build environment\n        fs,\n        // Search all HTML files in the client directory to find entry points\n        input: path.join(clientDir, '**', '*.html'),\n        // Use the default set of ServiceNow plugins for Rollup\n        // configured for the scope name and root directory\n        plugins: servicenowFrontEndPlugins({\n            scope: config.scope,\n            rootDir: clientDir,\n            registerExplicitId,\n        }),\n    })\n    // Write the build output to the configured destination\n    // including source maps for JavaScript files\n    const rollupOutput = await rollupBundle.write({\n        dir: staticContentDir,\n        sourcemap: true,\n    })\n    // Print the build results\n    rollupOutput.output.forEach((file) => {\n        if (file.type === 'asset') {\n            logger.info(`Bundled asset: ${file.fileName} (${file.source.length} bytes)`)\n        } else if (file.type === 'chunk') {\n            logger.info(`Bundled chunk: ${file.fileName} (${file.code.length} bytes)`)\n        }\n    })\n}\n"
            },
            {
              "path": "package.json",
              "content": '{{#mergeJsonFiles "package.json"}}\n{\n    "devDependencies": {\n        "@servicenow/isomorphic-rollup": "^1.2.1",\n        "react": "19.x",\n        "react-dom": "19.x"\n    }\n}\n{{/mergeJsonFiles}}'
            },
            {
              "path": "src/client/app.css",
              "content": '.incident-app {\n    max-width: 1200px;\n    margin: 0 auto;\n    padding: 20px;\n    font-family: "Helvetica Neue", Arial, sans-serif;\n}\n\n.app-header {\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    margin-bottom: 20px;\n    padding-bottom: 10px;\n    border-bottom: 1px solid #ddd;\n}\n\n.app-header h1 {\n    margin: 0;\n    color: #2c3e50;\n}\n\n.create-button {\n    background-color: #4caf50;\n    color: white;\n    border: none;\n    padding: 10px 15px;\n    border-radius: 4px;\n    cursor: pointer;\n    font-weight: bold;\n}\n\n.create-button:hover {\n    background-color: #45a049;\n}\n\n.loading {\n    text-align: center;\n    padding: 40px;\n    font-size: 18px;\n    color: #666;\n}\n\n.error-message {\n    background-color: #ffebee;\n    color: #d32f2f;\n    padding: 15px;\n    margin-bottom: 20px;\n    border-radius: 4px;\n    border-left: 4px solid #d32f2f;\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n}\n\n.error-message button {\n    background: none;\n    border: none;\n    color: #d32f2f;\n    cursor: pointer;\n    font-weight: bold;\n    text-decoration: underline;\n}\n'
            },
            {
              "path": "src/client/app.jsx",
              "content": `import React, { useState, useEffect, useMemo } from 'react'
import { IncidentService } from './services/IncidentService'
import IncidentList from './components/IncidentList'
import IncidentForm from './components/IncidentForm'
import './app.css'

export default function App() {
    const [incidents, setIncidents] = useState([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [selectedIncident, setSelectedIncident] = useState(null)
    const [error, setError] = useState(null)

    const incidentService = useMemo(() => new IncidentService(), [])

    const refreshIncidents = async () => {
        try {
            setLoading(true)
            setError(null)
            const data = await incidentService.list()
            setIncidents(data)
        } catch (err) {
            setError('Failed to load incidents: ' + (err.message || 'Unknown error'))
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        void refreshIncidents()
    }, [])

    const handleCreateClick = () => {
        setSelectedIncident(null)
        setShowForm(true)
    }

    const handleEditClick = (incident) => {
        setSelectedIncident(incident)
        setShowForm(true)
    }

    const handleFormClose = () => {
        setShowForm(false)
        setSelectedIncident(null)
    }

    const handleFormSubmit = async (formData) => {
        setLoading(true)
        try {
            if (selectedIncident) {
                const sysId =
                    typeof selectedIncident.sys_id === 'object'
                        ? selectedIncident.sys_id.value
                        : selectedIncident.sys_id
                await incidentService.update(sysId, formData)
            } else {
                await incidentService.create(formData)
            }
            setShowForm(false)
            await refreshIncidents()
        } catch (err) {
            setError('Failed to save incident: ' + (err.message || 'Unknown error'))
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="incident-app">
            <header className="app-header">
                <h1>Incident Response Manager</h1>
                <button className="create-button" onClick={handleCreateClick}>
                    Create New Incident
                </button>
            </header>

            {error && (
                <div className="error-message">
                    {error}
                    <button onClick={() => setError(null)}>Dismiss</button>
                </div>
            )}

            {loading ? (
                <div className="loading">Loading...</div>
            ) : (
                <IncidentList
                    incidents={incidents}
                    onEdit={handleEditClick}
                    onRefresh={refreshIncidents}
                    service={incidentService}
                />
            )}

            {showForm && (
                <IncidentForm incident={selectedIncident} onSubmit={handleFormSubmit} onCancel={handleFormClose} />
            )}
        </div>
    )
}
`
            },
            {
              "path": "src/client/index.html",
              "content": `<html>
<head>
  <title>Incident Response Manager</title>

  <!-- Initialize globals and Include ServiceNow's required scripts -->
  <sdk:now-ux-globals></sdk:now-ux-globals>

  <!-- Include your React entry point -->
  <script src="./main.jsx" type="module"><\/script>
</head>
<body>
  <div id="root"></div>
</body>
</html>`
            },
            {
              "path": "src/client/main.jsx",
              "content": "import React from 'react'\nimport ReactDOM from 'react-dom/client'\nimport App from './app'\n\nconst rootElement = document.getElementById('root')\nif (rootElement) {\n    ReactDOM.createRoot(rootElement).render(\n        <React.StrictMode>\n            <App />\n        </React.StrictMode>\n    )\n}\n"
            },
            {
              "path": "src/client/components/IncidentForm.css",
              "content": ".form-overlay {\n    position: fixed;\n    top: 0;\n    left: 0;\n    right: 0;\n    bottom: 0;\n    background-color: rgba(0, 0, 0, 0.5);\n    display: flex;\n    justify-content: center;\n    align-items: center;\n    z-index: 1000;\n}\n\n.form-container {\n    background-color: white;\n    width: 100%;\n    max-width: 600px;\n    border-radius: 8px;\n    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);\n    overflow: hidden;\n}\n\n.form-header {\n    padding: 15px 20px;\n    background-color: #f5f5f5;\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    border-bottom: 1px solid #ddd;\n}\n\n.form-header h2 {\n    margin: 0;\n    font-size: 18px;\n    color: #333;\n}\n\n.close-button {\n    background: none;\n    border: none;\n    font-size: 24px;\n    cursor: pointer;\n    color: #666;\n}\n\n.close-button:hover {\n    color: #000;\n}\n\nform {\n    padding: 20px;\n}\n\n.form-group {\n    margin-bottom: 20px;\n}\n\n.form-row {\n    display: flex;\n    gap: 15px;\n}\n\n.form-row .form-group {\n    flex: 1;\n}\n\nlabel {\n    display: block;\n    margin-bottom: 8px;\n    font-weight: 500;\n    color: #333;\n}\n\ninput,\nselect,\ntextarea {\n    width: 100%;\n    padding: 10px;\n    border: 1px solid #ddd;\n    border-radius: 4px;\n    font-size: 14px;\n}\n\ninput:focus,\nselect:focus,\ntextarea:focus {\n    outline: none;\n    border-color: #2196f3;\n    box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.2);\n}\n\n.form-actions {\n    display: flex;\n    justify-content: flex-end;\n    margin-top: 30px;\n    gap: 10px;\n}\n\n.cancel-button,\n.submit-button {\n    padding: 10px 20px;\n    border: none;\n    border-radius: 4px;\n    cursor: pointer;\n    font-weight: 500;\n}\n\n.cancel-button {\n    background-color: #e0e0e0;\n    color: #333;\n}\n\n.cancel-button:hover {\n    background-color: #d5d5d5;\n}\n\n.submit-button {\n    background-color: #4caf50;\n    color: white;\n}\n\n.submit-button:hover {\n    background-color: #45a049;\n}\n"
            },
            {
              "path": "src/client/components/IncidentForm.jsx",
              "content": `import React, { useState, useEffect } from 'react'
import './IncidentForm.css'

export default function IncidentForm({ incident, onSubmit, onCancel }) {
    const isEditing = !!incident

    // Initialize form state
    const [formData, setFormData] = useState({
        short_description: '',
        description: '',
        status: 'new',
        priority: '3',
    })

    // Load incident data if editing
    useEffect(() => {
        if (incident) {
            // Extract primitive values from potential objects
            const shortDesc =
                typeof incident.short_description === 'object'
                    ? incident.short_description.value
                    : incident.short_description
            const description =
                typeof incident.description === 'object' ? incident.description.value : incident.description
            const status = typeof incident.status === 'object' ? incident.status.value : incident.status
            const priority = typeof incident.priority === 'object' ? incident.priority.value : incident.priority

            setFormData({
                short_description: shortDesc || '',
                description: description || '',
                status: status || 'new',
                priority: priority || '3',
            })
        }
    }, [incident])

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        onSubmit(formData)
    }

    return (
        <div className="form-overlay">
            <div className="form-container">
                <div className="form-header">
                    <h2>{isEditing ? 'Edit Incident' : 'Create New Incident'}</h2>
                    <button type="button" className="close-button" onClick={onCancel}>
                        \xD7
                    </button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="short_description">Short Description *</label>
                        <input
                            type="text"
                            id="short_description"
                            name="short_description"
                            value={formData.short_description}
                            onChange={handleChange}
                            required
                            maxLength={160}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={5}
                            maxLength={4000}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="status">Status</label>
                            <select id="status" name="status" value={formData.status} onChange={handleChange}>
                                <option value="new">New</option>
                                <option value="in_progress">In Progress</option>
                                <option value="on_hold">On Hold</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="priority">Priority</label>
                            <select id="priority" name="priority" value={formData.priority} onChange={handleChange}>
                                <option value="1">1 - Critical</option>
                                <option value="2">2 - High</option>
                                <option value="3">3 - Moderate</option>
                                <option value="4">4 - Low</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="cancel-button" onClick={onCancel}>
                            Cancel
                        </button>
                        <button type="submit" className="submit-button">
                            {isEditing ? 'Update' : 'Create'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
`
            },
            {
              "path": "src/client/components/IncidentList.css",
              "content": ".incident-list {\n    margin-top: 20px;\n    overflow-x: auto;\n}\n\n.incident-list table {\n    width: 100%;\n    border-collapse: collapse;\n    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);\n    border-radius: 4px;\n    overflow: hidden;\n}\n\n.incident-list th {\n    background-color: #f5f5f5;\n    text-align: left;\n    padding: 12px 15px;\n    font-weight: 600;\n}\n\n.incident-list td {\n    padding: 12px 15px;\n    border-top: 1px solid #eee;\n}\n\n.incident-list tr:nth-child(even) {\n    background-color: #f9f9f9;\n}\n\n.incident-list tr:hover {\n    background-color: #f2f2f2;\n}\n\n.action-buttons {\n    display: flex;\n    gap: 8px;\n}\n\n.edit-button,\n.delete-button {\n    padding: 5px 10px;\n    border: none;\n    border-radius: 3px;\n    cursor: pointer;\n}\n\n.edit-button {\n    background-color: #2196f3;\n    color: white;\n}\n\n.edit-button:hover {\n    background-color: #0b7dda;\n}\n\n.delete-button {\n    background-color: #f44336;\n    color: white;\n}\n\n.delete-button:hover {\n    background-color: #d32f2f;\n}\n\n.no-incidents {\n    padding: 30px;\n    text-align: center;\n    background-color: #f9f9f9;\n    border-radius: 4px;\n    color: #666;\n}\n\n.status-badge,\n.priority-badge {\n    display: inline-block;\n    padding: 3px 8px;\n    border-radius: 12px;\n    font-size: 12px;\n    font-weight: 600;\n}\n\n/* Status colors */\n.status-new {\n    background-color: #e3f2fd;\n    color: #1976d2;\n}\n\n.status-in-progress {\n    background-color: #e8f5e9;\n    color: #388e3c;\n}\n\n.status-on-hold {\n    background-color: #fff8e1;\n    color: #ffa000;\n}\n\n.status-resolved {\n    background-color: #e0f7fa;\n    color: #0097a7;\n}\n\n.status-closed {\n    background-color: #eceff1;\n    color: #546e7a;\n}\n\n/* Priority colors */\n.priority-critical {\n    background-color: #ffebee;\n    color: #c62828;\n}\n\n.priority-high {\n    background-color: #fff3e0;\n    color: #ef6c00;\n}\n\n.priority-moderate {\n    background-color: #fffde7;\n    color: #f9a825;\n}\n\n.priority-low {\n    background-color: #f1f8e9;\n    color: #558b2f;\n}\n"
            },
            {
              "path": "src/client/components/IncidentList.jsx",
              "content": "import React from 'react'\nimport './IncidentList.css'\n\nexport default function IncidentList({ incidents, onEdit, onRefresh, service }) {\n    const handleDelete = async (incident) => {\n        if (!confirm('Are you sure you want to delete this incident?')) {\n            return\n        }\n\n        try {\n            const sysId = typeof incident.sys_id === 'object' ? incident.sys_id.value : incident.sys_id\n            await service.delete(sysId)\n            onRefresh()\n        } catch (error) {\n            console.error('Failed to delete incident:', error)\n            alert('Failed to delete incident: ' + (error.message || 'Unknown error'))\n        }\n    }\n\n    const getStatusClass = (status) => {\n        const statusValue = typeof status === 'object' ? status.value : status\n\n        switch (statusValue) {\n            case 'new':\n                return 'status-new'\n            case 'in_progress':\n                return 'status-in-progress'\n            case 'on_hold':\n                return 'status-on-hold'\n            case 'resolved':\n                return 'status-resolved'\n            case 'closed':\n                return 'status-closed'\n            default:\n                return ''\n        }\n    }\n\n    const getPriorityClass = (priority) => {\n        const priorityValue = typeof priority === 'object' ? priority.value : priority\n\n        switch (priorityValue) {\n            case '1':\n                return 'priority-critical'\n            case '2':\n                return 'priority-high'\n            case '3':\n                return 'priority-moderate'\n            case '4':\n                return 'priority-low'\n            default:\n                return ''\n        }\n    }\n\n    return (\n        <div className=\"incident-list\">\n            {incidents.length === 0 ? (\n                <div className=\"no-incidents\">No incidents found</div>\n            ) : (\n                <table>\n                    <thead>\n                        <tr>\n                            <th>Number</th>\n                            <th>Description</th>\n                            <th>Status</th>\n                            <th>Priority</th>\n                            <th>Opened</th>\n                            <th>Actions</th>\n                        </tr>\n                    </thead>\n                    <tbody>\n                        {incidents.map((incident) => {\n                            // Extract primitive values from potential objects\n                            const number =\n                                typeof incident.number === 'object' ? incident.number.display_value : incident.number\n                            const shortDesc =\n                                typeof incident.short_description === 'object'\n                                    ? incident.short_description.display_value\n                                    : incident.short_description\n                            const status =\n                                typeof incident.status === 'object' ? incident.status.display_value : incident.status\n                            const priority =\n                                typeof incident.priority === 'object'\n                                    ? incident.priority.display_value\n                                    : incident.priority\n                            const openedAt =\n                                typeof incident.opened_at === 'object'\n                                    ? incident.opened_at.display_value\n                                    : incident.opened_at\n\n                            return (\n                                <tr key={typeof incident.sys_id === 'object' ? incident.sys_id.value : incident.sys_id}>\n                                    <td>{number}</td>\n                                    <td>{shortDesc}</td>\n                                    <td>\n                                        <span className={`status-badge ${getStatusClass(incident.status)}`}>\n                                            {status}\n                                        </span>\n                                    </td>\n                                    <td>\n                                        <span className={`priority-badge ${getPriorityClass(incident.priority)}`}>\n                                            {priority}\n                                        </span>\n                                    </td>\n                                    <td>{openedAt}</td>\n                                    <td>\n                                        <div className=\"action-buttons\">\n                                            <button\n                                                className=\"edit-button\"\n                                                onClick={() => onEdit(incident)}\n                                                aria-label={`Edit incident ${number}`}\n                                            >\n                                                Edit\n                                            </button>\n                                            <button\n                                                className=\"delete-button\"\n                                                onClick={() => handleDelete(incident)}\n                                                aria-label={`Delete incident ${number}`}\n                                            >\n                                                Delete\n                                            </button>\n                                        </div>\n                                    </td>\n                                </tr>\n                            )\n                        })}\n                    </tbody>\n                </table>\n            )}\n        </div>\n    )\n}\n"
            },
            {
              "path": "src/client/services/IncidentService.js",
              "content": "export class IncidentService {\n    constructor() {\n        this.tableName = '{{{scope}}}_incident'\n    }\n\n    // Return all incidents\n    async list() {\n        try {\n            const searchParams = new URLSearchParams()\n            searchParams.set('sysparm_display_value', 'all')\n            searchParams.set('sysparm_fields', 'sys_id,number,short_description,description,status,priority,opened_at')\n            searchParams.set('sysparm_query', 'ORDERBYDESCopened_at')\n\n            const response = await fetch(`/api/now/table/${this.tableName}?${searchParams.toString()}`, {\n                method: 'GET',\n                headers: {\n                    Accept: 'application/json',\n                    'X-UserToken': window.g_ck,\n                },\n            })\n\n            if (!response.ok) {\n                const errorData = await response.json()\n                throw new Error(errorData.error?.message || `HTTP error ${response.status}`)\n            }\n\n            const { result } = await response.json()\n            return result || []\n        } catch (error) {\n            console.error('Error fetching incidents:', error)\n            throw error\n        }\n    }\n\n    // Get a single incident by sys_id\n    async get(sysId) {\n        try {\n            const searchParams = new URLSearchParams()\n            searchParams.set('sysparm_display_value', 'all')\n\n            const response = await fetch(`/api/now/table/${this.tableName}/${sysId}?${searchParams.toString()}`, {\n                method: 'GET',\n                headers: {\n                    Accept: 'application/json',\n                    'X-UserToken': window.g_ck,\n                },\n            })\n\n            if (!response.ok) {\n                const errorData = await response.json()\n                throw new Error(errorData.error?.message || `HTTP error ${response.status}`)\n            }\n\n            const { result } = await response.json()\n            return result\n        } catch (error) {\n            console.error(`Error fetching incident ${sysId}:`, error)\n            throw error\n        }\n    }\n\n    // Create a new incident\n    async create(data) {\n        try {\n            const response = await fetch(`/api/now/table/${this.tableName}`, {\n                method: 'POST',\n                headers: {\n                    'Content-Type': 'application/json',\n                    Accept: 'application/json',\n                    'X-UserToken': window.g_ck,\n                },\n                body: JSON.stringify(data),\n            })\n\n            if (!response.ok) {\n                const errorData = await response.json()\n                throw new Error(errorData.error?.message || `HTTP error ${response.status}`)\n            }\n\n            return response.json()\n        } catch (error) {\n            console.error('Error creating incident:', error)\n            throw error\n        }\n    }\n\n    // Update an incident\n    async update(sysId, data) {\n        try {\n            const response = await fetch(`/api/now/table/${this.tableName}/${sysId}`, {\n                method: 'PATCH',\n                headers: {\n                    'Content-Type': 'application/json',\n                    Accept: 'application/json',\n                    'X-UserToken': window.g_ck,\n                },\n                body: JSON.stringify(data),\n            })\n\n            if (!response.ok) {\n                const errorData = await response.json()\n                throw new Error(errorData.error?.message || `HTTP error ${response.status}`)\n            }\n\n            return response.json()\n        } catch (error) {\n            console.error(`Error updating incident ${sysId}:`, error)\n            throw error\n        }\n    }\n\n    // Delete an incident\n    async delete(sysId) {\n        try {\n            const response = await fetch(`/api/now/table/${this.tableName}/${sysId}`, {\n                method: 'DELETE',\n                headers: {\n                    Accept: 'application/json',\n                    'X-UserToken': window.g_ck,\n                },\n            })\n\n            if (!response.ok) {\n                const errorData = await response.json()\n                throw new Error(errorData.error?.message || `HTTP error ${response.status}`)\n            }\n\n            return response.ok\n        } catch (error) {\n            console.error(`Error deleting incident ${sysId}:`, error)\n            throw error\n        }\n    }\n}\n"
            },
            {
              "path": "src/fluent/tables/incident.now.ts",
              "content": "import '@servicenow/sdk/global'\nimport { Table, StringColumn, DateTimeColumn, IntegerColumn } from '@servicenow/sdk/core'\n\n// Create the incident table for our application\nexport const {{{scope}}}_incident = Table({\n    name: '{{{scope}}}_incident',\n    label: 'Incident',\n    schema: {\n        number: StringColumn({ \n            label: 'Number',\n            maxLength: 40,\n            read_only: true,\n            default: 'javascript:global.getNextObjNumberPadded();'\n        }),\n        short_description: StringColumn({\n            label: 'Short Description',\n            maxLength: 160,\n            mandatory: true,\n        }),\n        description: StringColumn({\n            label: 'Description',\n            maxLength: 4000,\n        }),\n        status: StringColumn({\n            label: 'Status',\n            maxLength: 40,\n            choices: {\n                new: { label: 'New', sequence: 0 },\n                in_progress: { label: 'In Progress', sequence: 1 },\n                on_hold: { label: 'On Hold', sequence: 2 },\n                resolved: { label: 'Resolved', sequence: 3 },\n                closed: { label: 'Closed', sequence: 4 },\n            },\n            default: 'new',\n        }),\n        priority: IntegerColumn({\n            label: 'Priority',\n            choices: {\n                '1': { label: 'Critical', sequence: 0 },\n                '2': { label: 'High', sequence: 1 },\n                '3': { label: 'Moderate', sequence: 2 },\n                '4': { label: 'Low', sequence: 3 },\n            },\n            default: '3',\n        }),\n        opened_at: DateTimeColumn({\n            label: 'Opened At',\n            default: 'javascript:new GlideDateTime().getDisplayValue();',\n        }),\n        resolved_at: DateTimeColumn({\n            label: 'Resolved At',\n        }),\n    },\n    accessible_from: 'public',\n    caller_access: 'tracking',\n    actions: ['create', 'read', 'update', 'delete'],\n    allow_web_service_access: true,\n    auto_number: {\n        prefix: 'INC',\n        number: 1000,\n        number_of_digits: 7\n    }\n})\n"
            },
            {
              "path": "src/fluent/ui-pages/incident-manager.now.ts",
              "content": "import '@servicenow/sdk/global'\nimport { UiPage } from '@servicenow/sdk/core'\nimport incidentPage from '../../client/index.html'\n\nUiPage({\n    $id: Now.ID['incident-manager-page'],\n    endpoint: '{{{scope}}}_incident_manager.do',\n    description: 'Incident Response Manager UI Page',\n    category: 'general',\n    html: incidentPage,\n    direct: true,\n})\n"
            }
          ]
        },
        "typescript.basic": {
          "info": {
            "name": "now-sdk + basic",
            "description": "A basic application using NowSDK and TypeScript",
            "category": "TypeScript"
          },
          "files": [
            {
              "path": "now.config.json",
              "content": '{{#mergeJsonFiles "now.config.json"}}\n{\n  "tsconfigPath": "./src/server/tsconfig.json"\n}\n{{/mergeJsonFiles}}'
            },
            {
              "path": "package.json",
              "content": '{{#mergeJsonFiles "package.json"}}\n{\n    "devDependencies": {\n        "typescript": "5.5.4"\n    }\n}\n{{/mergeJsonFiles}}'
            },
            {
              "path": "src/fluent/example.now.ts",
              "content": "import { BusinessRule, ClientScript } from '@servicenow/sdk/core'\nimport { showStateUpdate } from '../server/script'\n\n// creates a client script that pops up 'Table loaded successfully!!' message every time todo record is loaded\nClientScript({\n    $id: Now.ID['cs0'],\n    name: 'my_client_script',\n    table: 'incident',\n    active: true,\n    applies_extended: false,\n    global: true,\n    ui_type: 'all',\n    description: 'Custom client script generated by Now SDK',\n    messages: '',\n    isolate_script: false,\n    type: 'onLoad',\n    script: script`function onLoad() {\n        g_form.addInfoMessage(\"Table loaded successfully!!\")\n    }`,\n})\n\n// creates a business rule that pops up state change message whenever a todo record is updated\nBusinessRule({\n    $id: Now.ID['br0'],\n    action: ['update'],\n    table: 'incident',\n    script: showStateUpdate,\n    name: 'LogStateChange',\n    order: 100,\n    when: 'after',\n    active: true,\n})\n"
            },
            {
              "path": "src/server/script.ts",
              "content": "import { gs, type GlideRecord } from '@servicenow/glide'\n\nexport function showStateUpdate(current: GlideRecord, previous: GlideRecord) {\n    const currentState = current.getValue('state')\n    const previousState = previous.getValue('state')\n\n    gs.addInfoMessage(`state updated from \"${previousState}\" to \"${currentState}\"`)\n}\n"
            },
            {
              "path": "src/server/tsconfig.json",
              "content": '{\n    "compilerOptions": {\n        "rootDir": "./",\n        "outDir": "../../dist/server",\n        "module": "es2022",\n        "target": "es2022",\n        "moduleResolution": "bundler",\n        "allowJs": true,\n        "declaration": false,\n        "sourceMap": false,\n        "skipLibCheck": true,\n        "allowImportingTsExtensions": true,\n        "noEmit": true\n    },\n    "include": [\n        "./**/*.ts"\n    ],\n    "exclude": [\n        "**/*.now.ts"\n    ]\n}\n'
            }
          ]
        },
        "typescript.react": {
          "info": {
            "name": "now-sdk + fullstack React",
            "description": "A fullstack incident response application using NowSDK, React, and TypeScript",
            "category": "TypeScript"
          },
          "files": [
            {
              "path": "now.config.json",
              "content": '{{#mergeJsonFiles "now.config.json"}}\n{\n  "tsconfigPath": "./src/server/tsconfig.json"\n}\n{{/mergeJsonFiles}}'
            },
            {
              "path": "now.prebuild.mjs",
              "content": "import { servicenowFrontEndPlugins, rollup, glob } from '@servicenow/isomorphic-rollup'\n\n/**\n * Prebuild script for building the client assets of the application before running the rest of the build.\n * Export an async function that accepts useful modules for building the application as arguments.\n * This function returns a Promise that resolves when the build is complete.\n * You can also export an array of functions if you want to run multiple prebuild steps.\n */\nexport default async ({ rootDir, config, fs, path, logger, registerExplicitId }) => {\n    // This is where all the client source files are located\n    const clientDir = path.join(rootDir, config.clientDir)\n    const htmlFilePattern = path.join('**', '*.html')\n    const htmlFiles = await glob(htmlFilePattern, { cwd: clientDir, fs })\n    if (!htmlFiles.length) {\n        logger.warn(`No HTML files found in ${clientDir}, skipping UI build.`)\n        return\n    }\n\n    // This is the destination for the build output\n    const staticContentDir = path.join(rootDir, config.staticContentDir)\n    // Clean up any previous build output\n    fs.rmSync(staticContentDir, { recursive: true, force: true })\n\n    // Call the rollup build\n    const rollupBundle = await rollup({\n        // Use the file system module provided by the build environment\n        fs,\n        // Search all HTML files in the client directory to find entry points\n        input: path.join(clientDir, '**', '*.html'),\n        // Use the default set of ServiceNow plugins for Rollup\n        // configured for the scope name and root directory\n        plugins: servicenowFrontEndPlugins({\n            scope: config.scope,\n            rootDir: clientDir,\n            registerExplicitId,\n        }),\n    })\n    // Write the build output to the configured destination\n    // including source maps for JavaScript files\n    const rollupOutput = await rollupBundle.write({\n        dir: staticContentDir,\n        sourcemap: true,\n    })\n    // Print the build results\n    rollupOutput.output.forEach((file) => {\n        if (file.type === 'asset') {\n            logger.info(`Bundled asset: ${file.fileName} (${file.source.length} bytes)`)\n        } else if (file.type === 'chunk') {\n            logger.info(`Bundled chunk: ${file.fileName} (${file.code.length} bytes)`)\n        }\n    })\n}\n"
            },
            {
              "path": "package.json",
              "content": '{{#mergeJsonFiles "package.json"}}\n{\n    "devDependencies": {\n        "@servicenow/isomorphic-rollup": "^1.2.1",\n        "@types/react": "19.x",\n        "@types/react-dom": "19.x",\n        "react": "19.x",\n        "react-dom": "19.x",\n        "typescript": "5.5.4"\n    }\n}\n{{/mergeJsonFiles}}'
            },
            {
              "path": "src/client/app.css",
              "content": '.incident-app {\n    max-width: 1200px;\n    margin: 0 auto;\n    padding: 20px;\n    font-family: "Helvetica Neue", Arial, sans-serif;\n}\n\n.app-header {\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    margin-bottom: 20px;\n    padding-bottom: 10px;\n    border-bottom: 1px solid #ddd;\n}\n\n.app-header h1 {\n    margin: 0;\n    color: #2c3e50;\n}\n\n.create-button {\n    background-color: #4caf50;\n    color: white;\n    border: none;\n    padding: 10px 15px;\n    border-radius: 4px;\n    cursor: pointer;\n    font-weight: bold;\n}\n\n.create-button:hover {\n    background-color: #45a049;\n}\n\n.loading {\n    text-align: center;\n    padding: 40px;\n    font-size: 18px;\n    color: #666;\n}\n\n.error-message {\n    background-color: #ffebee;\n    color: #d32f2f;\n    padding: 15px;\n    margin-bottom: 20px;\n    border-radius: 4px;\n    border-left: 4px solid #d32f2f;\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n}\n\n.error-message button {\n    background: none;\n    border: none;\n    color: #d32f2f;\n    cursor: pointer;\n    font-weight: bold;\n    text-decoration: underline;\n}\n'
            },
            {
              "path": "src/client/app.tsx",
              "content": `import React, { useState, useEffect, useMemo } from 'react'
import { IncidentService } from './services/IncidentService'
import IncidentList from './components/IncidentList'
import IncidentForm from './components/IncidentForm'
import './app.css'

export default function App() {
    const [incidents, setIncidents] = useState([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [selectedIncident, setSelectedIncident] = useState(null)
    const [error, setError] = useState(null)

    const incidentService = useMemo(() => new IncidentService(), [])

    const refreshIncidents = async () => {
        try {
            setLoading(true)
            setError(null)
            const data = await incidentService.list()
            setIncidents(data)
        } catch (err) {
            setError('Failed to load incidents: ' + (err.message || 'Unknown error'))
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        void refreshIncidents()
    }, [])

    const handleCreateClick = () => {
        setSelectedIncident(null)
        setShowForm(true)
    }

    const handleEditClick = (incident) => {
        setSelectedIncident(incident)
        setShowForm(true)
    }

    const handleFormClose = () => {
        setShowForm(false)
        setSelectedIncident(null)
    }

    const handleFormSubmit = async (formData) => {
        setLoading(true)
        try {
            if (selectedIncident) {
                const sysId =
                    typeof selectedIncident.sys_id === 'object'
                        ? selectedIncident.sys_id.value
                        : selectedIncident.sys_id
                await incidentService.update(sysId, formData)
            } else {
                await incidentService.create(formData)
            }
            setShowForm(false)
            await refreshIncidents()
        } catch (err) {
            setError('Failed to save incident: ' + (err.message || 'Unknown error'))
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="incident-app">
            <header className="app-header">
                <h1>Incident Response Manager</h1>
                <button className="create-button" onClick={handleCreateClick}>
                    Create New Incident
                </button>
            </header>

            {error && (
                <div className="error-message">
                    {error}
                    <button onClick={() => setError(null)}>Dismiss</button>
                </div>
            )}

            {loading ? (
                <div className="loading">Loading...</div>
            ) : (
                <IncidentList
                    incidents={incidents}
                    onEdit={handleEditClick}
                    onRefresh={refreshIncidents}
                    service={incidentService}
                />
            )}

            {showForm && (
                <IncidentForm incident={selectedIncident} onSubmit={handleFormSubmit} onCancel={handleFormClose} />
            )}
        </div>
    )
}
`
            },
            {
              "path": "src/client/global.d.ts",
              "content": "// handles importing scss as modules\ndeclare module '*.scss' {\n    const content: string\n    export default content\n}\n"
            },
            {
              "path": "src/client/index.html",
              "content": `<html>
<head>
  <title>Incident Response Manager</title>

  <!-- Initialize globals and Include ServiceNow's required scripts -->
  <sdk:now-ux-globals></sdk:now-ux-globals>

  <!-- Include your React entry point -->
  <script src="./main.tsx" type="module"><\/script>
</head>
<body>
  <div id="root"></div>
</body>
</html>`
            },
            {
              "path": "src/client/main.tsx",
              "content": "import React from 'react'\nimport ReactDOM from 'react-dom/client'\nimport App from './app'\n\nconst rootElement = document.getElementById('root')\nif (rootElement) {\n    ReactDOM.createRoot(rootElement).render(\n        <React.StrictMode>\n            <App />\n        </React.StrictMode>\n    )\n}\n"
            },
            {
              "path": "src/server/tsconfig.json",
              "content": '{\n    "compilerOptions": {\n        "rootDir": "./",\n        "outDir": "../../dist/server",\n        "module": "es2022",\n        "target": "es2022",\n        "moduleResolution": "bundler",\n        "allowJs": true,\n        "declaration": false,\n        "sourceMap": false,\n        "skipLibCheck": true,\n        "allowImportingTsExtensions": true,\n        "noEmit": true\n    },\n    "include": [\n        "./**/*.ts"\n    ],\n    "exclude": [\n        "**/*.now.ts"\n    ]\n}\n'
            },
            {
              "path": "src/client/components/IncidentForm.css",
              "content": ".form-overlay {\n    position: fixed;\n    top: 0;\n    left: 0;\n    right: 0;\n    bottom: 0;\n    background-color: rgba(0, 0, 0, 0.5);\n    display: flex;\n    justify-content: center;\n    align-items: center;\n    z-index: 1000;\n}\n\n.form-container {\n    background-color: white;\n    width: 100%;\n    max-width: 600px;\n    border-radius: 8px;\n    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);\n    overflow: hidden;\n}\n\n.form-header {\n    padding: 15px 20px;\n    background-color: #f5f5f5;\n    display: flex;\n    justify-content: space-between;\n    align-items: center;\n    border-bottom: 1px solid #ddd;\n}\n\n.form-header h2 {\n    margin: 0;\n    font-size: 18px;\n    color: #333;\n}\n\n.close-button {\n    background: none;\n    border: none;\n    font-size: 24px;\n    cursor: pointer;\n    color: #666;\n}\n\n.close-button:hover {\n    color: #000;\n}\n\nform {\n    padding: 20px;\n}\n\n.form-group {\n    margin-bottom: 20px;\n}\n\n.form-row {\n    display: flex;\n    gap: 15px;\n}\n\n.form-row .form-group {\n    flex: 1;\n}\n\nlabel {\n    display: block;\n    margin-bottom: 8px;\n    font-weight: 500;\n    color: #333;\n}\n\ninput,\nselect,\ntextarea {\n    width: 100%;\n    padding: 10px;\n    border: 1px solid #ddd;\n    border-radius: 4px;\n    font-size: 14px;\n}\n\ninput:focus,\nselect:focus,\ntextarea:focus {\n    outline: none;\n    border-color: #2196f3;\n    box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.2);\n}\n\n.form-actions {\n    display: flex;\n    justify-content: flex-end;\n    margin-top: 30px;\n    gap: 10px;\n}\n\n.cancel-button,\n.submit-button {\n    padding: 10px 20px;\n    border: none;\n    border-radius: 4px;\n    cursor: pointer;\n    font-weight: 500;\n}\n\n.cancel-button {\n    background-color: #e0e0e0;\n    color: #333;\n}\n\n.cancel-button:hover {\n    background-color: #d5d5d5;\n}\n\n.submit-button {\n    background-color: #4caf50;\n    color: white;\n}\n\n.submit-button:hover {\n    background-color: #45a049;\n}\n"
            },
            {
              "path": "src/client/components/IncidentForm.tsx",
              "content": `import React, { useState, useEffect } from 'react'
import './IncidentForm.css'

export default function IncidentForm({ incident, onSubmit, onCancel }) {
    const isEditing = !!incident

    // Initialize form state
    const [formData, setFormData] = useState({
        short_description: '',
        description: '',
        status: 'new',
        priority: '3',
    })

    // Load incident data if editing
    useEffect(() => {
        if (incident) {
            // Extract primitive values from potential objects
            const shortDesc =
                typeof incident.short_description === 'object'
                    ? incident.short_description.value
                    : incident.short_description
            const description =
                typeof incident.description === 'object' ? incident.description.value : incident.description
            const status = typeof incident.status === 'object' ? incident.status.value : incident.status
            const priority = typeof incident.priority === 'object' ? incident.priority.value : incident.priority

            setFormData({
                short_description: shortDesc || '',
                description: description || '',
                status: status || 'new',
                priority: priority || '3',
            })
        }
    }, [incident])

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        onSubmit(formData)
    }

    return (
        <div className="form-overlay">
            <div className="form-container">
                <div className="form-header">
                    <h2>{isEditing ? 'Edit Incident' : 'Create New Incident'}</h2>
                    <button type="button" className="close-button" onClick={onCancel}>
                        \xD7
                    </button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="short_description">Short Description *</label>
                        <input
                            type="text"
                            id="short_description"
                            name="short_description"
                            value={formData.short_description}
                            onChange={handleChange}
                            required
                            maxLength={160}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={5}
                            maxLength={4000}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="status">Status</label>
                            <select id="status" name="status" value={formData.status} onChange={handleChange}>
                                <option value="new">New</option>
                                <option value="in_progress">In Progress</option>
                                <option value="on_hold">On Hold</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="priority">Priority</label>
                            <select id="priority" name="priority" value={formData.priority} onChange={handleChange}>
                                <option value="1">1 - Critical</option>
                                <option value="2">2 - High</option>
                                <option value="3">3 - Moderate</option>
                                <option value="4">4 - Low</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="cancel-button" onClick={onCancel}>
                            Cancel
                        </button>
                        <button type="submit" className="submit-button">
                            {isEditing ? 'Update' : 'Create'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
`
            },
            {
              "path": "src/client/components/IncidentList.css",
              "content": ".incident-list {\n    margin-top: 20px;\n    overflow-x: auto;\n}\n\n.incident-list table {\n    width: 100%;\n    border-collapse: collapse;\n    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);\n    border-radius: 4px;\n    overflow: hidden;\n}\n\n.incident-list th {\n    background-color: #f5f5f5;\n    text-align: left;\n    padding: 12px 15px;\n    font-weight: 600;\n}\n\n.incident-list td {\n    padding: 12px 15px;\n    border-top: 1px solid #eee;\n}\n\n.incident-list tr:nth-child(even) {\n    background-color: #f9f9f9;\n}\n\n.incident-list tr:hover {\n    background-color: #f2f2f2;\n}\n\n.action-buttons {\n    display: flex;\n    gap: 8px;\n}\n\n.edit-button,\n.delete-button {\n    padding: 5px 10px;\n    border: none;\n    border-radius: 3px;\n    cursor: pointer;\n}\n\n.edit-button {\n    background-color: #2196f3;\n    color: white;\n}\n\n.edit-button:hover {\n    background-color: #0b7dda;\n}\n\n.delete-button {\n    background-color: #f44336;\n    color: white;\n}\n\n.delete-button:hover {\n    background-color: #d32f2f;\n}\n\n.no-incidents {\n    padding: 30px;\n    text-align: center;\n    background-color: #f9f9f9;\n    border-radius: 4px;\n    color: #666;\n}\n\n.status-badge,\n.priority-badge {\n    display: inline-block;\n    padding: 3px 8px;\n    border-radius: 12px;\n    font-size: 12px;\n    font-weight: 600;\n}\n\n/* Status colors */\n.status-new {\n    background-color: #e3f2fd;\n    color: #1976d2;\n}\n\n.status-in-progress {\n    background-color: #e8f5e9;\n    color: #388e3c;\n}\n\n.status-on-hold {\n    background-color: #fff8e1;\n    color: #ffa000;\n}\n\n.status-resolved {\n    background-color: #e0f7fa;\n    color: #0097a7;\n}\n\n.status-closed {\n    background-color: #eceff1;\n    color: #546e7a;\n}\n\n/* Priority colors */\n.priority-critical {\n    background-color: #ffebee;\n    color: #c62828;\n}\n\n.priority-high {\n    background-color: #fff3e0;\n    color: #ef6c00;\n}\n\n.priority-moderate {\n    background-color: #fffde7;\n    color: #f9a825;\n}\n\n.priority-low {\n    background-color: #f1f8e9;\n    color: #558b2f;\n}\n"
            },
            {
              "path": "src/client/components/IncidentList.tsx",
              "content": "import React from 'react'\nimport './IncidentList.css'\n\nexport default function IncidentList({ incidents, onEdit, onRefresh, service }) {\n    const handleDelete = async (incident) => {\n        if (!confirm('Are you sure you want to delete this incident?')) {\n            return\n        }\n\n        try {\n            const sysId = typeof incident.sys_id === 'object' ? incident.sys_id.value : incident.sys_id\n            await service.delete(sysId)\n            onRefresh()\n        } catch (error) {\n            console.error('Failed to delete incident:', error)\n            alert('Failed to delete incident: ' + (error.message || 'Unknown error'))\n        }\n    }\n\n    const getStatusClass = (status) => {\n        const statusValue = typeof status === 'object' ? status.value : status\n\n        switch (statusValue) {\n            case 'new':\n                return 'status-new'\n            case 'in_progress':\n                return 'status-in-progress'\n            case 'on_hold':\n                return 'status-on-hold'\n            case 'resolved':\n                return 'status-resolved'\n            case 'closed':\n                return 'status-closed'\n            default:\n                return ''\n        }\n    }\n\n    const getPriorityClass = (priority) => {\n        const priorityValue = typeof priority === 'object' ? priority.value : priority\n\n        switch (priorityValue) {\n            case '1':\n                return 'priority-critical'\n            case '2':\n                return 'priority-high'\n            case '3':\n                return 'priority-moderate'\n            case '4':\n                return 'priority-low'\n            default:\n                return ''\n        }\n    }\n\n    return (\n        <div className=\"incident-list\">\n            {incidents.length === 0 ? (\n                <div className=\"no-incidents\">No incidents found</div>\n            ) : (\n                <table>\n                    <thead>\n                        <tr>\n                            <th>Number</th>\n                            <th>Description</th>\n                            <th>Status</th>\n                            <th>Priority</th>\n                            <th>Opened</th>\n                            <th>Actions</th>\n                        </tr>\n                    </thead>\n                    <tbody>\n                        {incidents.map((incident) => {\n                            // Extract primitive values from potential objects\n                            const number =\n                                typeof incident.number === 'object' ? incident.number.display_value : incident.number\n                            const shortDesc =\n                                typeof incident.short_description === 'object'\n                                    ? incident.short_description.display_value\n                                    : incident.short_description\n                            const status =\n                                typeof incident.status === 'object' ? incident.status.display_value : incident.status\n                            const priority =\n                                typeof incident.priority === 'object'\n                                    ? incident.priority.display_value\n                                    : incident.priority\n                            const openedAt =\n                                typeof incident.opened_at === 'object'\n                                    ? incident.opened_at.display_value\n                                    : incident.opened_at\n\n                            return (\n                                <tr key={typeof incident.sys_id === 'object' ? incident.sys_id.value : incident.sys_id}>\n                                    <td>{number}</td>\n                                    <td>{shortDesc}</td>\n                                    <td>\n                                        <span className={`status-badge ${getStatusClass(incident.status)}`}>\n                                            {status}\n                                        </span>\n                                    </td>\n                                    <td>\n                                        <span className={`priority-badge ${getPriorityClass(incident.priority)}`}>\n                                            {priority}\n                                        </span>\n                                    </td>\n                                    <td>{openedAt}</td>\n                                    <td>\n                                        <div className=\"action-buttons\">\n                                            <button\n                                                className=\"edit-button\"\n                                                onClick={() => onEdit(incident)}\n                                                aria-label={`Edit incident ${number}`}\n                                            >\n                                                Edit\n                                            </button>\n                                            <button\n                                                className=\"delete-button\"\n                                                onClick={() => handleDelete(incident)}\n                                                aria-label={`Delete incident ${number}`}\n                                            >\n                                                Delete\n                                            </button>\n                                        </div>\n                                    </td>\n                                </tr>\n                            )\n                        })}\n                    </tbody>\n                </table>\n            )}\n        </div>\n    )\n}\n"
            },
            {
              "path": "src/client/services/IncidentService.ts",
              "content": "// Extend Window interface to include g_ck property\ndeclare global {\n    interface Window {\n        g_ck: string\n    }\n}\n\nexport class IncidentService {\n    private readonly tableName: string\n\n    constructor() {\n        this.tableName = '{{{scope}}}_incident'\n    }\n\n    // Return all incidents\n    async list() {\n        try {\n            const searchParams = new URLSearchParams()\n            searchParams.set('sysparm_display_value', 'all')\n            searchParams.set('sysparm_fields', 'sys_id,number,short_description,description,status,priority,opened_at')\n            searchParams.set('sysparm_query', 'ORDERBYDESCopened_at')\n\n            const response = await fetch(`/api/now/table/${this.tableName}?${searchParams.toString()}`, {\n                method: 'GET',\n                headers: {\n                    Accept: 'application/json',\n                    'X-UserToken': window.g_ck,\n                },\n            })\n\n            if (!response.ok) {\n                const errorData = await response.json()\n                throw new Error(errorData.error?.message || `HTTP error ${response.status}`)\n            }\n\n            const { result } = await response.json()\n            return result || []\n        } catch (error) {\n            console.error('Error fetching incidents:', error)\n            throw error\n        }\n    }\n\n    // Get a single incident by sys_id\n    async get(sysId) {\n        try {\n            const searchParams = new URLSearchParams()\n            searchParams.set('sysparm_display_value', 'all')\n\n            const response = await fetch(`/api/now/table/${this.tableName}/${sysId}?${searchParams.toString()}`, {\n                method: 'GET',\n                headers: {\n                    Accept: 'application/json',\n                    'X-UserToken': window.g_ck,\n                },\n            })\n\n            if (!response.ok) {\n                const errorData = await response.json()\n                throw new Error(errorData.error?.message || `HTTP error ${response.status}`)\n            }\n\n            const { result } = await response.json()\n            return result\n        } catch (error) {\n            console.error(`Error fetching incident ${sysId}:`, error)\n            throw error\n        }\n    }\n\n    // Create a new incident\n    async create(data) {\n        try {\n            const response = await fetch(`/api/now/table/${this.tableName}`, {\n                method: 'POST',\n                headers: {\n                    'Content-Type': 'application/json',\n                    Accept: 'application/json',\n                    'X-UserToken': window.g_ck,\n                },\n                body: JSON.stringify(data),\n            })\n\n            if (!response.ok) {\n                const errorData = await response.json()\n                throw new Error(errorData.error?.message || `HTTP error ${response.status}`)\n            }\n\n            return response.json()\n        } catch (error) {\n            console.error('Error creating incident:', error)\n            throw error\n        }\n    }\n\n    // Update an incident\n    async update(sysId, data) {\n        try {\n            const response = await fetch(`/api/now/table/${this.tableName}/${sysId}`, {\n                method: 'PATCH',\n                headers: {\n                    'Content-Type': 'application/json',\n                    Accept: 'application/json',\n                    'X-UserToken': window.g_ck,\n                },\n                body: JSON.stringify(data),\n            })\n\n            if (!response.ok) {\n                const errorData = await response.json()\n                throw new Error(errorData.error?.message || `HTTP error ${response.status}`)\n            }\n\n            return response.json()\n        } catch (error) {\n            console.error(`Error updating incident ${sysId}:`, error)\n            throw error\n        }\n    }\n\n    // Delete an incident\n    async delete(sysId) {\n        try {\n            const response = await fetch(`/api/now/table/${this.tableName}/${sysId}`, {\n                method: 'DELETE',\n                headers: {\n                    Accept: 'application/json',\n                    'X-UserToken': window.g_ck,\n                },\n            })\n\n            if (!response.ok) {\n                const errorData = await response.json()\n                throw new Error(errorData.error?.message || `HTTP error ${response.status}`)\n            }\n\n            return response.ok\n        } catch (error) {\n            console.error(`Error deleting incident ${sysId}:`, error)\n            throw error\n        }\n    }\n}\n"
            },
            {
              "path": "src/fluent/tables/incident.now.ts",
              "content": "import '@servicenow/sdk/global'\nimport { Table, StringColumn, DateTimeColumn, IntegerColumn } from '@servicenow/sdk/core'\n\n// Create the incident table for our application\nexport const {{{scope}}}_incident = Table({\n    name: '{{{scope}}}_incident',\n    label: 'Incident',\n    schema: {\n        number: StringColumn({ \n            label: 'Number',\n            maxLength: 40,\n            read_only: true,\n            default: 'javascript:global.getNextObjNumberPadded();'\n        }),\n        short_description: StringColumn({\n            label: 'Short Description',\n            maxLength: 160,\n            mandatory: true,\n        }),\n        description: StringColumn({\n            label: 'Description',\n            maxLength: 4000,\n        }),\n        status: StringColumn({\n            label: 'Status',\n            maxLength: 40,\n            choices: {\n                new: { label: 'New', sequence: 0 },\n                in_progress: { label: 'In Progress', sequence: 1 },\n                on_hold: { label: 'On Hold', sequence: 2 },\n                resolved: { label: 'Resolved', sequence: 3 },\n                closed: { label: 'Closed', sequence: 4 },\n            },\n            default: 'new',\n        }),\n        priority: IntegerColumn({\n            label: 'Priority',\n            choices: {\n                '1': { label: 'Critical', sequence: 0 },\n                '2': { label: 'High', sequence: 1 },\n                '3': { label: 'Moderate', sequence: 2 },\n                '4': { label: 'Low', sequence: 3 },\n            },\n            default: '3',\n        }),\n        opened_at: DateTimeColumn({\n            label: 'Opened At',\n            default: 'javascript:new GlideDateTime().getDisplayValue();',\n        }),\n        resolved_at: DateTimeColumn({\n            label: 'Resolved At',\n        }),\n    },\n    accessible_from: 'public',\n    caller_access: 'tracking',\n    actions: ['create', 'read', 'update', 'delete'],\n    allow_web_service_access: true,\n    auto_number: {\n        prefix: 'INC',\n        number: 1000,\n        number_of_digits: 7\n    }\n})\n"
            },
            {
              "path": "src/fluent/ui-pages/incident-manager.now.ts",
              "content": "import '@servicenow/sdk/global'\nimport { UiPage } from '@servicenow/sdk/core'\nimport incidentPage from '../../client/index.html'\n\nUiPage({\n    $id: Now.ID['incident-manager-page'],\n    endpoint: '{{{scope}}}_incident_manager.do',\n    description: 'Incident Response Manager UI Page',\n    category: 'general',\n    html: incidentPage,\n    direct: true,\n})\n"
            }
          ]
        },
        "javascript.basic": {
          "info": {
            "name": "now-sdk + basic",
            "description": "A basic application using NowSDK and JavaScript",
            "category": "JavaScript"
          },
          "files": [
            {
              "path": "src/fluent/example.now.ts",
              "content": "import '@servicenow/sdk/global'\nimport { BusinessRule, ClientScript } from '@servicenow/sdk/core'\nimport { showStateUpdate } from '../server/script'\n\n// creates a client script that pops up 'Table loaded successfully!!' message every time todo record is loaded\nClientScript({\n    $id: Now.ID['cs0'],\n    name: 'my_client_script',\n    table: 'incident',\n    active: true,\n    applies_extended: false,\n    global: true,\n    ui_type: 'all',\n    description: 'Custom client script generated by Now SDK',\n    messages: '',\n    isolate_script: false,\n    type: 'onLoad',\n    script: script`function onLoad() {\n        g_form.addInfoMessage(\"Table loaded successfully!!\")\n    }`,\n})\n\n// creates a business rule that pops up state change message whenever a todo record is updated\nBusinessRule({\n    $id: Now.ID['br0'],\n    action: ['update'],\n    table: 'incident',\n    script: showStateUpdate,\n    name: 'LogStateChange',\n    order: 100,\n    when: 'after',\n    active: true,\n})\n"
            },
            {
              "path": "src/server/script.js",
              "content": "import { gs } from '@servicenow/glide'\n\nexport function showStateUpdate(current, previous) {\n    const currentState = current.getValue('state')\n    const previousState = previous.getValue('state')\n\n    gs.addInfoMessage(`state updated from \"${previousState}\" to \"${currentState}\"`)\n}\n"
            }
          ]
        }
      }
    };
    module2.exports = data;
  }
});

// src/project-factory/templates/index.js
var templates_exports = {};
__export(templates_exports, {
  templates: () => import_virtual_templates.templates
});
module.exports = __toCommonJS(templates_exports);
var import_virtual_templates = __toESM(require_virtual_templates());
