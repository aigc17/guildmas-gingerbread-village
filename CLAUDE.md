# Guildmas Gingerbread Village - 可逐户点灯的姜饼村
HTML + CSS + JavaScript + Three.js 0.180.0 + esbuild 0.25.12

<directory>
src/ - 三维雪村、送礼任务、乘车交互和贺卡（0 子目录）
</directory>

<config>
index.html - 发布入口。内联脚本和样式，支持离线打开。
build.js - 检查房屋、角色、列车镜头与任务顺序后生成发布入口。
package.json - 声明构建命令和依赖版本。
package-lock.json - 锁定构建依赖。
.gitignore - 排除本地安装目录。
</config>

首次运行 npm ci。编辑 src 后运行 npm run build。
核对五次送礼、结局烟花与贺卡保存。
验证点灯、乘车、旋转、缩放、昼夜和音乐。
