# 美化主题：设备日期组件（候选接口 v1）

本组件仅用于酒馆美化主题首页，读取浏览器所在设备的本地日期。它与状态栏工坊的 AI 剧情日历完全独立，不读取聊天内容、世界书、角色脚本、日程或账号信息，无网络请求、存储或额外权限。

## 主题声明

在已存在的绘境 format 2 根声明中添加：

```css
:root {
  --huijing-theme-format: 2;
  --huijing-theme-device-calendar: date; /* date：日期签；week：本周周历；month：当前月历 */
  --huijing-theme-device-calendar-language: zh; /* zh / en，默认 zh */
}
```

省略声明（或改为 `off`）即不创建组件。无插件时不创建空占位。主题切换、切进聊天、进入工坊时会卸载首页日期；返回首页和当前主题会自动挂载。仅首页显示，每分钟校正，跨日立即按本地时间更新，恢复页面焦点时重新核对日期。月历一周以周一开始，当前日期使用 `aria-current="date"`。目前仅显示当前周/月，突出今天；不编辑外部日程，不翻页到其他周/月。

目前为插件执行层接口；工坊尚未添加此功能的编辑入口。网站可从同名字段导出声明，并提供位置、排版、语言、三种模式的编辑，不需要把动态的 AI 日历组件改成真实日期。

## 外观

主题作者可设置下列 CSS 变量：`--huijing-device-calendar-width`、`--huijing-device-calendar-margin`、`--huijing-device-calendar-padding`、`--huijing-device-calendar-ink`、`--huijing-device-calendar-background`、`--huijing-device-calendar-border`、`--huijing-device-calendar-font`、`--huijing-device-calendar-size`、`--huijing-device-calendar-day-size`、`--huijing-device-calendar-today-ink`、`--huijing-device-calendar-today-bg`。

宿主是 `#chat > .welcomePanel > [data-huijing-device-calendar]`，默认放在首页题头与最近聊天区之间。宿主 `data-mode` 是 `date`、`week` 或 `month`。子元素由 `data-calendar-part` 标识：`date`（time）、`year`、`month`、`day`、`weekday`，周历模式另有 `week-grid`、`week-item`、`weekday-label`、`week-day`。月历模式另有 `month-grid`、`weekday-label`、`cell`。均可使用主题 CSS 排版或隐藏；不要覆盖酒馆原生按钮、输入区域或状态栏组件。

## 局部验证

- 单元测试：五个新用例及既有快调、布局、工作台开关共 21 项。
- Chromium：390px、1440px，实际通过主题解析与快调入口挂载、进出聊天、替换首页、工作台开关、主题切换、三种模式、跨日及清理。
- AI 剧情日历节点前后完全一致。
- 尚未在真实酒馆手机、网站工坊编辑入口联调。
