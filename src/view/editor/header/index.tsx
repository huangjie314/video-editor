import "./index.less";
import { Button, Input, message } from "antd";
import { Link } from "react-router-dom";
import { useCheckSynthesis } from "src/hooks/useMaterialMap";
import { useSaveDraft } from "src/hooks/useSaveDraft";
import { useCallback, useEffect, useState } from "react";
import { debounce, fillInZero } from "src/utils/utils";
import { renameDraft } from "src/api/draft";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";

interface IHeaderProp {
  onShowSynthesisPop: (isShow: boolean) => void;
}
export default function Header({ onShowSynthesisPop }: IHeaderProp) {
  const isChecked = useCheckSynthesis();
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const instanceMap = useAppSelector((state: RootState) => state.player.instanceMap);
  const draftInfoData = useAppSelector((state: RootState) => state.player.draftInfo);
  const finishedVideoUrl = useAppSelector((state: RootState) => state.player.finishedVideoUrl);
  const [draftInfo, saveDraft, saveDraftName] = useSaveDraft()
  const [loading, setLoading] = useState(false)
  const [draftName, setDraftName] = useState(draftInfo.draftName)
  const [draftCover, setDraftCover] = useState(draftInfo.draftCover)
  const [saveStr, setSaveStr] = useState('')
  const failIcon = new URL("src/assets/image/fail.png", import.meta.url).href;
  useEffect(() => {
    const timerId = setInterval(async () => {
      if(!finishedVideoUrl){
        setLoading(true)
        await saveDraft()
        setLoading(false)
      }
    }, 10000)
    return () => {
      clearInterval(timerId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materialMap, instanceMap, draftInfoData, finishedVideoUrl])

  useEffect(() => {
    setDraftName(draftInfo.draftName || '未命名草稿')
    setDraftCover(draftInfo.draftCover || failIcon)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftInfo])

  useEffect(() => {
    let tempSaveStr = ''
    if (loading) {
      tempSaveStr = '保存中'
    } else {
      const data = new Date();
      const time = fillInZero(data.getHours()) + ':' + fillInZero(data.getMinutes())
      tempSaveStr = '已保存 ' + time
    }
    setSaveStr(tempSaveStr)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading])

  const draftNameChange = useCallback((e: any) => {
    const name = e.target.value
    setDraftName(name)
    changeName(name)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const changeName = debounce((name: string) => {
    saveDraftName(name)
    setLoading(true)
    const id = draftInfo.draftId || 0
    renameDraft(id.toString(), name).then(() => {
      setLoading(false)
    });
  }, 500)

  return (
    <>
      <Link to="/">
        <div className="logo"></div>
      </Link>
      <div className="header-frame">
        <img className="header-draft-pic" src={
          draftCover
        }></img>
        <div className="header-draft-info">
          <div className="name-tips">
            <span className="draft-name">{draftName}</span>
            <span className="draft-savestr">{saveStr}</span>
          </div>
          <div className="name-input">
            <Input value={draftName} onChange={draftNameChange}></Input>
          </div>
        </div>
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
