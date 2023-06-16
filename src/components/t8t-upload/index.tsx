import React, { useState } from "react";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { Upload } from "antd";
import type { UploadChangeParam } from "antd/es/upload";
import type { RcFile, UploadFile, UploadProps } from "antd/es/upload/interface";
import type { UploadRequestOption } from "rc-upload/lib/interface";
import { ACCESS_TYPE, BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { notification } from "antd";
import { postObject } from "./api";
import type { UploadResponse } from "./api";

interface IT8tUploadProps extends UploadProps {
  className: string;
  format?: string[];
  maxSize?: number;
  whSize?: [number, number];
  minWhSize?: [number, number];
  maxWhSize?: [number, number];
  bizId?: BIZ_ID_TYPE;
  beforeUpload?: (file: RcFile) => boolean | Promise<boolean>;
  onUploadSuccess?: (p: UploadResponse["result"]) => void;
}

const isDef = (s: unknown): boolean => typeof s === "number";

const isWhArray = (arr?: IT8tUploadProps["whSize"]): boolean => {
  return arr ? isDef(arr[0]) && isDef(arr[1]) : false;
};

const getBase64 = (img: RcFile, callback: (url: string) => void) => {
  const reader = new FileReader();
  reader.addEventListener("load", () => callback(reader.result as string));
  reader.readAsDataURL(img);
};

const checkFormat = (file: RcFile, format: IT8tUploadProps["format"]) => {
  if (format?.length) {
    const mimeType = file.type.split("/").pop()?.toLocaleLowerCase();
    const checked = format.some(item => item.toLocaleLowerCase() === mimeType);
    if (!checked) {
      notification.error({
        message: "文件格式不正确",
        description: `${file.name}文件的格式不正确，请选择${format.join("、")}格式文件。`,
      });
      return false;
    }
  }
  return true;
};

const checkMaxSize = (file: RcFile, maxSize: IT8tUploadProps["maxSize"]) => {
  if (maxSize) {
    if (file.size > maxSize * 1024) {
      notification.error({
        message: "文件超出制定大小",
        description: `文件${file.name}超过${
          maxSize > 1024 ? maxSize / 1024 + "M" : maxSize + "KB"
        }大小的上传限制。`,
      });
      return false;
    }
  }
  return true;
};

const checkWhSize = (
  file: any,
  whSize: IT8tUploadProps["whSize"],
  minWhSize: IT8tUploadProps["minWhSize"],
  maxWhSize: IT8tUploadProps["maxWhSize"],
) => {
  if (!(isWhArray(whSize) || isWhArray(minWhSize) || isWhArray(maxWhSize))) {
    return true;
  }
  return new Promise(resolve => {
    let valid = true;
    let description = "";
    const reader = new FileReader();
    reader.onload = e => {
      const image = new Image();
      image.onload = () => {
        // 最小尺寸校验
        if (isWhArray(minWhSize) && image.width < minWhSize![0] && image.height < minWhSize![1]) {
          description = `图片尺寸不能小于${minWhSize![0]} * ${minWhSize![1]}`;
          valid = false;
        }
        // 固定尺寸校验
        if (isWhArray(whSize) && image.width !== whSize![0] && image.height !== whSize![1]) {
          description = `图片尺寸限定为${whSize![0]} * ${whSize![1]}`;
          valid = false;
        }
        // 最大尺寸校验
        if (isWhArray(maxWhSize) && image.width > maxWhSize![0] && image.height > maxWhSize![1]) {
          description = `图片尺寸不能超过${maxWhSize![0]} * ${maxWhSize![1]}`;
          valid = false;
        }
        file.width = image.width;
        file.height = image.height;
        !valid &&
          notification.error({
            message: "文件尺寸不正确",
            description,
          });
        resolve(valid);
      };
      image.onerror = () => {
        resolve(false);
      };
      image.src = e.target!.result as string;
    };
    reader.readAsDataURL(file);
  });
};

const UploadButton: React.FC<{ loading: boolean }> = props => (
  <div>
    {props.loading ? (
      <LoadingOutlined style={{ fontSize: "40px" }} />
    ) : (
      <PlusOutlined style={{ fontSize: "40px" }} />
    )}
  </div>
);

const T8tUplod: React.FC<IT8tUploadProps> = props => {
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>();

  const handleChange: UploadProps["onChange"] = (info: UploadChangeParam<UploadFile>) => {
    if (info.file.status === "uploading") {
      setLoading(true);
      return;
    }
    if (info.file.status === "done") {
      // Get this url from response in real world.
      getBase64(info.file.originFileObj as RcFile, url => {
        setLoading(false);
        setImageUrl(url);
      });
    }
  };

  const beforeUpload = async (file: RcFile) => {
    // 校验文件格式
    // 校验文件大小
    // 校验文件尺寸
    if (
      !checkFormat(file, props.format) ||
      !checkMaxSize(file, props.maxSize) ||
      !(await checkWhSize(file, props.whSize, props.minWhSize, props.maxWhSize))
    ) {
      return false;
    }
    if (props.beforeUpload) {
      const before = props.beforeUpload(file);
      return before;
    }
    return true;
  };

  const customRequest = async (payload: UploadRequestOption) => {
    const uploadRes = await postObject({
      file: payload.file as File,
      accessType: ACCESS_TYPE.PUBLIC,
      customPath: "digitalhuman",
      bizId: props.bizId || BIZ_ID_TYPE.TC,
    });
    if (uploadRes && uploadRes.status === 200) {
      props.onUploadSuccess && props.onUploadSuccess(uploadRes.result);
    }
    setLoading(false);
  };

  return (
    <>
      <Upload
        listType="picture-card"
        className={`avatar-uploader ${props.className}`}
        showUploadList={false}
        beforeUpload={beforeUpload}
        onChange={handleChange}
        customRequest={customRequest}
      >
        {imageUrl ? (
          <img src={imageUrl} alt="avatar" style={{ width: "100%" }} />
        ) : (
          <UploadButton loading={loading} />
        )}
      </Upload>
    </>
  );
};

export default T8tUplod;
