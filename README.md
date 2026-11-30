# Hecate-26 RobotDevKit (H26RDK)

**中文** | [English](./README.en.md)

跨平台 (Windows / Linux) 机器人调试工具套件，基于 **Tauri v2 + React 19 + TypeScript + Rust** 构建。最初为**舵轮机器人**开发，同时适用于任何电机驱动的机器人平台。

目前包含三个核心模块 + 一套系统级录制/回放：
- **IMU 调试** — HiPNUC HI12 系列 9 轴 IMU 实时可视化
- **电机调试** — **灵足时代 RS00** 系列 CAN 伺服电机控制与诊断
- **遥控器调试** — SBUS 接收机 16 通道实时可视化
- **录制与回放** — 统一录制 IMU / 电机 / SBUS 任意数据流，按时间轴回放，支持多模块同录同放

![Platform](https://img.shields.io/badge/platform-Windows%20|%20Linux-blue)
![Framework](https://img.shields.io/badge/framework-Tauri%20v2-orange)
![License](https://img.shields.io/badge/license-MIT-green)
![Version](https://img.shields.io/badge/version-1.3.1-brightgreen)

---

## 为什么选择 H26RDK 调试 RS00 电机？

市面上大多数 CAN 电机调试工具需要 **USB-CAN 适配器 (CAN 盒)** 和厂商专用的 Windows 软件。H26RDK 采用了不同的方案：

| 特性 | H26RDK | 传统工具 |
|------|--------|---------|
| **CAN 接口** | 以太网网关 (Waveshare CAN-TO-ETH) — 免驱动，即插即用 | USB-CAN 适配器 — 需安装专有驱动 |
| **平台支持** | **Windows + Linux** 双平台 | 仅 Windows |
| **CAN ID 未知？** | **全范围扫描 (0~127)** — 自动发现并自动连接 | 必须预先知道 CAN ID |
| **协议切换** | MIT ↔ 私有协议**无需断开连接**即可切换 | 通常锁定在单一协议模式 |
| **MIT + 私有共存** | 在 MIT 控制的同时读取私有协议参数 — 互不冲突 | 官方上位机在 MIT 模式下可能拒绝连接 |
| **远程修改 CAN ID** | 软件端修改电机 CAN ID，自动保存至 Flash | 需物理接触或单独工具 |
| **开源** | 完全开源，可自由定制 | 闭源 |

---

## 界面截图

<table>
  <tr>
    <td align="center"><strong>首页</strong><br><img src="docs/homepage.png" width="400"></td>
    <td align="center"><strong>IMU 调试</strong><br><img src="docs/screenshot.png" width="400"></td>
  </tr>
  <tr>
    <td align="center"><strong>电机型号选择</strong><br><img src="docs/motor-select.png" width="400"></td>
    <td align="center"><strong>RS00 电机调试</strong><br><img src="docs/rs00-debug.png" width="400"></td>
  </tr>
</table>

---

## 功能概览

### IMU 调试模块

| 功能 | 说明 |
|------|------|
| 串口连接 | 自动枚举串口，自动识别 CP210x (VID:10C4 PID:EA60)，支持 4800~921600 波特率 |
| 协议解析 | Rust 后端实时解析 HiPNUC 二进制协议 (HI91)，CRC16 校验 |
| 数据仪表盘 | 加速度、角速度、磁场、欧拉角、四元数、温度、气压实时数值显示 |
| 实时图表 | uPlot 高性能滚动曲线 — 加速度/角速度/磁场/欧拉角四视图切换 |
| 3D 姿态 | Three.js 四元数驱动姿态可视化，ROS 坐标系 (Z 轴朝上) |
| AT 命令控制台 | 发送 AT 命令 (LOG ENABLE/DISABLE、波特率配置、固件查询等) |

### 电机调试模块 (灵足时代 RS00)

| 功能 | 说明 |
|------|------|
| **网关化 CAN 通信** | 通过 Waveshare 2-CH CAN-TO-ETH 网关以 UDP 透传 — 无需 USB-CAN 适配器 |
| **CAN ID 自动扫描** | 全范围扫描 (0~127)，**自动发现并自动连接** CAN ID 未知的电机 |
| **MIT 协议控制** | 位置/速度/力矩混合控制，Kp/Kd 增益实时滑块调节 |
| **私有协议控制** | 位置 / 速度 / 电流(力矩) / 阻抗 / 位置-速度 多模式切换，支持自动上报 |
| **协议自由切换** | MIT ↔ 私有协议模式在线切换，无需断开连接 |
| **实时反馈图表** | 角度、速度、力矩三通道滚动波形图 |
| **CAN 帧日志** | 实时 TX/RX CAN 帧查看器，支持暂停与清空 |
| **参数管理** | 读写电机参数 (限流/限速/PID/滤波增益/加速度等) |
| **Flash 保存/恢复** | 保存参数至 Flash、恢复出厂设置 |
| **远程修改 CAN ID** | 软件端修改电机 CAN ID，自动保存 Flash 并同步后端配置 |
| **设备诊断** | 读取 MCU Device ID (96-bit 唯一标识) 和固件版本号 |

### 遥控器调试模块 (SBUS)

| 功能 | 说明 |
|------|------|
| **16 通道实时可视化** | 横向进度条显示各通道当前值 (0~2047，中值 1024) |
| **摇杆通道标注** | CH1-4 (摇杆) 天蓝色高亮显示，CH5-16 翠绿色 |
| **数字通道** | CH17 / CH18 开关状态指示灯 |
| **状态徽章** | FRAME LOST (信号降质) / FAILSAFE (遥控器信号丢失) 实时告警 |
| **诊断统计** | 实时显示接收字节数、有效帧数、无效帧数、丢帧数 |
| **信号丢失检测** | 超过 500ms 无帧时提示 Signal Lost |
| **波特率可选** | 支持 100000 / 115200 / 200000 baud，适配不同 SBUS 转换器 |

### 录制与回放系统

| 功能 | 说明 |
|------|------|
| **统一录制** | 一键录制 IMU / 电机 / SBUS 任意模块数据流，写入单一 `.jsonl` 文件 |
| **多模块同录** | 一个文件可含多个来源，每条记录带相对时间戳 `t`，天然共用时间轴 |
| **录制控制** | 导航栏全局录制按钮，弹出保存对话框，录制中显示时长 + 帧计数 |
| **回放引擎** | 加载 `.jsonl` 后，按时间轴驱动 RAF 循环，将历史数据注入各模块 store |
| **零改动复用** | 回放数据走与实时数据完全相同的渲染路径——图表、3D 姿态、仪表盘全部自动工作 |
| **回放控制** | 播放 / 暂停 / 停止 / 时间轴拖动 / 0.25x~4x 变速 |

---

### 使用预编译版本 (Windows)

1. 从 [Releases](https://github.com/ALUnit7/Hecate-26-RobotDevKit/releases) 下载最新版本
2. 运行 `.exe` 安装包或直接运行便携版可执行文件
3. **IMU 模块**: 安装 [CP210x USB-UART 驱动](https://www.silabs.com/developers/usb-to-uart-bridge-vcp-drivers)
4. **电机模块**: 连接 [Waveshare 2-CH CAN-TO-ETH](https://www.waveshare.com/2-ch-can-to-eth.htm) 网关至局域网
5. **遥控器模块**: 将 SBUS 信号接至反相器后连接 USB-UART 转换器 (CP210x 等)
6. Windows 10 用户需安装 [WebView2 Runtime](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) (Windows 11 已预装)

### 电机快速连接

1. 给 RS00 电机上电，连接至 CAN-TO-ETH 网关
2. 打开 H26RDK → 电机调试 → RS00
3. 输入网关 IP (默认 `192.168.0.7`) 和端口 (默认 `20001`)
4. 点击 **Connect** 连接
5. **不知道电机的 CAN ID？** 点击扫描按钮 (🔍) — H26RDK 扫描全部 128 个地址 (0~127)，**自动连接**发现的第一个电机
6. 在 MIT / Private 协议标签页之间切换，开始控制

---

## 从源码构建

### Windows

**前置依赖：**

```powershell
# 1. Node.js >= 20 LTS (https://nodejs.org/)
node --version

# 2. pnpm >= 9
npm install -g pnpm

# 3. Rust stable (https://rustup.rs/)
rustc --version

# 4. MSVC Build Tools — 勾选 "Desktop development with C++" 工作负载
#    (https://visualstudio.microsoft.com/visual-cpp-build-tools/)
```

**构建：**

```powershell
git clone https://github.com/ALUnit7/Hecate-26-RobotDevKit.git
cd Hecate-26-RobotDevKit
pnpm install
pnpm tauri build
```

构建产物：
- `src-tauri/target/release/hecate26-robot-devkit.exe` — 可执行文件
- `src-tauri/target/release/bundle/nsis/*-setup.exe` — NSIS 安装包
- `src-tauri/target/release/bundle/msi/*.msi` — MSI 安装包

### Linux (Ubuntu / Debian)

**1. 安装系统依赖：**

```bash
sudo apt update
sudo apt install -y \
  build-essential \
  curl \
  wget \
  file \
  libssl-dev \
  libgtk-3-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev \
  libwebkit2gtk-4.1-dev \
  libudev-dev \
  pkg-config
```

> `libudev-dev` — `serialport` Rust crate 的必需依赖
> `libwebkit2gtk-4.1-dev` — Tauri v2 在 Linux 上的 WebView 后端

**2. 安装 Node.js (>= 20 LTS)：**

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
```

**3. 安装 pnpm：**

```bash
npm install -g pnpm
```

**4. 安装 Rust：**

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"
```

**5. 克隆并构建：**

```bash
git clone https://github.com/ALUnit7/Hecate-26-RobotDevKit.git
cd Hecate-26-RobotDevKit
pnpm install
pnpm tauri build
```

构建产物 (位于 `src-tauri/target/release/bundle/`)：
- `deb/*.deb` — Debian 包
- `appimage/*.AppImage` — 通用 Linux 可执行包
- `rpm/*.rpm` — RPM 包 (如适用)

**开发模式** (前端热重载 + Rust 自动重编译)：

```bash
pnpm tauri dev
```

---

## 技术架构

```
┌─────────────────────────────────────────────────────────────────────┐
│                        React 19 Frontend                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────┐  ┌────────┐  │
│  │   首页   │  │IMU 调试  │  │电机选择  │  │RS00   │  │遥控器  │  │
│  │ (路由)   │  │ (串口)   │  │ (选择)   │  │调试   │  │调试    │  │
│  └──────────┘  └──────────┘  └──────────┘  └───────┘  └────────┘  │
│                    Zustand Store + 60fps RAF 节流                   │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ Tauri IPC 事件
┌──────────────────────────────┴──────────────────────────────────────┐
│                           Rust 后端                                  │
│  serial.rs (USB-UART)    │  udp.rs (UDP → CAN 网关)                 │
│  ├─ 枚举 / 打开 / 关闭  │  ├─ 连接 / 断开                          │
│  ├─ 读取线程             │  ├─ MIT / 私有协议                       │
│  └─ AT 命令              │  ├─ 参数读写 / 保存                      │
│                          │  ├─ CAN ID 扫描 (0~127)                  │
│  protocol.rs (HiPNUC)   │  └─ Device ID / 固件版本查询             │
│  ├─ CRC16-CCITT          │                                           │
│  ├─ HI91 解码            │  motor_protocol.rs                       │
│  └─ 状态机               │  └─ MIT/私有帧 + 参数定义表              │
│                          │                                           │
│  sbus.rs (SBUS 接收机)  │  state.rs                                │
│  ├─ 25字节帧解码         │  └─ 共享状态                             │
│  ├─ 16ch × 11bit 拆包   │                                           │
│  └─ 读取线程 + 统计      │                                           │
└──────────────────────────┴──────────────────────────────────────────┘
        │                       │                    │
  USB-UART (CP210x)    UDP (Waveshare CAN-TO-ETH)  USB-UART + 反相器
        │                       │                    │
   [ HI12 IMU ]        [ 灵足时代 RS00 电机 ]   [ SBUS 接收机 ]
```

| 层级 | 技术 | 用途 |
|------|------|------|
| 桌面框架 | Tauri v2 | 原生窗口、Rust 后端、IPC 通信 |
| 前端框架 | React 19 + TypeScript | 组件化 UI + 路由 (react-router-dom) |
| 构建工具 | Vite 7 | 开发服务器 + 生产构建 |
| 样式 | Tailwind CSS v4 | 原子化 CSS + 暗色主题 |
| 图表 | uPlot | 高性能实时时序图 |
| 3D | Three.js + react-three-fiber | 四元数姿态可视化 |
| 状态管理 | Zustand 5 | 轻量级响应式状态 |
| 串口 | Rust `serialport` crate | 原生串口 I/O |
| 网络 | Rust `std::net::UdpSocket` | UDP 透传 CAN 帧 |

---

## 开发指南

```bash
pnpm install          # 安装依赖
pnpm tauri dev        # 开发模式 (热重载)
pnpm tauri build      # 生产构建

cd src-tauri
cargo test            # 运行 Rust 单元测试 (21 个测试)
```

### 项目结构

```
src-tauri/src/
├── main.rs              # Tauri 入口
├── lib.rs               # 插件 + 命令注册
├── protocol.rs          # HiPNUC 协议解析 (CRC16, HI91, 单元测试)
├── serial.rs            # 串口管理 (IMU)
├── sbus.rs              # SBUS 接收机解码 + 串口读取线程
├── state.rs             # 共享状态
├── udp.rs               # UDP/CAN 通信 (MIT + 私有协议 + 参数 + 诊断)
└── motor_protocol.rs    # 电机协议定义 (MIT/私有帧, 参数表)

src/
├── main.tsx             # 路由配置
├── App.tsx              # 根布局 + 导航栏
├── pages/
│   ├── HomePage.tsx                              # 模块选择首页
│   ├── imu-debug/ImuDebugPage.tsx               # IMU 调试页
│   ├── motor-debug/
│   │   ├── MotorSelectPage.tsx                  # 电机型号选择
│   │   └── rs00/RS00DebugPage.tsx               # RS00 电机调试页
│   └── remote-debug/RemoteDebugPage.tsx         # 遥控器调试页
├── stores/
│   ├── imu-store.ts                     # IMU 状态管理
│   ├── motor-store.ts                   # 电机状态管理
│   └── sbus-store.ts                    # SBUS 状态管理
├── hooks/
│   ├── use-imu-data.ts                  # IMU 事件监听 + 60fps 节流
│   ├── use-motor-data.ts                # 电机事件监听 + 反馈处理
│   └── use-sbus-data.ts                 # SBUS 事件监听
├── components/
│   ├── layout/AppNavbar.tsx             # 顶部导航栏
│   ├── toolbar/ConnectionToolbar.tsx    # IMU 串口工具栏
│   ├── dashboard/DataDashboard.tsx      # IMU 数值仪表盘
│   ├── charts/RealtimeChart.tsx         # IMU 实时图表
│   ├── viewer3d/AttitudeViewer.tsx      # 3D 姿态可视化
│   ├── console/CommandConsole.tsx       # AT 命令控制台
│   └── motor/
│       ├── MotorToolbar.tsx             # 电机连接工具栏
│       ├── MotorControlPanel.tsx        # MIT / 私有协议控制面板
│       ├── MotorChart.tsx               # 电机反馈图表
│       ├── MotorParamsPanel.tsx         # 参数读写面板
│       └── MotorCanLog.tsx              # CAN 帧日志
└── types/
    ├── imu.ts                           # IMU 数据类型
    ├── motor.ts                         # 电机数据类型
    └── sbus.ts                          # SBUS 数据类型
```

---

## 路线图

### 已完成 (v1.3.1)

- [x] **后端文案本地化** — i18n 扩展到此前只存在于 Rust 侧的英文：33 条电机参数说明、24 条后端错误信息、11 个故障位名称。未命中的消息原样透传，新增命令不会出现缺失键占位符
- [x] **报错即时跟随语言切换** — 错误与故障在渲染时翻译，切换语言后已显示的报错会立即更新

### 已完成 (v1.3.0)

- [x] **统一录制与回放** — Rust 后端 JSONL 录制器接入 IMU / 电机 / SBUS 三路数据源；导航栏全局录制控件；回放引擎按时间轴驱动 RAF 循环，图表 / 3D / 仪表盘零改动复用
- [x] **中英文切换** — AppNavbar 语言切换按钮，`localStorage` 持久化，即时切换无需刷新

### 已完成 (v1.2.0)

- [x] **SBUS 遥控器调试** — 16 通道实时可视化，CH17/18 数字通道，FAILSAFE/FRAME LOST 告警，诊断统计

### 已完成 (v1.1.x)

- [x] **MIT 高频控制循环** — 独立 Rust 线程以 50~2000Hz 发送 MIT 命令，前端滑块实时更新参数
- [x] **多电机支持** — 同一 CAN 总线上多电机发现、切换与独立状态管理
- [x] **批量命令** — 全部使能 / 全部停止 / 全部置零 / 全部设模式 / 全部清故障
- [x] **CAN 日志节流** — Rust 端 500帧/s 限流 + 前端 RAF 批量刷新，繁忙总线不再卡顿
- [x] **端口自动同步** — 修改网关端口时自动同步本地绑定端口

### 即将推出

- [ ] **MIT 示波器模式** — 阶跃响应、频率扫描、PID 调参可视化
- [ ] **多电机并行视图** — 同屏对比多台电机波形，而非切来切去
- [ ] **系统时间轴视图** — IMU / 电机 / 遥控器共用时间轴，对齐因果链
- [ ] **原生协议控制** — 直接构造并发送原始 CAN 帧，支持底层寄存器访问

### 规划中

- [ ] **串口响应回显** — AT 命令 ASCII 响应显示至控制台
- [ ] **断线重连** — USB 拔出检测 + 自动重连
- [ ] **0x3xxx 只读参数** — 完整参数读取支持 (需 RS00 固件 ≥ 0.0.3.5)
- [ ] **更多电机型号** — 扩展电机调试模块以支持更多 CAN 伺服电机
- [ ] **图表增强** — 暂停/恢复、Y 轴锁定、悬停提示、可配置时间窗口
- [ ] **macOS 支持** — 测试并验证 macOS 构建

---

## 许可证

MIT
