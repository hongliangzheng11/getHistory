const { withAppBuildGradle } = require('expo/config-plugins');

// CMake hashes object paths exceeding its budget. This avoids Windows Ninja's
// MAX_PATH failures in generated React Native code without changing system settings.
module.exports = function withWindowsCmakePathLimit(config) {
  if (process.platform !== 'win32') return config;
  return withAppBuildGradle(config, (mod) => {
    const argument = 'arguments "-DCMAKE_OBJECT_PATH_MAX=200"';
    const contents = mod.modResults.contents;
    if (contents.includes(argument)) return mod;
    const defaultConfig = 'defaultConfig {';
    if (mod.modResults.language !== 'groovy' || !contents.includes(defaultConfig)) {
      throw new Error('Unable to configure the Windows CMake object path limit');
    }
    mod.modResults.contents = contents.replace(
      defaultConfig,
      defaultConfig + '\n        externalNativeBuild {\n            cmake {\n                ' + argument + '\n            }\n        }',
    );
    return mod;
  });
};
