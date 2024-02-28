import { Button, Input, InputNumber, Select, message } from "antd";
import React, { useEffect, useRef, useState } from "react";
import T8tUplod from "src/components/t8t-upload";
import { UploadResponse } from "src/components/t8t-upload/api";
import { DeleteOutlined } from "@ant-design/icons";
import styles from "../style.module.less";
import { classNames } from "src/utils/utils";
import { EOptionType, IOption, getOptions, getResult, submitTask } from "src/api/genImage";
import { useMount, useRequest } from "ahooks";
import PubSub from "pubsub-js";

const { TextArea } = Input;

interface PanelProps {
  type: "text" | "image";
}

const CustomizeOptionsSelect: React.FC<{
  value: string;
  placeholder: string;
  options: IOption[];
  onChange: (option: IOption) => void;
}> = ({ value, placeholder, options, onChange }) => {
  const [open, setOpen] = useState(false);

  const handleSelectDrawStyle = (option: IOption) => {
    setOpen(false);
    onChange(option);
  };

  const selectValue = options.find(item => item.propertyValue === value)?.propertyName;

  return (
    <Select
      value={selectValue}
      className={styles.select}
      popupClassName={styles.select__popup}
      placeholder={placeholder}
      open={open}
      onDropdownVisibleChange={visible => setOpen(visible)}
      dropdownRender={() => (
        <div className={styles.draw__styles}>
          {options.map(option => (
            <div
              key={option.propertyValue}
              className={classNames([
                styles.draw__styles__item,
                { [styles.selected]: option.propertyValue === value },
              ])}
              onClick={() => handleSelectDrawStyle(option)}
            >
              <img src={option.imgUrl} width={68} height={68} />
              <p>{option.propertyName}</p>
            </div>
          ))}
        </div>
      )}
    />
  );
};

const defaultParams = {
  inputImage: "",
  imageStyle: "01",
  imageStyleName: "现代",
  spaceStyle: "01",
  spaceStyleName: "客厅",
  imageSize: "1!109901!10990103!03",
  keyword: "",
  imageNum: 1,
};

const OperationArea: React.FC<PanelProps> = ({ type }) => {
  const [formData, setFormData] = useState(defaultParams);

  // 出图风格
  const [styleOptions, setStyleOptions] = useState<IOption[]>([]);
  // 空间类型
  const [spaceOptions, setSpaceOptions] = useState<IOption[]>([]);
  // 图片尺寸
  const [sizeOptions, setSizeOptions] = useState<IOption[]>([]);

  const [generating, setGenerating] = useState<boolean>(false);

  const generatingNum = useRef<number>(0);

  useMount(() => {
    getOptions().then(res => {
      res.forEach(item => {
        if (item.configType === EOptionType.STYLE) {
          setStyleOptions(item.options);
        } else if (item.configType === EOptionType.SPACE) {
          setSpaceOptions(item.options);
        } else if (item.configType === EOptionType.SIZE) {
          setSizeOptions(item.options);
        }
      });
    });
  });

  useEffect(() => {
    setFormData(defaultParams);
  }, [type]);

  const handleUploadSuccess = async (result: UploadResponse["result"]) => {
    handleChangeFormData(result.url, "inputImage");
  };

  const handleDelete = (evt: React.SyntheticEvent) => {
    evt.stopPropagation();
    handleChangeFormData("", "inputImage");
  };

  const { run, cancel } = useRequest(getResult, {
    pollingInterval: 3000,
    manual: true,
    onSuccess(res) {
      if (!res) return;
      if (res.progress === 100) {
        setGenerating(false);
        cancel();
        generatingNum.current = 0;
        PubSub.publish("imageGenerate", {
          ...res,
          stage: "generated",
        });
      } else {
        PubSub.publish("imageGenerate", {
          progress: res.progress,
          resultImgUrlList: Array.from({ length: generatingNum.current }, () => ""),
          stage: "generating",
        });
      }
    },
  });

  const handleGenerate = () => {
    if (generateBtnDisabled()) {
      message.info(type === "image" ? "请上传底图" : "请输入描述语");
      return;
    }
    generatingNum.current = formData.imageNum;
    submitTask(formData).then(taskId => {
      if (taskId) {
        run(taskId);
        setGenerating(true);
        PubSub.publish("imageGenerate", {
          progress: 0,
          resultImgUrlList: Array.from({ length: generatingNum.current }, () => ""),
          stage: "generating",
        });
      }
    });
  };

  const uploadPlaceholder = (
    <div>
      <i className={styles.icon__add}></i>
      <p className="text-[#999999] mt-3 mb-4">拖拽图片到这里，或点击上传</p>
      <Button type="primary">上传图片</Button>
    </div>
  );

  const handleChangeFormData = (value: any, prop: keyof typeof formData) => {
    setFormData(prev => {
      const state = { ...prev };
      if (prop === "imageStyle") {
        state.imageStyle = value.propertyValue;
        state.imageStyleName = value.propertyName;
      } else if (prop === "spaceStyle") {
        state.spaceStyle = value.propertyValue;
        state.spaceStyleName = value.propertyName;
      } else {
        (state[prop] as any) = value;
      }
      return state;
    });
  };

  const generateBtnDisabled = () =>
    (type === "image" && !formData.inputImage) ||
    (type === "text" && formData.keyword.length === 0);

  return (
    <>
      <div className="text-[#666666] text-[14px] mb-[16px]">
        {type === "image"
          ? "上传白模/草模/线稿等底图，即刻获取更多…"
          : "描述以短句、短语为佳，建议包含对内容主体的修饰词"}
      </div>
      {type === "image" ? (
        <T8tUplod
          className={styles.upload}
          onUploadSuccess={handleUploadSuccess}
          format={["png", "jpg", "jpeg"]}
        >
          {formData.inputImage ? (
            <div className={styles.input__image}>
              <img src={formData.inputImage} />
              <div className={styles.mask}>
                <DeleteOutlined className={styles.icon__delete} onClick={handleDelete} />
                <Button type="default">重新上传</Button>
              </div>
            </div>
          ) : (
            uploadPlaceholder
          )}
        </T8tUplod>
      ) : (
        <TextArea
          value={formData.keyword}
          style={{ marginBottom: "30px" }}
          placeholder="描述以短句、短语为佳，建议包含对内容主体的修饰词"
          autoSize={{ minRows: 6, maxRows: 6 }}
          onChange={evt => handleChangeFormData(evt.target.value, "keyword")}
        />
      )}

      <div className={styles.options__item}>
        <span className={styles.label}>出图风格</span>
        <CustomizeOptionsSelect
          value={formData.imageStyle}
          placeholder="请选择出图风格"
          options={styleOptions}
          onChange={option => handleChangeFormData(option, "imageStyle")}
        />
      </div>
      <div className={styles.options__item}>
        <span className={styles.label}>空间类型</span>
        <CustomizeOptionsSelect
          value={formData.spaceStyle}
          placeholder="请选择空间类型"
          options={spaceOptions}
          onChange={option => handleChangeFormData(option, "spaceStyle")}
        />
      </div>
      <div className={styles.options__item}>
        <span className={styles.label}>图片尺寸</span>
        <Select
          value={formData.imageSize}
          className={styles.select}
          popupClassName={styles.select__popup}
          placeholder="请选择图片尺寸"
          options={sizeOptions.map(option => ({
            label: option.propertyName,
            value: option.propertyValue,
          }))}
          onChange={value => handleChangeFormData(value, "imageSize")}
        />
      </div>
      {type === "image" && (
        <div className={styles.options__item}>
          <span className={styles.label}>关键词</span>
          <Input
            size={"large"}
            value={formData.keyword}
            onChange={evt => handleChangeFormData(evt.target.value, "keyword")}
          />
        </div>
      )}
      <div className={styles.options__item} style={{ marginTop: "auto" }}>
        <span className={styles.label}>生成张数</span>
        <InputNumber
          size={"large"}
          min={1}
          max={4}
          value={formData.imageNum}
          onChange={value => handleChangeFormData(value, "imageNum")}
        />
      </div>
      <Button
        type="primary"
        block
        className={classNames(styles.generate__btn, { [styles.disabled]: generateBtnDisabled() })}
        loading={generating}
        onClick={handleGenerate}
        style={{ borderRadius: "8px" }}
      >
        {generating ? "生成中" : "立即生成"}
      </Button>
    </>
  );
};

const Panel: React.FC<PanelProps> = ({ type }) => {
  return (
    <>
      <div className="font-bold text-[20px]">操作区</div>
      <div className={styles.operation__area}>
        <OperationArea type={type} />
      </div>
    </>
  );
};

export default Panel;
