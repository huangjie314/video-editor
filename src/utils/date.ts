export function formatTime(date: Date | number, fmt = "yyyy-MM-dd hh:mm:ss") {
  if (!date) return;
  date = new Date(date);
  if (/(y+)/i.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, (date.getFullYear() + "").slice(-4));
  }
  const o = {
    "M+": date.getMonth() + 1,
    "d+": date.getDate(),
    "h+": date.getHours(),
    "m+": date.getMinutes(),
    "s+": date.getSeconds(),
  };
  for (const k in o) {
    if (new RegExp("(" + k + ")").test(fmt)) {
      const str = o[k] + "";
      fmt = fmt.replace(RegExp.$1, RegExp.$1.length === 1 ? str : ("00" + str).slice(-2));
    }
  }
  return fmt;
}

export const standardTimeToTimestamp = (date: Date) => {
  if (!date) return null;
  return new Date(date).getTime() / 1000;
};

export const timestampToStandardTime = (timestamp: number) => {
  return formatTime(timestamp * 1000);
};
