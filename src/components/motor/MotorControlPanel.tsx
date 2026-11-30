import { useState, useCallback, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useMotorStore } from "../../stores/motor-store";
import type { MotorMode } from "../../types/motor";
import { useI18n } from "../../i18n";
import { translateError } from "../../i18n/backend";
import type { I18nKeys } from "../../i18n/zh";

const MODE_LABELS: Record<MotorMode, I18nKeys> = {
  0: "motor.control.mode.mit",
  1: "motor.control.mode.position",
  2: "motor.control.mode.speed",
};

const FREQ_OPTIONS = [50, 100, 200, 500, 1000];

export function MotorControlPanel() {
  const { t, lang } = useI18n();
  const connected = useMotorStore((s) => s.connected);
  const activeMotorId = useMotorStore((s) => s.activeMotorId);
  const discoveredMotors = useMotorStore((s) => s.discoveredMotors);
  const mitLoopRunning = useMotorStore((s) => s.mitLoopRunning);
  const mitLoopFrequency = useMotorStore((s) => s.mitLoopFrequency);
  const setMitLoopRunning = useMotorStore((s) => s.setMitLoopRunning);
  const setMitLoopFrequency = useMotorStore((s) => s.setMitLoopFrequency);
  const [mode, setMode] = useState<MotorMode>(0);
  const [error, setError] = useState("");
  const [protocol, setProtocol] = useState<"mit" | "private">("private");

  // MIT params
  const [position, setPosition] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [kp, setKp] = useState(0);
  const [kd, setKd] = useState(0.5);
  const [torque, setTorque] = useState(0);

  // Position mode
  const [targetPos, setTargetPos] = useState(0);
  const [maxSpeed, setMaxSpeed] = useState(2);

  // Speed mode
  const [targetSpeed, setTargetSpeed] = useState(0);
  const [currentLimit, setCurrentLimit] = useState(2);

  const motorId = activeMotorId ?? 127;

  const call = async (fn: string, args?: Record<string, unknown>) => {
    setError("");
    try {
      await invoke(fn, { motorId, ...args });
    } catch (e) {
      setError(String(e));
    }
  };

  const handleSetMode = async (m: MotorMode) => {
    await call("motor_set_mode", { mode: m });
    setMode(m);
  };

  const allMotorIds = discoveredMotors.map((m) => m.id);
  const hasMultiple = discoveredMotors.length > 1;

  const callAll = async (fn: string, args?: Record<string, unknown>) => {
    setError("");
    try {
      await invoke(fn, { motorIds: allMotorIds, ...args });
    } catch (e) {
      setError(String(e));
    }
  };

  // Update MIT loop params when sliders change during loop
  const updateLoopParams = useCallback(async (pos: number, vel: number, kpVal: number, kdVal: number, torq: number) => {
    if (!mitLoopRunning) return;
    try {
      await invoke("udp_mit_loop_update", { position: pos, velocity: vel, kp: kpVal, kd: kdVal, torque: torq });
    } catch {
      // ignore errors during real-time updates
    }
  }, [mitLoopRunning]);

  // Send loop param updates when sliders change during loop
  useEffect(() => {
    if (mitLoopRunning) {
      updateLoopParams(position, velocity, kp, kd, torque);
    }
  }, [position, velocity, kp, kd, torque, mitLoopRunning, updateLoopParams]);

  const handleStartLoop = async () => {
    setError("");
    try {
      await invoke("udp_mit_loop_start", { motorId, frequency: mitLoopFrequency });
      setMitLoopRunning(true);
    } catch (e) {
      setError(String(e));
    }
  };

  const handleStopLoop = async () => {
    setError("");
    try {
      await invoke("udp_mit_loop_stop");
      setMitLoopRunning(false);
    } catch (e) {
      setError(String(e));
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto p-3 text-xs">
      {/* Active motor indicator */}
      {activeMotorId != null && (
        <div className="text-[10px] text-zinc-500 mb-2">
          {t("motor.control.target")}: <span className="text-emerald-400 font-mono">Motor ID={activeMotorId}</span>
        </div>
      )}

      {/* Protocol selector */}
      <div className="flex mb-2 rounded bg-zinc-800 p-0.5">
        <button
          className={`flex-1 py-1 rounded text-[10px] font-medium transition-colors ${
            protocol === "private"
              ? "bg-amber-600 text-white"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
          onClick={() => setProtocol("private")}
        >
          {t("motor.control.protocol.private")}
        </button>
        <button
          className={`flex-1 py-1 rounded text-[10px] font-medium transition-colors ${
            protocol === "mit"
              ? "bg-blue-600 text-white"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
          onClick={() => setProtocol("mit")}
        >
          {t("motor.control.protocol.mit")}
        </button>
      </div>

      {/* Action buttons */}
      <div className="flex gap-1.5 mb-1">
        <button
          className="flex-1 py-1.5 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 font-medium disabled:opacity-40"
          disabled={!connected}
          onClick={() =>
            protocol === "private"
              ? call("priv_enable")
              : call("motor_enable")
          }
        >
          {t("motor.control.enable")}
        </button>
        <button
          className="flex-1 py-1.5 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 font-medium disabled:opacity-40"
          disabled={!connected}
          onClick={() =>
            protocol === "private"
              ? call("priv_stop", { clearFault: false })
              : call("motor_stop")
          }
        >
          {t("motor.control.stop")}
        </button>
        <button
          className="flex-1 py-1.5 rounded bg-zinc-700/50 text-zinc-300 hover:bg-zinc-600/50 font-medium disabled:opacity-40"
          disabled={!connected}
          onClick={() =>
            protocol === "private"
              ? call("priv_set_zero")
              : call("motor_set_zero")
          }
        >
          {t("motor.control.setZero")}
        </button>
      </div>

      {/* Batch action buttons (visible when multiple motors discovered) */}
      {hasMultiple && (
        <div className="flex gap-1.5 mb-3">
          <button
            className="flex-1 py-1 rounded bg-emerald-500/10 text-emerald-500/70 hover:bg-emerald-500/20 text-[10px] font-medium disabled:opacity-40"
            disabled={!connected}
            onClick={() => callAll("motor_enable_all")}
          >
            {t("motor.control.enableAll")}
          </button>
          <button
            className="flex-1 py-1 rounded bg-red-500/10 text-red-500/70 hover:bg-red-500/20 text-[10px] font-medium disabled:opacity-40"
            disabled={!connected}
            onClick={() => callAll("motor_stop_all")}
          >
            {t("motor.control.stopAll")}
          </button>
          <button
            className="flex-1 py-1 rounded bg-zinc-700/30 text-zinc-500 hover:bg-zinc-700/50 text-[10px] font-medium disabled:opacity-40"
            disabled={!connected}
            onClick={() => callAll("motor_set_zero_all")}
          >
            {t("motor.control.zeroAll")}
          </button>
        </div>
      )}
      {!hasMultiple && <div className="mb-2" />}

      {/* Fault buttons */}
      <div className="flex gap-1.5 mb-3">
        <button
          className="flex-1 py-1 rounded bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 disabled:opacity-40"
          disabled={!connected}
          onClick={() =>
            protocol === "private"
              ? call("priv_stop", { clearFault: true })
              : call("motor_clear_fault")
          }
        >
          {t("motor.control.clearFault")}
        </button>
        <button
          className="flex-1 py-1 rounded bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 disabled:opacity-40"
          disabled={!connected}
          onClick={() =>
            protocol === "private"
              ? call("priv_fault_feedback")
              : call("motor_read_fault")
          }
        >
          {t("motor.control.readFault")}
        </button>
        {hasMultiple && (
          <button
            className="flex-1 py-1 rounded bg-zinc-800/50 text-zinc-500 hover:bg-zinc-700 hover:text-zinc-300 text-[10px] disabled:opacity-40"
            disabled={!connected}
            onClick={() => callAll("motor_clear_fault_all")}
          >
            {t("motor.control.clearAll")}
          </button>
        )}
      </div>

      {/* Mode selector (MIT only) */}
      {protocol === "mit" && (
        <div className="mb-3">
          <div className="flex rounded bg-zinc-800 p-0.5">
            {([0, 1, 2] as MotorMode[]).map((m) => (
              <button
                key={m}
                className={`flex-1 py-1 rounded text-[10px] font-medium transition-colors ${
                  mode === m
                    ? "bg-zinc-600 text-zinc-100"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
                disabled={!connected}
                onClick={() => handleSetMode(m)}
              >
                {t(MODE_LABELS[m])}
              </button>
            ))}
          </div>
          {hasMultiple && (
            <button
              className="w-full mt-1 py-0.5 rounded bg-zinc-800/50 text-zinc-500 hover:bg-zinc-700 hover:text-zinc-300 text-[10px] disabled:opacity-40"
              disabled={!connected}
              onClick={() => callAll("motor_set_mode_all", { mode })}
            >
              {t("motor.control.setModeAll", { mode: t(MODE_LABELS[mode]) })}
            </button>
          )}
        </div>
      )}

      {/* MIT mode-specific controls */}
      {protocol === "mit" && mode === 0 && (
        <div className="space-y-2">
          <ParamSlider label={t("motor.control.param.position")} unit="rad" value={position} onChange={setPosition} min={-12.57} max={12.57} step={0.01} />
          <ParamSlider label={t("motor.control.param.velocity")} unit="rad/s" value={velocity} onChange={setVelocity} min={-33} max={33} step={0.1} />
          <ParamSlider label={t("motor.control.param.kp")} unit="" value={kp} onChange={setKp} min={0} max={500} step={0.5} />
          <ParamSlider label={t("motor.control.param.kd")} unit="" value={kd} onChange={setKd} min={0} max={5} step={0.01} />
          <ParamSlider label={t("motor.control.param.torque")} unit="N.m" value={torque} onChange={setTorque} min={-14} max={14} step={0.01} />

          {/* Single-shot send (hidden during loop) */}
          {!mitLoopRunning && (
            <button
              className="w-full py-1.5 rounded bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 font-medium disabled:opacity-40 mt-2"
              disabled={!connected}
              onClick={() =>
                call("motor_mit_control", { position, velocity, kp, kd, torque })
              }
            >
              {t("motor.control.sendMit")}
            </button>
          )}

          {/* MIT Loop controls */}
          <div className="mt-3 pt-2 border-t border-zinc-800">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-zinc-500 text-[10px]">{t("motor.control.loopFreq")}</span>
              <select
                className="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-200 text-[10px] focus:outline-none"
                value={mitLoopFrequency}
                onChange={(e) => setMitLoopFrequency(parseInt(e.target.value))}
                disabled={mitLoopRunning}
              >
                {FREQ_OPTIONS.map((f) => (
                  <option key={f} value={f}>{f} Hz</option>
                ))}
              </select>
              {mitLoopRunning && (
                <span className="text-[10px] text-emerald-400 animate-pulse">{t("motor.control.loopRunning")}</span>
              )}
            </div>
            {!mitLoopRunning ? (
              <button
                className="w-full py-1.5 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 font-medium disabled:opacity-40"
                disabled={!connected}
                onClick={handleStartLoop}
              >
                {t("motor.control.startLoop")}
              </button>
            ) : (
              <button
                className="w-full py-1.5 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 font-medium"
                onClick={handleStopLoop}
              >
                {t("motor.control.stopLoop")}
              </button>
            )}
          </div>
        </div>
      )}

      {protocol === "mit" && mode === 1 && (
        <div className="space-y-2">
          <ParamSlider label={t("motor.control.param.targetPos")} unit="rad" value={targetPos} onChange={setTargetPos} min={-12.57} max={12.57} step={0.01} />
          <ParamSlider label={t("motor.control.param.maxSpeed")} unit="rad/s" value={maxSpeed} onChange={setMaxSpeed} min={0} max={33} step={0.1} />
          <button
            className="w-full py-1.5 rounded bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 font-medium disabled:opacity-40 mt-2"
            disabled={!connected}
            onClick={() =>
              call("motor_position_control", {
                targetPosition: targetPos,
                maxSpeed,
              })
            }
          >
            {t("motor.control.sendPosition")}
          </button>
        </div>
      )}

      {protocol === "mit" && mode === 2 && (
        <div className="space-y-2">
          <ParamSlider label={t("motor.control.param.speed")} unit="rad/s" value={targetSpeed} onChange={setTargetSpeed} min={-33} max={33} step={0.1} />
          <ParamSlider label={t("motor.control.param.currentLimit")} unit="A" value={currentLimit} onChange={setCurrentLimit} min={0} max={15.5} step={0.1} />
          <button
            className="w-full py-1.5 rounded bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 font-medium disabled:opacity-40 mt-2"
            disabled={!connected}
            onClick={() =>
              call("motor_speed_control", { targetSpeed, currentLimit })
            }
          >
            {t("motor.control.sendSpeed")}
          </button>
        </div>
      )}

      {/* Private protocol hint */}
      {protocol === "private" && (
        <div className="text-[10px] text-zinc-500 bg-zinc-800/50 rounded p-2 mt-1">
          <p className="text-amber-400 font-medium mb-1">{t("motor.control.privateHint.title")}</p>
          <p>{t("motor.control.privateHint.body")}</p>
          <p className="mt-1">{t("motor.control.privateHint.mitNote")}</p>
        </div>
      )}

      {/* Error display */}
      {error && (
        <p className="mt-2 text-red-400 text-[10px] break-all">{translateError(lang, error)}</p>
      )}
    </div>
  );
}

// ── Reusable parameter slider ───────────────────────────────────────

function ParamSlider({
  label,
  unit,
  value,
  onChange,
  min,
  max,
  step,
}: {
  label: string;
  unit: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
}) {
  return (
    <div>
      <div className="flex justify-between mb-0.5">
        <span className="text-zinc-400">
          {label} {unit && <span className="text-zinc-600">({unit})</span>}
        </span>
        <input
          type="number"
          className="w-20 px-1 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-200 text-right text-[10px] focus:outline-none focus:border-zinc-500"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          min={min}
          max={max}
          step={step}
        />
      </div>
      <input
        type="range"
        className="w-full h-1 accent-blue-500"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        min={min}
        max={max}
        step={step}
      />
    </div>
  );
}
