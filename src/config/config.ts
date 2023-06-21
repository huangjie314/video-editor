interface Config {
  projectName: string;
  uidName: string;
  ticketName: string;
  userName: string;
  userId: string;
  appName: string;
  serviceUrl: string;
  accountRole: string;
}

const config: Config = {
  projectName: "video-editor",
  uidName: "t8t-video-uid",
  ticketName: "t8t-video-ticket",
  userName: "t8t-video-username",
  userId: "t8t-video-userid",
  appName: "to8to-pc", //"t8t-vh-pc",
  serviceUrl: "https://apigw.to8to.com/cgi",
  accountRole: "",
};

// if (import.meta.env.MODE === "development") {
//   config.uidName = "t8t-video-uid-dev";
//   config.ticketName = "t8t-video-ticket-dev";
//   config.userName = "t8t-video-username-dev";
//   config.userId = "t8t-video-userid-dev";
//   config.serviceUrl = "https://apigw.to8to.com/cgi";
// }

// if (import.meta.env.MODE === "test") {
//   config.uidName = "t8t-video-uid-dev";
//   config.ticketName = "t8t-video-ticket-dev";
//   config.userName = "t8t-video-username-dev";
//   config.userId = "t8t-video-userid-dev";
//   config.serviceUrl = "";
// }

export default config;
