import { useEffect, useRef } from "react";

function useAutoRefresh(
  callback,
  interval = 5000,
  enabled = true
) {
  const callbackRef = useRef(callback);
  const runningRef = useRef(false);

  // Keep the latest callback

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // Automatic background refresh

  useEffect(() => {
    if (!enabled) return;

    const refresh = async () => {
      // Prevent overlapping requests
      if (runningRef.current) return;

      // Skip refresh when browser tab is hidden
      if (document.hidden) return;

      runningRef.current = true;

      try {
        await callbackRef.current();
      } catch (error) {
        console.error("Auto refresh failed:", error.message);
      } finally {
        runningRef.current = false;
      }
    };

    // Refresh every 5 seconds

    const intervalId = setInterval(refresh, interval);

    // Refresh when user returns to the tab

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        refresh();
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    // Cleanup

    return () => {
      clearInterval(intervalId);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [interval, enabled]);
}

export default useAutoRefresh;