export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

type ShareTarget = { share?: Navigator["share"]; clipboard?: Pick<Clipboard, "writeText"> };

/** Opens the phone's share menu, or copies the text when there isn't one or it doesn't work. */
export async function shareOrCopy(text: string, target: ShareTarget = navigator): Promise<ShareOutcome> {
  if (target.share) {
    try {
      await target.share({ text });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    }
  }
  try {
    // Missing on pages not served over HTTPS.
    if (!target.clipboard) return "failed";
    await target.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
