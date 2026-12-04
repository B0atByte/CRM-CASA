module.exports = {
  apps : [{
    name: 'e-contract-api',
    script: 'index.js',
    watch_delay: 1000,
    ignore_watch : ["node_modules", "public/images", "public/files", "contractpdf", "pdfcompsign", "pdfsign", "resources", "templatepdf"],
    args: 'one two',
    instances: 1,
    // autorestart: true,
    // watch: true,
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production'
    }
  }],
};