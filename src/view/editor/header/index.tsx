import "./index.less";
import { Button } from "antd";
import { Link } from "react-router-dom";

interface IHeaderProp {
  onShowSynthesisPop: (isShow: boolean) => void;
}
export default function Header({ onShowSynthesisPop }: IHeaderProp) {
  return (
    <>
      <Link to="/">
        <div className="logo"></div>
      </Link>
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
    </>
  );
}
