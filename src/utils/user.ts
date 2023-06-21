import cookie from "js-cookie";
import config from "config/config";

export type TUserInfo = {
  accountId: string | number;
  username: string;
  ticket: string;
};

const user = {
  isLogin() {
    return !!(user.getAccountId() && user.getTicket());
  },
  getAccountId() {
    return +cookie.get(config.uidName);
  },
  getTicket() {
    return cookie.get(config.ticketName) || "";
  },
  getUserName() {
    return cookie.get(config.userName) || "";
  },
  setUseInfo(payload: TUserInfo) {
    cookie.set(config.ticketName, payload.ticket);
    cookie.set(config.uidName, payload.accountId);
    cookie.set(config.userName, payload.username);
  },
  clearUserInfo() {
    cookie.remove(config.ticketName);
    cookie.remove(config.uidName);
    cookie.remove(config.userName);
  },
};

export default user;
