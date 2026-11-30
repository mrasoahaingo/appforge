const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// pnpm monorepo, flat node_modules at the root: a Release export (embedded bundle) only reads assets
// inside the watch folders, so the workspace root must be one (expo-router's assets live there).
const workspaceRoot = path.resolve(__dirname, '../..');
config.watchFolders = [...new Set([...(config.watchFolders ?? []), workspaceRoot])];

module.exports = withNativeWind(config, { input: './src/global.css' });
