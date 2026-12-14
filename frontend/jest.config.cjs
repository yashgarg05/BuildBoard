module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/tests/setupTests.js'],
  testMatch: ['<rootDir>/src/tests/**/*.test.jsx'],
  transform: {
    '^.+\\.[mc]?[jt]sx?$': [
      'babel-jest',
      {
        presets: [
          ['@babel/preset-env', { targets: { node: 'current' } }],
          ['@babel/preset-react', { runtime: 'automatic' }],
        ],
        plugins: [require.resolve('./src/tests/__mocks__/babelImportMetaPlugin.cjs')],
      },
    ],
  },
  transformIgnorePatterns: [
    'node_modules[\\\\/](?!(react-router|@remix-run|cookie-es|set-cookie-parser|motion|framer-motion)[\\\\/])',
  ],
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': '<rootDir>/src/tests/__mocks__/styleMock.js',
    '\\.(png|jpg|jpeg|gif|webp|svg)$': '<rootDir>/src/tests/__mocks__/fileMock.js',
  },
}
