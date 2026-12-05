// Windows code signing (Azure Artifact Signing) is only enabled when the
// AZURE_TENANT_ID / AZURE_CLIENT_ID / AZURE_CLIENT_SECRET environment
// variables are present, so contributors building locally without signing
// credentials get a normal unsigned build.

const config = {
  appId: 'com.requesto.app',
  productName: 'Requesto',
  directories: {
    output: '../../dist',
  },
  files: [
    'dist/**/*',
    {
      from: '../../apps/frontend/dist',
      to: 'frontend/dist',
      filter: ['**/*'],
    },
  ],
  extraResources: [
    {
      from: '../../apps/backend',
      to: 'backend',
      filter: ['dist/**/*', 'data/**/*', 'package.json', 'package-lock.json'],
    },
    {
      from: '../../apps/frontend/dist',
      to: 'backend/public',
      filter: ['**/*'],
    },
  ],
  afterPack: 'scripts/afterPack.js',
  win: {
    target: ['nsis'],
    icon: '../../apps/frontend/public/icon.ico',
  },
  mac: {
    target: ['dmg', 'zip'],
    icon: '../../apps/frontend/public/logo.png',
    category: 'public.app-category.developer-tools',
  },
  linux: {
    target: ['AppImage', 'deb'],
    icon: '../../apps/frontend/public/logo.png',
    category: 'Development',
  },
  publish: {
    provider: 'github',
    owner: 't3rr11',
    repo: 'Requesto',
  },
  nsis: {
    oneClick: false,
    perMachine: true,
    allowToChangeInstallationDirectory: true,
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    artifactName: '${productName}.Setup.${version}.${ext}',
  },
}

const hasAzureCredentials = ['AZURE_TENANT_ID', 'AZURE_CLIENT_ID', 'AZURE_CLIENT_SECRET'].every(
  (name) => !!process.env[name],
);

if (process.env.SIGN_WITH_AZURE === '0') {
  // Explicit opt-out, even when credentials are present
  // (e.g. quick local builds)
  delete config.win.azureSignOptions
}
else if (hasAzureCredentials) {
  config.win.azureSignOptions = {
    // TODO: replace with the verified organization name once Public Trust
    publisherName: 'b456748c-ffa8-456c-ae42-03fcb92a28d0',
    endpoint: 'https://eus.codesigning.azure.net/',
    codeSigningAccountName: 'Requesto',
    certificateProfileName: 'Requesto-Test',
  }
}

module.exports = config;
