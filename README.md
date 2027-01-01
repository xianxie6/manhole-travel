# 井盖旅行社 · 全球管网

**[点这里开始旅行](https://xianxie6.github.io/manhole-travel/)**　·　[检修练习](https://xianxie6.github.io/manhole-travel/#workshop)　·　[给鼹鼠拍照](https://xianxie6.github.io/manhole-travel/#portrait)　·　[下载离线版](https://github.com/xianxie6/manhole-travel/releases/latest)

你是一只穿轮滑鞋的鼹鼠维修员。沿着管道去旅行，在 540 个城市站点掀开井盖看风景。想爬上街头逛逛？先帮当地修好两处管道。

[![上海外滩，戴着头灯的鼹鼠探出井口](docs/shanghai.jpg)](https://xianxie6.github.io/manhole-travel/)

## 第一趟去哪儿

- **上海到苏州**　点亮起的「上海」，沿高空管道俯冲，穿过云层看黄浦江和外滩。到滨江井后，点左边的「苏州」路牌出发。
- **三声回信**　打开右上角的旅行菜单，选「三声回信」。在苏州接过橘猫的信，沿着锦鲤游过的湖底长廊，把信带给杭州西湖边的小白。
- **环游世界**　拖动地球，或在旅行菜单里搜索城市。也可以从「特色路线」直达水母穹顶、旋流竖井和地下雨林。

| 全球剖面 | 旋流竖井 | 杭州湖堤井 |
| :---: | :---: | :---: |
| ![地球剖开的地下管网](docs/earth.jpg) | ![绕着水流滑过竖井](docs/vortex.jpg) | ![小白在井口等着收信](docs/hangzhou.jpg) |

## 怎么玩

打开[在线版](https://xianxie6.github.io/manhole-travel/)或用手机[扫码试玩](docs/play-qr.png)，无需注册。浏览器需要支持 WebGL 2 和 JavaScript。首次打开需要加载地球和城市素材，网速较慢时请稍等。想看完整的上海俯冲镜头，请等首屏素材加载完成后再点「上海」。

手机可以拖动地球，双指缩放，点路牌选目的地。电脑可以使用下面的快捷键。

| 场景 | 操作 |
| --- | --- |
| 全球管网 | 拖动旋转，滚轮缩放，按 `R` 复位 |
| 地下滑行 | 自动向前，`A` / `D` 转向，按住 `Shift` 加速 |
| 井口和街道 | 按 `E` 探头或互动，`WASD` 移动 |
| 沿途观景 | `H` 隐藏界面，`C` 定格拍照 |

每座城市单独计分。普通维修得 50 分，精准维修得 60 分，修好两处、累计满 100 分就能上街。练习模式不影响旅程进度。存档保存在当前浏览器，换设备或清除网站数据后不会自动恢复。

如果画面卡顿，可以在设置里选「流畅」。想跳过俯冲，可以轻点画面或打开「减弱镜头晃动」。

## 在本机运行

使用 Node.js 22.12 以上的 22.x 版本或 Node.js 24，以及 npm。

```sh
git clone https://github.com/xianxie6/manhole-travel.git
cd manhole-travel
npm ci
npm run dev
```

打开 [本地预览](http://127.0.0.1:5276/)。游戏使用 TypeScript、Three.js、WebGL 2、Web Audio 和 Vite，所需的素材均随仓库提供。

| 命令 | 用途 |
| --- | --- |
| `npm test` | 运行路线、角色、存档和检修等测试 |
| `npm run build` | 类型检查并生成静态网页到 `dist/` |
| `npm run offline` | 生成可独立打开的 `output/井盖旅行社.html` |
| `npm run verify:release` | 将网页与两种离线入口和当前版本的校验文件逐一比对 |
| `npm run pages` | 在 `output/pages/` 生成带分享预览图的站点，可用 `SITE_URL` 指定自己的网址 |

本仓库的 `main` 分支保存源码，`gh-pages` 分支提供在线游戏。网页更新需重新构建并发布。游戏截图取自引擎内录制，部分画面使用了为录制编排的机位。

## 素材和数据

城市名称与简化坐标选自 [GeoNames](https://www.geonames.org/export/)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 署名。地球纹理使用 NASA 地球观测影像。各站复用部分场景结构，城市间的管道连接、行程和街景均为游戏创作。完整来源、加工说明与第三方许可见 [素材声明](public/NOTICE.txt)。
