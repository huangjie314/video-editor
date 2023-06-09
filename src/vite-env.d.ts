/// <reference types="vite/client" />

declare module '*.tsx' {
  import React from 'react'
  const functionComponent: React.FunctionComponent<P>
  export default functionComponent
}

declare module 'js-cookie'
declare module 'lodash'

interface ImportMeta {
  readonly env: ImportMetaEnv
}

interface Window {
  ssoclient: any
  T8TSSO: any
  createjs: any
}

interface LooseObject {
  [key: string]: any
}
