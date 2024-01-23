module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
  },
  globals: {
    createjs: true,
  },
  extends: [
    "eslint:recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "plugin:react/jsx-runtime",
    "plugin:@typescript-eslint/recommended",
    "plugin:prettier/recommended",
  ],
  parser: "@typescript-eslint/parser",
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: "latest",
    sourceType: "module",
  },
  plugins: ["react", "@typescript-eslint"],
  rules: {
    // 	'indent': ['error', 'tab'], // 2 个空格
    // 	'eqeqeq': ['error'], // 非全等报错
    "no-var": ["error"],
    "no-console": "off",
    // 'no-unused-vars': 'error',
    "no-undef": "error",
    "no-debugger": "error",
    "prettier/prettier": "off",
    // 	'prefer-const': ['error'], // 要求使用 const 声明那些声明后不再被修改的变量
    // 	'quotes': ['error', 'single'],
    // 	'semi': ['error', 'never'], // 禁用 分号
    // 	'linebreak-style': [0, 'error', 'windows'], // 使用windows的换行
    // 	'no-multiple-empty-lines': ['error'], // 代码空行 数量
    // 	'comma-dangle': [2, 'never'], //  对象数组最后一个不带逗号
    // 	'no-trailing-spaces': 0, // 禁用 校验代码末尾带空格
    // 	'import/no-dynamic-require': 0, // 禁用 动态require
    // 	'import/no-unresolved': 0,
    // 	'no-param-reassign': 0, // 声明为函数参数的变量可能会引起误解
    // 	'max-len': ['error', 200], // 单行代码最大长度
    // 	'no-shadow': 0, // 禁用  禁止页面内相容参数名
    // 	'object-shorthand': 0, // 禁用 禁止对象内使用带引号字符串
    // 	'no-restricted-syntax': 0,
    // 	'consistent-return': 0, // 关闭箭头函数必须要return
    // 	'no-return-assign': 0, // return 语句中不能有赋值表达式
    // 	'global-require': 0, // 关闭禁止使用requrie
    // 	'prefer-promise-reject-errors': 0, //这条规则旨在确保承诺只被Error对象拒绝。
    // 	'import/extensions': 'off', // 禁用文件名详细文件类型后缀
    // 	'react/prop-types': 'off',
    // 	'react/sort-comp': 'off',
    // 	'react/jsx-filename-extension': [2, { 'extensions': ['.js', '.ts', '.tsx'] }],
    // 	'react/destructuring-assignment': 'off',
    // 	'no-tabs': 'off',
    // 	'react/jsx-props-no-spreading': 'off',
    "react/display-name": "off",
    // 	'no-use-before-define': 'off',
    // 	'react/jsx-one-expression-per-line': 'off',
    // 	'import/no-named-as-default': 0,
    // 	'import/no-named-as-default-member': 0,
    "@typescript-eslint/no-unused-vars": ["error"],
    "@typescript-eslint/no-explicit-any": ["off"],
    "@typescript-eslint/no-empty-function": "off",
    "@typescript-eslint/no-non-null-assertion": "off",
    // 	'no-async-promise-executor' : 'off',
    // 	'no-misleading-character-class' : 'off',
    "@typescript-eslint/ban-ts-comment": "off",
    "no-useless-catch": "off",
    "object-curly-newline": [
      "error",
      {
        ObjectPattern: {
          multiline: true,
        },
      },
    ],
  },
};
