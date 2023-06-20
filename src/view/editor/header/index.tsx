import "./index.less";
import { Button, message } from "antd";
import { Link } from "react-router-dom";
import { useCheckSynthesis } from "src/hooks/useMaterialMap";

interface IHeaderProp {
  onShowSynthesisPop: (isShow: boolean) => void;
}
export default function Header({ onShowSynthesisPop }: IHeaderProp) {
  const isChecked = useCheckSynthesis();
  return (
    <>
      <Link to="/">
        <div className="logo"></div>
      </Link>
      <div className="header-frame">
        <Button
          className="header-synthesis-btn"
          onClick={() => {
            const isCanSynthesis = isChecked();
            if (isCanSynthesis) {
              return message.error(isCanSynthesis);
            }
            onShowSynthesisPop(true);
          }}
        >
          合成
        </Button>
      </div>
    </>
  );
}
