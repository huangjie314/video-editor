import { EEquity } from "./enum";

export interface IUserInfo {
  accountId: number;
  headImgUrl: string;
  phone: string;
}

export interface IEquityDetal {
  consumptionNum: number;
  equityDesc: string;
  equityType: string;
  residualDesc: string;
  residualNum: number;
  userEquityDetailId: number;
}

export interface IUserEquity {
  enableStatus: EEquity;
  equityDetailList: IEquityDetal;
  equityId: number;
  equityName: string;
  failureTimeStr: string;
}

export interface IUserInfo {
  accountId: number;
  headImgUrl: string;
  phone: string;
}

export interface IMyStore {
  equityInformation: {
    durationTotalResidualNum: string;
    timesTotalResidualNum: string;
    userEquityList: IUserEquity[];
  };
  userInformation: IUserInfo;
}
