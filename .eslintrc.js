module.exports = {
  extends: [
    'eslint:recommended',
    'prettier'
  ],
  plugins: ['prettier'],
  env: {
    node: true,
    es2021: true
  },
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module'
  },
  rules: {
    'prettier/prettier': 'error'
  }
};