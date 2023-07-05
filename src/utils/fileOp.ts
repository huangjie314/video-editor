import FileSaver from "file-saver";

export function getDataByFileUrl(
  url: string,
  responseType?: Window["XMLHttpRequestResponseType"],
): Promise<string | Blob> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("get", url, true);
    xhr.responseType = typeof responseType === "undefined" ? "blob" : responseType;
    xhr.onload = () => {
      if (xhr.status === 200) {
        resolve(xhr.response);
      }
    };
    xhr.onerror = reject;
    xhr.send();
  });
}

export function download(url: string, filename: string) {
  getDataByFileUrl(url)
    .then(blob => {
      FileSaver.saveAs(blob, filename);
    })
    .catch(err => {
      console.error("download", err);
    });
}
