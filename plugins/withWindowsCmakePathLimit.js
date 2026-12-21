const WINDOWS_GROOVY = `// Windows: keep gesture-handler's generated object paths below Ninja's limit.
subprojects { subproject ->
    if (subproject.name == "react-native-gesture-handler") {
        subproject.plugins.withId("com.android.library") {
            subproject.extensions.getByName("androidComponents").finalizeDsl { android ->
                android.defaultConfig.externalNativeBuild.cmake.arguments "-DCMAKE_OBJECT_PATH_MAX=250"
            }
        }
    }
}`;

const { withAppBuildGradle, withProjectBuildGradle } = require('expo/config-plugins');

// CMake hashes object paths exceeding its budget. This avoids Windows Ninja's
// MAX_PATH failures in generated React Native code without changing system settings.
module.exports = function withWindowsCmakePathLimit(config) {
  if (process.platform !== 'win32') return config;
  config = withAppBuildGradle(config, (mod) => {
    const argument = 'arguments "-DCMAKE_OBJECT_PATH_MAX=250"';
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
  return withProjectBuildGradle(config, (mod) => {
    if (mod.modResults.language !== 'groovy') {
      throw new Error('Unable to configure the Windows gesture-handler CMake object path limit');
    }
    const marker = "Windows: keep gesture-handler";
    if (!mod.modResults.contents.includes(marker)) mod.modResults.contents += '\n' + WINDOWS_GROOVY + '\n';
    return mod;
  });
};
