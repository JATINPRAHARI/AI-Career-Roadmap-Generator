const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '..');

const escapeRegex = (value) => value.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&');
const blockedFolder = path.join(workspaceRoot, 'ai-carrer-roadmap-piston-main');

const config = getDefaultConfig(projectRoot);

// Prevent Metro from traversing sibling infra folders with restricted files.
config.watchFolders = [projectRoot];
config.resolver.blockList = [new RegExp(`^${escapeRegex(blockedFolder)}[\\\\/].*`)];

module.exports = config;
