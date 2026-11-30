# Changelog

All notable changes to Hecate-26 RobotDevKit will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.1] - 2026-11-30

### Added
- **后端文案本地化** — i18n 此前只覆盖前端 UI，Rust 侧文本在中文界面下仍是英文。新增 `src/i18n/backend.ts`：
  - `translateParamDesc(lang, name, fallback)` — 33 条电机参数说明，按 `get_param_table` 返回的稳定 `name` 查表（`param.<name>.desc`），后端未知参数回退到原始 `desc`
  - `translateError(lang, err)` — 24 条后端错误信息规则，覆盖串口 / UDP / SBUS / 录制 / 预设。仅翻译静态部分，OS 与 std 的细节原样透传
  - `translateFault(lang, name)` — 11 个故障位名称，键为 `motor_protocol.rs` `decode_faults()` 的原始字符串
  - 三者未命中时一律原样返回，后端新增消息不会显示缺失键占位符
- 词表新增 `param.*.desc`（33）与 `fault.*`（11）共 44 个 key，中英双语同步

### Changed
- 错误显示改为**渲染时翻译**（`ConnectionToolbar`、`MotorToolbar`、`MotorControlPanel`、`SbusToolbar`）：切换语言后，屏幕上已显示的报错会立即跟随更新，无需重新触发
- 参数面板的悬浮说明、故障列表、`CommandConsole` 的 `[ERROR]` 行、`Set CAN ID` 的失败提示接通翻译层
- 版本号统一为 1.3.1（`package.json` 此前滞后于 1.1.1）、`Cargo.toml`、`Cargo.lock`、`tauri.conf.json`、页脚与 README 徽章

## [1.3.0] - 2026-11-07

### Added
- **Unified Recording & Playback system**
  - Rust `recorder.rs`: JSONL recorder writing `{"t":..., "src":"imu/motor/motor_private/sbus", ...}` per entry
  - Hooked into all three data sources: `serial.rs` (IMU), `udp.rs` (motor MIT + private), `sbus.rs` (SBUS)
  - Three Tauri commands: `rec_start` (with save dialog), `rec_stop`, `rec_status`
  - `RecordingWidget` in AppNavbar: global record button, live timer + frame count while recording
  - Cancel dialog correctly aborts recording (fixes bug where cancel still triggered recording)
  - `PlaybackBar` always visible below navbar: open file, play/pause/stop, timeline seek, 0.25x–4x speed
  - `playback-store.ts`: virtual clock engine, parses JSONL, dispatches entries to stores via RAF loop
  - `use-playback.ts`: RAF hook mounted at App root, feeds IMU/motor/SBUS data directly into Zustand stores — charts, 3D viewer, dashboards reuse with zero changes
  - `tauri-plugin-dialog` + `tauri-plugin-fs` added for save/open dialogs and file reading
- **i18n keys** for recorder and playback UI (zh + en)

### Changed
- Version bumped to 1.3.0

## [1.2.0] - 2026-11-04

### Added
- **SBUS Remote Debugger**: Real-time visualization of SBUS RC receiver channel data
  - 16-channel horizontal bars with center marker and raw value readout
  - Digital channels CH17/CH18 status indicators
  - Frame-lost & failsafe status badges
  - Live stats: bytes received, valid frames, invalid frames, lost frames
  - Signal-loss detection (>500ms without frames)
  - Stick channels (CH1-4) highlighted in sky blue, auxiliary channels in emerald

### Technical
- New Rust backend module `sbus.rs`: byte-stream SBUS decoder, background read thread, Tauri commands `sbus_open_port` / `sbus_close_port`
- Port opened in 8N2 mode (matches NCAS reference config), configurable baud (100000/115200/200000)
- Frame sync trusts 0x0F header + fixed 25-byte stride (no footer validation — many receivers use non-zero end byte)
- Frontend: `use-sbus-data` hook, `sbus-store` (Zustand), `RemoteDebugPage`
- Route `/remote-debug` added, tool card on HomePage

### Changed
- Channel range normalized to 0–2047 (mid 1024) to match C++ reference implementation
- Version bumped to 1.2.0 (Cargo.toml, tauri.conf.json, HomePage footer)

## [1.1.1] - 2026-03-12

### Fixed
- **CAN log throttle**: Rust-side 500 frames/s rate limiting prevents UI stutter on busy CAN bus
- **Port auto-sync**: Changing gateway port now automatically syncs local bind port
- **HI12 IMU reference**: Corrected protocol documentation references in CLAUDE.md

### Documentation
- Updated README version badge and roadmap
- Improved architecture diagrams

## [1.1.0] - 2026-02-28

### Added
- **Multi-motor support**: Discover and control multiple motors on same CAN bus with independent state tracking
- **MIT high-frequency control loop**: Dedicated Rust thread for 50~2000Hz MIT command streaming
- **Batch commands**: Enable all / Stop all / Zero all / Set mode all / Clear faults all
- Real-time parameter updates from frontend sliders to background MIT loop

### Changed
- Motor feedback processing moved to dedicated thread for better performance
- CAN frame log UI optimized with batched updates via RAF

## [1.0.0] - 2026-02-27

### Added
- **RS00 Motor Debugging Module**: Complete motor control and diagnostics interface
  - Waveshare CAN-TO-ETH gateway integration (UDP transparent mode)
  - Full-range CAN ID scanning (0~127) with auto-discovery and auto-connect
  - MIT protocol control (position/velocity/torque hybrid, Kp/Kd gain tuning)
  - Private protocol control (position/velocity/current/impedance/position-velocity modes)
  - Online protocol switching (MIT ↔ Private) without disconnecting
  - Real-time feedback charts (angle, velocity, torque)
  - CAN frame log viewer with pause/clear
  - Parameter read/write/save to Flash/factory reset
  - Remote CAN ID modification with auto-save and backend sync
  - Device diagnostics (MCU Device ID, firmware version)
- Motor selection page with RS00 card
- Motor state management via Zustand
- UDP/CAN backend in Rust (`udp.rs`, `motor_protocol.rs`)

### Changed
- Project renamed from "HI12-IMU-Debugger" to "Hecate-26 RobotDevKit"
- Architecture upgraded to multi-tool platform
- Repository name: `hecate26-robot-devkit` (suggested)

### Documentation
- Added bilingual README (Chinese + English)
- Added screenshots (2x2 grid layout)
- Updated roadmap with motor module highlights

## [0.2.0] - 2026-02-24

### Added
- Multi-page architecture with `react-router-dom` v7
- HomePage with tool card grid (6 tools: IMU ready, 5 planned)
- AppNavbar with breadcrumb navigation and back/home buttons
- ImuDebugPage assembling all IMU components

### Changed
- Refactored from single-purpose IMU tool to extensible multi-tool platform
- All IMU components moved under `pages/imu-debug/`

### Documentation
- Added comprehensive CLAUDE.md with architecture and protocol specs
- Added Restore.md for session context
- Added screenshot and environment setup guide

## [0.1.0] - 2026-02-24

### Added
- Initial Tauri v2 + React 19 + TypeScript project structure
- HiPNUC binary protocol parser with CRC16-CCITT validation (4 unit tests)
- Serial port management with CP210x auto-detection
- Real-time IMU data visualization:
  - uPlot high-performance charts (acc/gyr/mag/euler with 600-point ring buffer)
  - Three.js 3D attitude viewer (quaternion-driven, ROS Z-up coordinate)
  - Data dashboard (9-axis sensor + temperature + pressure)
  - AT command console
- Connection toolbar with port enumeration and baud rate selection
- 60fps frontend throttle via RAF
- Zustand state management
- Cross-platform support (Windows + Linux)

### Technical
- Rust backend: `protocol.rs`, `serial.rs`, `state.rs`
- Frontend: Tailwind CSS v4, React 19, TypeScript
- Build system: Vite 7, Tauri CLI 2

[1.2.0]: https://github.com/ALUnit7/Hecate-26-RobotDevKit/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/ALUnit7/Hecate-26-RobotDevKit/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/ALUnit7/Hecate-26-RobotDevKit/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/ALUnit7/Hecate-26-RobotDevKit/compare/v0.2.0...v1.0.0
[0.2.0]: https://github.com/ALUnit7/Hecate-26-RobotDevKit/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/ALUnit7/Hecate-26-RobotDevKit/releases/tag/v0.1.0
