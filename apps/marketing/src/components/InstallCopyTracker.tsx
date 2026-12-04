"use client";

import { useEffect } from "react";
import { detectPackageManager, getPageLocation, trackCopyInstallCommand } from "@/lib/analytics";

/**
 * Most visitors copy an install command by selecting the text and pressing Ctrl/Cmd+C, which
 * no copy button ever sees. One delegated `copy` listener catches that case and sends the same
 * `copy_install_command` event as the copy buttons. Copy buttons use clipboard.writeText,
 * which does not fire a `copy` event, so nothing is counted twice.
 */
export default function InstallCopyTracker() {
  useEffect(() => {
    const handle = () => {
      const text = window.getSelection()?.toString() ?? "";
      if (!text || text.length > 400) return;
      const packageManager = detectPackageManager(text);
      if (!packageManager) return;
      trackCopyInstallCommand({
        package_manager: packageManager,
        code_preview: text.trim(),
        location: `${getPageLocation()}#selection`,
      });
    };
    document.addEventListener("copy", handle);
    return () => document.removeEventListener("copy", handle);
  }, []);

  return null;
}
