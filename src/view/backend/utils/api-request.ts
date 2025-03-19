import http from "utils/http";
import PollingTask from "utils/PollingTask";

interface IExecuteParams {
  data: Record<string, any>; // 任务参数
  checkJobData?: () => object; // 查询任务结果参数
  success: (content: string) => void; // 成功回调
  fail?: (error: Error) => void; // 失败回调
  complete?: () => void; // 完成回调，无论成功失败都会调用此回调函数
  pushTaskURL?: string; // 推送任务接口地址，默认 vms/ad/material/video/script/gpt/task
  checkResultURL?: string; // 检查任务结果接口地址，默认 vms/ad/material/video/script/gpt/result
}
export const executeMaterialTask = ({ data, checkJobData, success, fail, complete }: IExecuteParams) => {
  const pollingTask = new PollingTask({
    submitJob: async () => {
      const res = await http.post("vms/human/template/material/submitJob", data);
      if (res.status === 200) {
        return { jobId: res.result, jobType: data.jobType };
      } else {
        pollingTask.running = false;
        fail && fail(new Error("SubmitJob failed"));
        complete && complete();
      }
    },
    checkJob: async (submitJobResponse: any) => {
      if (typeof checkJobData === "function") {
        const additionalParams = await checkJobData();
        Object.assign(submitJobResponse, additionalParams);
      }
      const data = await http.post("vms/human/template/material/getJobResult", submitJobResponse);
      if (data.status !== 200) {
        pollingTask.running = false;
        fail && fail(new Error("Failed to get material task result with status: " + data.status));
        complete && complete();
        return PollingTask.TASK_EXECUTE_ENUM.FAIL;
      }

      const { result } = data;
      if (!result) {
        pollingTask.running = false;
        fail && fail(new Error("No result found for the material task"));
        complete && complete();
        return PollingTask.TASK_EXECUTE_ENUM.FAIL;
      }

      if (result.queryStatus === PollingTask.TASK_EXECUTE_ENUM.SUCCESS) {
        pollingTask.running = false;
        success(result);
        complete && complete();
        return PollingTask.TASK_EXECUTE_ENUM.SUCCESS;
      }

      if (result.queryStatus === PollingTask.TASK_EXECUTE_ENUM.FAIL) {
        pollingTask.running = false;
        fail && fail(new Error("Material task failed with query status: " + result.queryStatus));
        complete && complete();
        return PollingTask.TASK_EXECUTE_ENUM.FAIL;
      }

      return PollingTask.TASK_EXECUTE_ENUM.PENDING;
    },

    cancelJob: () => {},
  });

  pollingTask.start().catch((error: any) => {
    fail && fail(error);
    complete && complete();
  });

  return {
    running: () => pollingTask.running,
    cancel: () => {
      pollingTask.cancel();
    },
  };
};
