module.exports = {
  ci: {
    collect: {
      /* Collect performance data from all HTML files */
      url: [
        'http://localhost:8080/500.html',
        'http://localhost:8080/429.html',
        'http://localhost:8080/1000.html',
        'http://localhost:8080/challenge.html',
        'http://localhost:8080/country-block.html',
        'http://localhost:8080/country-challenge.html',
        'http://localhost:8080/js-challenge.html',
        'http://localhost:8080/managed-challenge.html',
        'http://localhost:8080/waf.html'
      ],
      /* Lighthouse settings */
      settings: {
        preset: 'desktop',
        chromeFlags: '--no-sandbox --headless --disable-dev-shm-usage',
        // Disable error reporting prompt for CI
        enableErrorReporting: false,
      },
      numberOfRuns: 3,
    },
    assert: {
      /* Performance budgets - Enterprise level thresholds */
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.85 }],
        
        /* Core Web Vitals */
        'first-contentful-paint': ['error', { maxNumericValue: 1000 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 1500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['error', { maxNumericValue: 150 }],
        
        /* Additional performance metrics */
        'speed-index': ['error', { maxNumericValue: 1500 }],
        'interactive': ['error', { maxNumericValue: 2000 }],
        
        /* Resource budgets */
        'resource-summary:document:size': ['error', { maxNumericValue: 50000 }],
        'resource-summary:stylesheet:size': ['error', { maxNumericValue: 20000 }],
        'resource-summary:script:size': ['error', { maxNumericValue: 15000 }],
        'resource-summary:total:size': ['error', { maxNumericValue: 100000 }],
        
        /* Network requests */
        'resource-summary:document:count': ['error', { maxNumericValue: 1 }],
        'resource-summary:stylesheet:count': ['error', { maxNumericValue: 0 }], // Inline CSS only
        'resource-summary:script:count': ['error', { maxNumericValue: 0 }], // Inline JS only
        'resource-summary:third-party:count': ['error', { maxNumericValue: 0 }],
        
        /* Security */
        'is-on-https': 'off', // We're testing locally
        'redirects-http': 'off',
        
        /* Accessibility specific checks */
        'color-contrast': 'error',
        'image-alt': 'error',
        'label': 'error',
        'valid-lang': 'error',
        'meta-viewport': 'error',
      }
    },
    upload: {
      target: 'temporary-public-storage',
      reportFilenamePattern: '%%PATHNAME%%-%%DATETIME%%-report.%%EXTENSION%%'
    },
    server: {
      command: 'python3 -m http.server 8080',
      port: 8080,
    }
  },
  
  /* Budget configurations for different page types */
  budgets: [
    {
      path: '/*.html',
      timings: [
        { metric: 'first-contentful-paint', budget: 1000 },
        { metric: 'largest-contentful-paint', budget: 1500 },
        { metric: 'speed-index', budget: 1500 },
        { metric: 'interactive', budget: 2000 }
      ],
      resourceSizes: [
        { resourceType: 'document', budget: 50 }, // 50KB
        { resourceType: 'stylesheet', budget: 20 }, // 20KB
        { resourceType: 'script', budget: 15 }, // 15KB
        { resourceType: 'total', budget: 100 }, // 100KB total
      ],
      resourceCounts: [
        { resourceType: 'document', budget: 1 },
        { resourceType: 'stylesheet', budget: 0 }, // Inline only
        { resourceType: 'script', budget: 0 }, // Inline only
        { resourceType: 'third-party', budget: 0 }
      ]
    }
  ]
}; 