import type React from "react";
import { useRef, useState } from "react";
import { Tabs, Input, Modal } from "antd";
import styles from "./style.module.less";
import { SearchOutlined, PlusOutlined } from "@ant-design/icons";
import TemplateList from "./template-list";
import { RATETYPE } from "src/config/playerInfo";
import { TRef } from "./template-list";
import CMaterialPanel from "../components/c-material-panel";
import { useEditState } from "src/hooks/useEditState";
import { EEditState } from "src/types/enum";
import { useSetRate } from "src/hooks/useMaterialMap";
import { message } from "antd";
import { classNames } from "src/utils/utils";
import { useMount } from "ahooks";
import { fetchUserDetail } from "src/api/user";

const UploadTemplate: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [, setEditState] = useEditState();
  const [currentRate, setCurrentRate] = useState<number>();
  const setRate = useSetRate();

  const handleUpload = () => {
    setOpen(true);
  };

  const handleCancel = () => {
    setOpen(false);
  };

  const handleCreate = () => {
    if (!currentRate) {
      message.success("请选择视频类型");
      return;
    }
    setOpen(false);
    setRate(currentRate);
    setEditState(EEditState.TEMPLATE);
  };

  const handleSelectType = (type: number) => {
    setCurrentRate(type);
  };

  return (
    <>
      <div className={styles.upload__section} onClick={handleUpload}>
        <PlusOutlined style={{ fontSize: "40px", color: "#4c4e4c" }} />
      </div>
      <Modal
        className={styles.create__modal}
        title="创建模板"
        closable={false}
        open={open}
        width={388}
        okText="立即创建"
        footer={
          <div className={styles.footer}>
            <div className={styles.cancel__btn} onClick={handleCancel}>
              取消
            </div>
            <div className={styles.create__btn} onClick={handleCreate}>
              立即创建
            </div>
          </div>
        }
      >
        <div className={styles.create__list}>
          {[
            {
              value: RATETYPE[1].value,
              rate: "16:9",
              label: "横版视频",
            },
            {
              value: RATETYPE[5].value,
              rate: "9:16",
              label: "竖版视频",
            },
          ].map(item => (
            <div
              key={item.value}
              className={classNames(styles.default__item, {
                [styles.active]: currentRate === item.value,
              })}
              onClick={() => {
                handleSelectType(item.value);
              }}
            >
              <div className={styles.name}>{item.label}</div>
              <div className={styles.rate}>{item.rate}</div>
              <div
                className={classNames(styles.icon, {
                  [styles.vertical]: item.value === RATETYPE[5].value,
                })}
              ></div>
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
};

const TemplatePane: React.FC = () => {
  const templateListMap = useRef<Map<number, TRef | null | undefined>>(new Map());
  const curRateType = useRef<number>(RATETYPE[1].value);
  const [showUpload, setShowUpload] = useState(false);

  useMount(() => {
    fetchUserDetail().then(res => {
      if (res) {
        setShowUpload(!!res.userInformation.templatePermissionStatus);
      }
    });
  });

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    templateListMap.current.get(curRateType.current)?.setTemplateName(e.target.value);
  };

  const handleTabsChange = (value: string) => {
    curRateType.current = Number(value);
  };

  const bindRef = (component: TRef | null | undefined, type: number) => {
    if (!templateListMap.current?.has(type)) {
      templateListMap.current?.set(type, component);
    }
  };

  return (
    <div className={styles.template__pane}>
      <div className={styles.top}>
        <Input
          style={{
            background: "#1A1C1A",
            border: "1px solid rgba(76,78,76,1)",
            borderRadius: "4px",
            marginBottom: "24px",
          }}
          bordered={false}
          placeholder="搜索"
          prefix={<SearchOutlined />}
          onPressEnter={handleSearch}
        />
        {showUpload ? <UploadTemplate /> : null}
      </div>
      <Tabs
        className={styles.second__tabs}
        tabBarGutter={12}
        defaultActiveKey={curRateType.current.toString()}
        onChange={handleTabsChange}
        items={[
          {
            key: RATETYPE[1].value.toString(),
            label: `横屏`,
            children: (
              <TemplateList
                ref={component => bindRef(component, RATETYPE[1].value)}
                templateType={RATETYPE[1].value}
              />
            ),
          },
          {
            key: RATETYPE[5].value.toString(),
            label: `竖屏`,
            children: (
              <TemplateList
                ref={component => bindRef(component, RATETYPE[5].value)}
                templateType={RATETYPE[5].value}
              />
            ),
          },
        ]}
      />
    </div>
  );
};

const TemplateLibPane: React.FC = () => (
  <CMaterialPanel
    defaultActiveKey="editpane"
    items={[
      {
        key: "editpane",
        label: `编辑`,
        children: <TemplatePane />,
      },
    ]}
  />
);

export default TemplateLibPane;
