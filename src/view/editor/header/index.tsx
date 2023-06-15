import "./index.less";
import { Button } from "antd";
interface IHeaderProp {
  onShowSynthesisPop: (isShow: boolean) => void;
}
export default function Header({ onShowSynthesisPop }: IHeaderProp) {
  return (
    <div className="header-frame">
      <Button
        className="header-synthesis-btn"
        onClick={() => {
          onShowSynthesisPop(true);
        }}
      >
        合成
      </Button>
    </div>
  );
}
