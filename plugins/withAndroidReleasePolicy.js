const fs = require('node:fs');
const path = require('node:path');
const { withAppBuildGradle, withAndroidManifest, withDangerousMod, AndroidConfig } = require('expo/config-plugins');

const domains = ['root','file','database','sharedpref','external','device_root','device_file','device_database','device_sharedpref'];
const excludeRules = domains.map(domain => '    <exclude domain="' + domain + '" path="." />').join('\n');

module.exports = function withAndroidReleasePolicy(config) {
  config = withAppBuildGradle(config, mod => {
    if (mod.modResults.language !== 'groovy') throw new Error('Unsupported Android release Gradle format');
    const marker = 'GUANSHI_RELEASE_KEYSTORE';
    let source = mod.modResults.contents;
    if (source.includes(marker)) return mod;
    const signing = 'signingConfigs {';
    const debugConfig = /release\s*\{([^]*?)signingConfig signingConfigs\.debug/;
    if (!source.includes(signing) || !debugConfig.test(source)) throw new Error('Expected Expo Android signing configuration not found');
    source = source.replace(debugConfig, 'release {$1signingConfig signingConfigs.release');
    source = source.replace(signing, signing + `
        release {
            def releaseKey = System.getenv("GUANSHI_RELEASE_KEYSTORE")
            if (releaseKey) {
                storeFile file(releaseKey)
                storePassword System.getenv("GUANSHI_SIGNING_PASSWORD")
                keyAlias System.getenv("GUANSHI_RELEASE_ALIAS") ?: "guanshi"
                keyPassword System.getenv("GUANSHI_SIGNING_PASSWORD")
            }
        }`);
    mod.modResults.contents = source;
    return mod;
  });
  config = withAndroidManifest(config, mod => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    application.$['android:allowBackup'] = 'false';
    application.$['android:fullBackupContent'] = '@xml/guanshi_backup_rules';
    application.$['android:dataExtractionRules'] = '@xml/guanshi_data_extraction_rules';
    return mod;
  });
  return withDangerousMod(config, ['android', async mod => {
    const folder = path.join(mod.modRequest.platformProjectRoot, 'app', 'src', 'main', 'res', 'xml');
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, 'guanshi_backup_rules.xml'),
      '<?xml version="1.0" encoding="utf-8"?>\n<full-backup-content>\n' + excludeRules + '\n</full-backup-content>\n');
    fs.writeFileSync(path.join(folder, 'guanshi_data_extraction_rules.xml'),
      '<?xml version="1.0" encoding="utf-8"?>\n<data-extraction-rules>\n  <cloud-backup>\n' + excludeRules +
      '\n  </cloud-backup>\n  <device-transfer>\n' + excludeRules + '\n  </device-transfer>\n</data-extraction-rules>\n');
    return mod;
  }]);
};
