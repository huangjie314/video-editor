/// <reference types="vite/client" />

declare module "*.tsx" {
  import React from "react";
  const functionComponent: React.FunctionComponent;
  export default functionComponent;
}

declare module "js-cookie";
declare module "lodash";
declare module "@to8to/signature" {
  export interface ISignatureParams {
    phone?: string;
    phoneId?: string;
  }
  export interface ISignatureResult {
    sign: string;
    version: string;
    timestamp: number;
  }
  export default class Signature {
    createSign(p: ISignatureParams): ISignatureResult;
  }
}

interface Window {
  ssoclient: any;
  T8TSSO: any;
  createjs: any;
  XMLHttpRequestResponseType: "" | "arraybuffer" | "blob" | "document" | "json" | "text";
}

interface LooseObject {
  [key: string]: any;
}
