import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { defaultRateType, defaultSpeedType } from "src/config/playerInfo";
import { IRateType, ISpeedType } from "src/types/playerInfo";
import {
  EMaterialType,
  IBackground,
  IBackgroundMusic,
  IDigitalMan,
  IDigitalManVoice,
  IMaterialKeyValue,
  TMateirals,
} from "src/types/materialType";
// import { RootState } from ".."
import { enableMapSet } from "immer";
import { analyzeData } from "src/view/video/playerDataManage";
enableMapSet();

// Define a type for the slice state
interface PlayerState {
  draftId: number;
  isEdit: boolean;
  currentFrame: number;
  totleFrame: number;
  rate: IRateType;
  speed: ISpeedType;
  isPause: boolean;
  materialMap: Map<EMaterialType, Array<TMateirals>>;
  finishedVideoUrl: string;
  selectMaterial: IMaterialKeyValue | null;
}

// Define the initial state using that type
const initialState: PlayerState = {
  draftId: 0,
  isEdit: true,
  currentFrame: 0,
  totleFrame: 90,
  rate: defaultRateType,
  speed: defaultSpeedType,
  isPause: true,
  materialMap: new Map(),
  finishedVideoUrl: "",
  selectMaterial: null,
};

const setMapByMaterial = (state: PlayerState, material: IMaterialKeyValue) => {
  state.finishedVideoUrl = "";
  // state.selectMaterial = material;
  const tempMaterialMap: Map<EMaterialType, TMateirals[]> = new Map(state.materialMap);
  // TODO: 后台如果一个类型有多条数据，这里需要拓展
  tempMaterialMap.set(material.type, [material.value]);
  state.materialMap = tempMaterialMap;
};

export const slice = createSlice({
  name: "player",
  initialState,
  reducers: {
    setDraftId: (state, action: PayloadAction<number>) => {
      state.draftId = action.payload;
    },
    setIsEdit: (state, action: PayloadAction<boolean>) => {
      state.isEdit = action.payload;
    },
    setCurrentFrame: (state, action: PayloadAction<number>) => {
      state.currentFrame = action.payload;
    },
    setRate: (state, action: PayloadAction<IRateType>) => {
      state.rate = action.payload;
    },
    setSpeed: (state, action: PayloadAction<ISpeedType>) => {
      state.speed = action.payload;
    },
    setIsPause: (state, action: PayloadAction<boolean>) => {
      state.isPause = action.payload;
    },
    setTotleFrame: (state, action: PayloadAction<number>) => {
      state.totleFrame = action.payload;
    },
    addMaterial: (state, action: PayloadAction<IMaterialKeyValue>) => {
      setMapByMaterial(state, {
        type: action.payload.type,
        value: action.payload.value,
      });
    },
    setSelectMaterial: (state, action: PayloadAction<IMaterialKeyValue>) => {
      state.selectMaterial = action.payload;
      // setMapByMaterial(state, {
      //   type: action.payload.type,
      //   value: action.payload.value,
      // });
    },
    setMaterialMap: (state, action: PayloadAction<Map<EMaterialType, Array<TMateirals>>>) => {
      state.finishedVideoUrl = "";
      state.materialMap = action.payload;
    },
    setFinishedVideoUrl: (state, action: PayloadAction<string>) => {
      state.finishedVideoUrl = action.payload;
    },
    setBackgoundMaterial: (state, action: PayloadAction<IBackground>) => {
      const backgroundMaterial = {
        type: EMaterialType.BACKGROUND,
        value: action.payload,
      };
      state.selectMaterial = backgroundMaterial;
      console.log("backgroundMaterial:", backgroundMaterial);
      setMapByMaterial(state, backgroundMaterial);
    },
    setBackgoundMusic: (state, action: PayloadAction<IBackgroundMusic>) => {
      setMapByMaterial(state, {
        type: EMaterialType.BACKGROUNDMUSIC,
        value: action.payload,
      });
    },
    playFinishedVideo: (state, action: PayloadAction<string>) => {
      state.finishedVideoUrl = action.payload;
    },
    recoverEditer: state => {
      state.finishedVideoUrl = "";
    },
    setDraft: (state, action: PayloadAction<any>) => {
      let materialMap = {} as Map<EMaterialType, Array<TMateirals>>;
      materialMap = analyzeData(action.payload);
      state.materialMap = materialMap;
    },
    setDigitalMan: (state, action: PayloadAction<IDigitalMan>) => {
      const digitalManMaterial = {
        type: EMaterialType.DIGITALMAN,
        value: action.payload,
      };
      state.selectMaterial = digitalManMaterial;
      setMapByMaterial(state, digitalManMaterial);
    },
    setDigitalManVoice: (state, action: PayloadAction<IDigitalManVoice>) => {
      setMapByMaterial(state, {
        type: EMaterialType.DIGITALMAN,
        value: action.payload,
      });
    },
  },
});

export const {
  setIsEdit,
  setCurrentFrame,
  setRate,
  setSpeed,
  setIsPause,
  setTotleFrame,
  setSelectMaterial,
  setMaterialMap,
  setFinishedVideoUrl,
  setBackgoundMaterial, // 设置背景图
  setBackgoundMusic, // 设置背景音乐
  playFinishedVideo, // 播放成品视频，传入url
  recoverEditer, // 从成品视频播放回到编辑状态
  setDraft, // 编辑草稿
  setDigitalMan, // 添加或者替换数字人
  setDigitalManVoice, // 添加或者替换数字人音频
} = slice.actions;
// export const selectRate = (state: RootState) => state.player.rate
// export const selectSpeed = (state: RootState) => state.player.speed

export default slice.reducer;
