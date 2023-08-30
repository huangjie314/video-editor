import { useState, forwardRef, useImperativeHandle, useEffect } from "react";
import styles from "./style.module.less";
import { classNames } from "utils/utils";
import { Col, Row, Skeleton } from "antd";
import InfiniteScroll from "react-infinite-scroll-component";
import { useDraftData, useWatchDraftData } from "src/hooks/useDraft";
import { useFetchList } from "src/hooks/useFetchList";
import { LoadingOutlined } from "@ant-design/icons";
import { EndMessage, Loading } from "src/components/customize";
import { fetchTemplateList } from "src/api/material";
import type { IRateType } from "src/types/playerInfo";
import PubSub from "pubsub-js";
import { getTemplateDetail } from "src/api/template";
import { useTemplate } from "src/hooks/useMaterialMap";

export type TRef = {
  setTemplateName: (value: string) => void;
};

type TProps = {
  templateType: IRateType["value"];
};

const TemplateList = forwardRef<TRef | undefined, TProps>((props, ref) => {
  const [activeKey, setActiveKey] = useState<number>();
  const [, setDraftData] = useDraftData();
  const [templateName, setTemplateName] = useState<string>("");

  const setTemplate = useTemplate();
  const { rows, total, next, reload } = useFetchList(
    fetchTemplateList,
    {
      page: 1,
      templateName: templateName,
      templateType: props.templateType,
    },
    {
      refetchDeps: [templateName],
    },
  );

  useEffect(() => {
    PubSub.subscribe("updateTemplateList", () => {
      reload();
    });
    return () => {
      PubSub.unsubscribe("updateTemplateList");
    };
  }, [reload]);

  useWatchDraftData(newVal => {
    if (newVal && newVal.backgroundMusicParam) {
      setActiveKey(newVal.backgroundMusicParam.resourceId);
    }
  });

  useImperativeHandle(ref, () => {
    return {
      setTemplateName,
    };
  });

  const handleClick = (templateId: number) => {
    setActiveKey(templateId);
    getTemplateDetail(templateId).then(res => {
      setDraftData(res);
      setTemplate(res);
    });
  };

  return (
    <div className={styles.template__list} id="musicListContainer">
      <InfiniteScroll
        dataLength={rows.length}
        next={next}
        hasMore={rows.length < total}
        loader={
          total === Infinity ? (
            <Loading />
          ) : (
            <Skeleton.Node active>
              <LoadingOutlined style={{ fontSize: 40, color: "#bfbfbf" }} />
            </Skeleton.Node>
          )
        }
        endMessage={<EndMessage len={rows.length} />}
        scrollableTarget="musicListContainer"
        style={{ overflow: "hidden" }}
      >
        <Row gutter={8}>
          {rows.map(item => (
            <Col className="gutter-row" span={6} key={item.templateId}>
              <div className={styles.template__item} onClick={() => handleClick(item.templateId)}>
                <div
                  className={classNames([
                    styles.cover,
                    activeKey === item.templateId ? styles.active : null,
                  ])}
                >
                  <img src={item.coverUrl} />
                </div>
                <p className={styles.music__title}>{item.templateName}</p>
              </div>
            </Col>
          ))}
        </Row>
      </InfiniteScroll>
    </div>
  );
});

export default TemplateList;
