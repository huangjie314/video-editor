import { useState } from "react";
import { useCountDown } from "ahooks";
import { smsRequest, graphCodeRequest } from "src/api/user";

export default function useVerifyCode(targetCountNum: number) {
  const [countNum, setCountNum] = useState(0);
  const { graphCode, refreshGraphCode } = useGraphCode();
  const [countdown] = useCountDown({
    targetDate: countNum,
  });

  const sendVerifyCode = async <T extends Record<string, any>>(params: T) => {
    setCountNum(Date.now() + targetCountNum * 1000);
    const res = await smsRequest({
      ...params,
      imgUuid: graphCode.verifyKey,
    });
    if (!res.sendSuccess) {
      setCountNum(0);
    }
    if (res.showGraphCode) {
      refreshGraphCode();
    }
  };

  return {
    graphCode: graphCode,
    countdown: countdown,
    sendVerifyCode,
    refreshGraphCode,
  };
}

function useGraphCode() {
  const [graphCode, setGraphCode] = useState({
    img: "",
    verifyKey: "",
  });

  const refreshGraphCode = () => {
    graphCodeRequest().then(res => {
      if (res.img) {
        setGraphCode(prevState => ({
          ...prevState,
          verifyKey: res.verifyKey,
          img: res.img,
        }));
      }
    });
  };

  return { graphCode, setGraphCode, refreshGraphCode };
}
