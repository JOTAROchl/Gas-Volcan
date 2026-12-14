module.exports = (config) => {
  config.set({
    basePath: '',
    frameworks: ['jasmine'],
    files: [
      'src/test/karma.entry.ts',
      {
        pattern: 'public/**/*',
        included: false,
        served: true,
        watched: false,
      },
    ],
    preprocessors: {
      'src/test/karma.entry.ts': ['esbuild'],
    },
    esbuild: {
      target: 'es2022',
      jsx: 'automatic',
      define: {
        'import.meta.env.VITE_API_BASE_URL': '"/api"',
      },
      singleBundle: true,
    },
    reporters: ['dots'],
    browsers: ['ChromeHeadless'],
    proxies: {
      '/images/': '/base/public/images/',
      '/video/': '/base/public/video/',
    },
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-esbuild'),
    ],
    singleRun: false,
    autoWatch: true,
  })
}
