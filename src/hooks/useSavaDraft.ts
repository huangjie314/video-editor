import { useEffect } from "react";

export default function useSaveDraft() {
  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return document.removeEventListener("keydown", handleKeyDown);
  }, []);
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "s" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      // 请求保存草稿接口
      console.log("should save code");
    }
  };
}
