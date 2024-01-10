import { useState } from "react";
import type { UploadResponse } from "src/components/t8t-upload/api";
import T8tUplod from "src/components/t8t-upload";
import styles from "./style.module.less";
import { BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { fetchUserMaterialList, uploadMaterial } from "src/api/material";
import { StopOutlined } from "@ant-design/icons";
import { useFetchList } from "src/hooks/useFetchList";
import { EContentType } from "src/types/enum";
import { Row, Col } from "antd";
import { useSelectDigitalMan } from "src/hooks/useMaterialMap";
import { EMaterialType } from "src/types/materialType";
import { classNames } from "src/utils/utils";

export default () => {
  const [activeKey, setActiveKey] = useState<number>();
  const getDigitalMan = useSelectDigitalMan();
  const { rows, refetch } = useFetchList(fetchUserMaterialList, {
    page: 1,
    contentType: EContentType.MASKBG,
  });

  const handleUploadSuccess = async (result: UploadResponse["result"], rawFile: File) => {
    uploadMaterial({
      contentName: rawFile.name,
      contentUrl: result.url,
      contentType: EContentType.MASKBG,
    }).then(() => {
      refetch();
    });
  };

  const handleChoose = (item?: Record<string, any>) => {
    const digitalMan = getDigitalMan();
    setActiveKey(item?.id);
    if (digitalMan) {
      digitalMan.setBackground({
        id: item?.id,
        type: EMaterialType.BACKGROUND,
        url: item?.contentUrl,
      });
    }
  };

  return (
    <div className={styles.digital__bg__pane}>
      <div className={styles.upload__section}>
        <T8tUplod
          className={styles.upload}
          format={["jpeg", "jpg", "png", "gif"]}
          accept="image/*"
          onUploadSuccess={handleUploadSuccess}
          bizId={BIZ_ID_TYPE.TC}
        />
      </div>
      <div className={styles.list}>
        <Row gutter={7}>
          <Col span={4}>
            <div className={styles.item}>
              <div
                className={styles.thumb}
                onClick={() => handleChoose()}
                style={{ background: "#1E1E1E" }}
              >
                <StopOutlined style={{ fontSize: 28 }} rotate={90} />
              </div>
              <span className={styles.name}>无背景</span>
            </div>
          </Col>
          {rows.map(row => (
            <Col span={4} key={row.id}>
              <div className={styles.item}>
                <div
                  className={classNames(styles.thumb, {
                    [styles.active]: activeKey === row.id,
                  })}
                  onClick={() => handleChoose(row)}
                >
                  <img src={row.contentUrl} loading="lazy" />
                </div>
                <span className={styles.name} title={row.contentName}>{row.contentName}</span>
              </div>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  );
};
