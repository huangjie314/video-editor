class PollingTask {
  static TASK_EXECUTE_ENUM = { PENDING: 0, SUCCESS: 1, FAIL: 2, CANCEL: 3 };

  constructor({ submitJob, checkJob, cancelJob, interval = 5000 }) {
    this.type = "polling";
    this.timer = null;
    this.running = false;
    this.submitJob = submitJob;
    this.checkJob = checkJob;
    this.cancelJob = cancelJob;
    this.interval = interval;
  }

  async start() {
    try {
      this.running = true;
      const submitResponse = await this.submitJob();
      if (submitResponse) {
        await this.pollingExecute(() => this.checkJob(submitResponse));
      } else {
        console.log("No jobs to submit");
        this.running = false;
      }
    } catch (error) {
      console.error("Error during task start:", error);
      this.running = false;
      throw error;
    }
  }

  pollingExecute(executor) {
    return new Promise((resolve, reject) => {
      const poll = () => {
        executor()
          .then(status => {
            if (status === PollingTask.TASK_EXECUTE_ENUM.SUCCESS) {
              this.running = false;
              resolve(true);
            } else if (status === PollingTask.TASK_EXECUTE_ENUM.FAIL) {
              this.running = false;
              reject(new Error("Task execute fail"));
            } else {
              this.timer = setTimeout(poll, this.interval);
            }
          })
          .catch(error => {
            console.error("Error during polling execution:", error);
            this.running = false;
            reject(error);
          });
      };

      poll();
    });
  }

  cancel() {
    this.timer && clearTimeout(this.timer);
    this.running = false;
    if (typeof this.cancelJob === "function") {
      this.cancelJob();
    }
  }
}

export default PollingTask;
