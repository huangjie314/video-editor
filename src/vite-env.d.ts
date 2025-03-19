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

declare module "utils/PollingTask" {
  export default class PollingTask {
    static TASK_EXECUTE_ENUM = { PENDING: 0, SUCCESS: 1, FAIL: 2, CANCEL: 3 };
    constructor(options: {
      submitJob: () => Promise<{ jobId: string; jobType: string } | undefined>;
      checkJob: (submitJobResponse: any) => Promise<number>;
      cancelJob: () => void;
    });
    start(): Promise<void>;
    running: boolean;
    cancel(): void;
  }
}

declare let createjs: any;

interface Window {
  ssoclient: any;
  T8TSSO: any;
  createjs: any;
  stage: unknown;
}

interface LooseObject {
  [key: string]: any;
}
