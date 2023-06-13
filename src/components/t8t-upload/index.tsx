import React, { useState } from "react";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { message, Upload } from "antd";
import type { UploadChangeParam } from "antd/es/upload";
import type { RcFile, UploadFile, UploadProps } from "antd/es/upload/interface";
import type { UploadRequestOption } from 'rc-upload/lib/interface'
import OssUploader, { SignResult, ACCESS_TYPE, DEFAULT_APPNAME, BIZ_ID_TYPE } from "@to8to/oss-uploader"
import { notification } from 'antd'
import { postObject } from "./api";

const ossUploader = new OssUploader();

const getBase64 = (img: RcFile, callback: (url: string) => void) => {
  const reader = new FileReader();
  reader.addEventListener("load", () => callback(reader.result as string));
  reader.readAsDataURL(img);
};

const checkFormat = (file: RcFile) => {
  if (format.length) {
    const _fileFormat = file.name.split(".").pop().toLocaleLowerCase();
    const checked = format.some(
      item => item.toLocaleLowerCase() === _fileFormat,
    );
    if (!checked) {
      notification.error({
        message: '文件格式不正确',
        description: `${file.name}文件的格式不正确，请选择${this.format.join(
          "、",
        )}格式文件。`
      })
      return false;
    }
  }
  return true;
}

const checkMaxSize = (file: RcFile) => {
  if (maxSize) {
    if (file.size > maxSize * 1024) {
      notification.error({
        message: "文件超出制定大小",
        description: `文件${file.name}超过${
            maxSize > 1024
              ? maxSize / 1024 + "M"
              : maxSize + "KB"
          }大小的上传限制。`,
        });
      return false;
    }
  }
  return true;
}

const checkSize = (file: RcFile) => {

}

const beforeUpload = (file: RcFile) => {
  // 校验文件格式
  // 校验文件大小
  // 校验文件尺寸
  // if (
  //   !checkFormat(file) ||
  //   !checkMaxSize(file)
  //   // !(await checkSize(file))
  // ) {
  //   return Promise.reject(new Error(false));
  // }
  console.log('beforeUpload');
  // return false;
  // const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png";
  // if (!isJpgOrPng) {
  //   message.error("You can only upload JPG/PNG file!");
  // }
  // const isLt2M = file.size / 1024 / 1024 < 2;
  // if (!isLt2M) {
  //   message.error("Image must smaller than 2MB!");
  // }
  // return isJpgOrPng && isLt2M;
};



type TT8tUploadProps = {
  className: string;
};

const UploadButton: React.FC<{loading: boolean}> = (props) => (
  <div>
    {props.loading ? (
      <LoadingOutlined style={{ fontSize: "40px" }} />
    ) : (
      <PlusOutlined style={{ fontSize: "40px" }} />
    )}
  </div>
);

const T8tUplod: React.FC<TT8tUploadProps> = props => {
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


  const customRequest = (payload: UploadRequestOption) => {
    console.log('customRequest', payload);

    postObject({
      file: payload.file as File,
      accessType: ACCESS_TYPE.PUBLIC,
      customPath: 'digitalhuman',
      bizId: BIZ_ID_TYPE.TC,
    }) 
  }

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
        {imageUrl ? <img src={imageUrl} alt="avatar" style={{ width: "100%" }} /> : <UploadButton loading={loading}/>}
      </Upload>
    </>
  );
};

export default T8tUplod;
