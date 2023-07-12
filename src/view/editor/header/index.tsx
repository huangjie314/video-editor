import "./index.less";
import { Button, message } from "antd";
import { Link } from "react-router-dom";
import { useCheckSynthesis } from "src/hooks/useMaterialMap";
import { useSaveDraft } from "src/hooks/useSaveDraft";
import { useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";

interface IHeaderProp {
  onShowSynthesisPop: (isShow: boolean) => void;
}
export default function Header({ onShowSynthesisPop }: IHeaderProp) {
  const isChecked = useCheckSynthesis();
  const [, saveDraft] = useSaveDraft();
  const [loading, setLoading] = useState(false);
  useHotkeys("ctrl+s", e => cutImageByCanvas(e));
  const cutImageByCanvas = async (event: Event) => {
    event.stopPropagation();
    event.preventDefault();
    saveDraft();
  };

  const handleSaveDraft = async () => {
    setLoading(true);
    await saveDraft();
    setLoading(false);
  };

  return (
    <>
      <Link to="/">
        <div className="logo"></div>
      </Link>
      <div className="header-frame">
        <Button className="header-save-draft-btn" onClick={handleSaveDraft} loading={loading}>
          保存草稿
        </Button>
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
