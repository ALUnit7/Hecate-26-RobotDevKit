/**
 * Backend (Rust) message translation.
 *
 * The Tauri side emits user-facing text that cannot be keyed with I18nKeys:
 *   - parameter descriptions  → get_param_table() `desc`  (keyed by stable `name`)
 *   - error strings           → invoke() rejections, "serial-error" / "udp-error"
 *   - fault bit names         → decode_faults()
 *
 * Everything here falls back to the raw backend string, so an unknown or newly
 * added message degrades to English instead of showing a missing-key token.
 */
import type { Lang } from "./index";
import { zh } from "./zh";
import { en } from "./en";

const DICTS: Record<Lang, Record<string, string>> = {
  zh: zh as unknown as Record<string, string>,
  en: en as unknown as Record<string, string>,
};

function lookup(lang: Lang, key: string): string | undefined {
  return DICTS[lang][key];
}

// ── Parameter descriptions ─────────────────────────────────────────────────

/**
 * Translate a motor parameter description.
 *
 * @param name      stable param name from ParamDef (e.g. "run_mode")
 * @param fallback  the English `desc` from the backend
 */
export function translateParamDesc(
  lang: Lang,
  name: string,
  fallback: string
): string {
  return lookup(lang, `param.${name}.desc`) ?? fallback;
}

// ── Error messages ─────────────────────────────────────────────────────────

// Only the static half of a message is translatable; OS / std error detail is
// passed through verbatim (it is already localized by the OS, or not at all).
const ERROR_RULES: [RegExp, string][] = [
  [/^Failed to bind UDP socket on (.*?): ([\s\S]*)$/, "UDP 套接字绑定失败（$1）：$2"],
  [/^Failed to open (.*?): ([\s\S]*)$/, "打开 $1 失败：$2"],
  [/^Failed to connect to (.*?): ([\s\S]*)$/, "连接 $1 失败：$2"],
  [/^Failed to clone socket: ([\s\S]*)$/, "复制套接字失败：$1"],
  [/^Failed to create file: ([\s\S]*)$/, "创建文件失败：$1"],
  [/^UDP batch send failed: ([\s\S]*)$/, "UDP 批量发送失败：$1"],
  [/^UDP send failed: ([\s\S]*)$/, "UDP 发送失败：$1"],
  [/^Batch too large \(max 650 bytes \/ 50 frames\)$/, "批量过大（最多 650 字节 / 50 帧）"],
  [/^Each CAN frame must have exactly 8 data bytes$/, "每个 CAN 帧必须恰好 8 个数据字节"],
  [/^Unknown param type: ([\s\S]*)$/, "未知参数类型：$1"],
  [/^Invalid hex: ([\s\S]*)$/, "十六进制格式错误：$1"],
  [/^Need exactly 13 bytes, got (.*)$/, "需要恰好 13 字节，实际 $1"],
  [/^Send failed: ([\s\S]*)$/, "发送失败：$1"],
  [/^Already recording$/, "已在录制中"],
  [/^Cannot resolve app data dir: ([\s\S]*)$/, "无法解析应用数据目录：$1"],
  [/^Cannot create app data dir: ([\s\S]*)$/, "无法创建应用数据目录：$1"],
  [/^Cannot create recording file: ([\s\S]*)$/, "无法创建录制文件：$1"],
  [/^Write failed: ([\s\S]*)$/, "写入失败：$1"],
  [/^Read failed: ([\s\S]*)$/, "读取失败：$1"],
  [/^Parse failed: ([\s\S]*)$/, "解析失败：$1"],
  [/^Serialize failed: ([\s\S]*)$/, "序列化失败：$1"],
  [/^Flush failed: ([\s\S]*)$/, "刷新失败：$1"],
  [/^MIT loop already running$/, "MIT 循环已在运行"],
  [/^MIT loop send error: ([\s\S]*)$/, "MIT 循环发送错误：$1"],
];

/** Translate a backend error; English mode returns it untouched. */
export function translateError(lang: Lang, err: unknown): string {
  const message =
    typeof err === "string" ? err : err instanceof Error ? err.message : String(err);
  if (lang === "en") return message;
  for (const [pattern, chinese] of ERROR_RULES) {
    if (pattern.test(message)) return message.replace(pattern, chinese);
  }
  return message;
}

// ── Fault bit names ────────────────────────────────────────────────────────

// Keys are the exact strings produced by motor_protocol.rs decode_faults().
const FAULT_KEYS: Record<string, string> = {
  "Over-temperature (>145°C)": "fault.overTemp",
  "Driver chip fault": "fault.driverChip",
  "Under-voltage (<12V)": "fault.underVoltage",
  "Over-voltage (>60V)": "fault.overVoltage",
  "Phase B overcurrent": "fault.phaseB",
  "Phase C overcurrent": "fault.phaseC",
  "Encoder not calibrated": "fault.encoder",
  "Hardware identification fault": "fault.hwId",
  "Position init fault": "fault.posInit",
  "Stall overload protection": "fault.stall",
  "Phase A overcurrent": "fault.phaseA",
};

/** Translate a fault bit name, falling back to the raw backend string. */
export function translateFault(lang: Lang, name: string): string {
  const key = FAULT_KEYS[name];
  return key ? lookup(lang, key) ?? name : name;
}
