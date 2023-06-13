//@ts-ignore
import RSAUtilszb from "src/utils/to8torsaszb";
import Signature, { ISignatureResult, ISignatureParams } from "@to8to/signature";

const signature = new Signature();

export const encryptStr = (text: string) =>
  encodeURIComponent(encodeURIComponent(RSAUtilszb.encryptfun(text)));

export const genSignature = (params: ISignatureParams): ISignatureResult =>
  signature.createSign(params);
