# 圣诞小屋 · Christmas Cabin · R123

**[在线体验](https://snowfall-two-cats-1216.inquisitivechina64.chatgpt.site/)　·　[下载完整源码 ZIP](https://github.com/dongche2081/christmas-cabin/archive/refs/heads/R123.zip)　·　[素材与署名](dist/credits.txt)**

![圣诞小屋场景插画，壁炉旁的两只猫与挂满相片的圣诞树](dist/hearth.webp)

*R123（V50）场景插画。进入网页后可以亲手转动水晶球，探索三维小屋。*

## 从一场雪开始

用手指或鼠标擦开玻璃球上的雪雾。等木屋露出来，点亮灯光，试着把水晶球倒过来。留意烟囱，进门的钥匙就藏在那里。

进屋后，点亮圣诞树顶的星星，划燃火柴，再给壁炉添一把火。你可以慢慢逛，也可以先试试这几处。

| 在哪里 | 可以做什么 |
| --- | --- |
| 左下角的留声机 | 调整音乐音量 |
| 茶几 | 点空白处俯瞰桌面，尝一口热可可和饼干 |
| 圣诞树 | 点照片换上自己的回忆。照片只保存在当前浏览器，不会随链接分享 |
| 窗边、圣诞袜和密码箱 | 找齐四个数字，按箱子上的图案顺序排列 |

建议优先在电脑浏览器体验。部分荣耀平板曾出现整机卡死，需要强制重启，暂不建议在这些设备上打开。手机建议横屏，电脑可以用鼠标拖动。首次打开需要加载模型和音乐，建议使用稳定的网络和支持 WebGL 2 的浏览器。

## 在电脑上运行

1. [下载 ZIP](https://github.com/dongche2081/christmas-cabin/archive/refs/heads/main.zip) 并解压，进入能看到 `README.md` 和 `dist` 的目录。
2. 安装 Python 3 后，在这个目录打开终端，按系统选择一条命令。

   **Windows**

   ```powershell
   py -m http.server 8000 --bind 127.0.0.1 --directory dist
   ```

   **macOS / Linux**

   ```sh
   python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
   ```

3. 浏览器打开 [本地小屋](http://127.0.0.1:8000/)。保持终端开启，结束时按 Ctrl+C。直接双击 HTML 可能导致模型加载失败。

## 源码与部署

网页使用 Three.js，无需前端构建。将 `dist/` 里的内容原样放到静态网站根目录，保留路径与大小写。

- [index.html](dist/index.html) 和 [globe.js](dist/globe.js) 是水晶球入口与交互代码。
- [cabin.html](dist/cabin.html) 是室内场景入口。模型、纹理和声音分别在 [models](dist/models)、[textures](dist/textures) 和 [audio](dist/audio)。
- [tools](tools) 包含可选的素材处理脚本，运行网页无需执行。

## 使用范围与致谢

本项目供个人非商业体验。各项第三方素材保留原许可。转载或修改时请保留[完整署名](dist/credits.txt)和相关许可文件。

- 猫咪模型来自 [Meow Generator](https://github.com/ringhyacinth/Meow-Generator)，适用 [PolyForm 非商业许可](dist/meow/LICENSE.txt)。Required Notice: Copyright 2026 Simon_阿文 (Simon Lee) and Ring Hyacinth (海辛).
- 圣诞树与礼物见[素材许可](dist/fir/LICENSE.txt)，渲染引擎见 [Three.js 许可](dist/vendor/THREE-LICENSE.txt)。
- 猫叫录音分别适用 CC BY-SA 2.5 或 3.0，原作者、修改说明与许可链接见[录音署名](dist/credits.txt)。
