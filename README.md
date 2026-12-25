# 瓷砖试铺 3D / Tile Visualizer 3D

## 想法 / The idea

很多房主买房装修贴瓷砖时只是凭感觉选砖，并不知道自家房子贴上这款瓷砖后是什么样子。

这个项目要做的事：拍一张户型图，生成房子的 3D 模型；再上传一张瓷砖图片，把这款瓷砖铺进房子里；放进几件常见家具并比价，让用户看到贴砖后的房子比较真实的样子。

Many homeowners pick tiles by feel, without knowing what their own house will look like with that tile. This app turns a floor-plan photo into a 3D house model, lays an uploaded tile into it, and adds common furniture with prices, so the buyer can see a realistic result before ordering.

## 功能 / Features

- **户型转 3D（实测案例）**：内置一套真实两层户型（见 `data/real-case.json`），一层/二层可切换，Three.js 渲染，可旋转缩放。
- **瓷砖先抠后铺（crop-first）**：上传瓷砖海报或实拍图后，先拖动裁剪框把瓷砖本体抠出来（去掉 Logo、文字、二维码、背景和第二块砖），确认后才按真实尺寸铺贴。不会把整张海报直接贴到地上。
- **真实尺寸铺贴**：瓷砖长宽可输入，默认 600×1200mm；支持正铺、工字铺（错缝）、斜铺 45°；美缝颜色可调。
- **家具**：沙发、餐桌、床、电视柜、岛台、绿植等可加入、可拖动挪位置，价格为参考价。
- **预算估算**：按铺贴面积 ÷ 单片面积算片数（含 8% 损耗），加上家具合计。
- **内置预设瓷砖**：弗娜罗 皓月臻石 卡迪娜·米白 FL612A09，600×1200mm，纹理见 `assets/kadina-mibai.jpg`（已从海报中抠出的干净纹理）。

## 实测案例 / Real case

客户提供的 14 页施工图，外框 **15.6×11.0m**，轴线横向 4200+7200+4200，纵向 3900+3200+3900，比例 1:60，南侧门厅/露台进深 2.45m。

| 楼层 | 房间 | 面积 |
| --- | --- | --- |
| 一层 | 卧室1 / 卧室2 | 各 14.49㎡ |
| 一层 | 厨房 | 18.84㎡ |
| 一层 | 餐厅 | 22.80㎡ |
| 一层 | 堂屋、楼梯间+储物间、卫生间、门厅 | 见 `data/real-case.json` |
| 二层 | 卧室（西北/西南） | 各 14.49㎡ |
| 二层 | 卧室 | 18.85㎡ |
| 二层 | 标间 | 22.80㎡ |
| 二层 | 二楼公区、楼梯间、卫生间、露台 | 见 `data/real-case.json` |

瓷砖规格：一层地面以 **1500×750** 为主，另有 1200×600、800×800；二层卧室木地板，公区 **1500×750**，露台 **300×600** 室外防滑砖（暂定）。

## 如何运行 / How to run

本项目是纯静态页面，没有构建步骤，不需要安装依赖。

```bash
# 方式一：直接用浏览器打开
open index.html

# 方式二：本地静态服务器（推荐，可正常加载 data/real-case.json）
python3 -m http.server 8000
# 然后打开 http://localhost:8000/
```

Three.js 通过 CDN 加载，运行需要联网。直接用 `file://` 打开时，`data/real-case.json` 可能因浏览器限制加载失败，页面会自动使用 `src/floorplan.js` 里的同款内置数据兜底。

## 文件结构 / Structure

```
index.html              演示页面（Three.js 场景 + 操作面板）
src/floorplan.js        实测户型数据 + 3D 楼层搭建
src/tile.js             瓷砖抠图、铺贴、用量与预算计算
src/furniture.js        家具目录与可拖动家具
data/real-case.json     实测案例的房间矩形、面积与瓷砖规格
assets/kadina-mibai.jpg 卡迪娜·米白 600×1200 的抠出纹理
```

## 诚实说明 / Honest limitations

- **户型识别只是估算**：这个 starter 版本内置的是人工核对过的实测案例；通用的“拍照自动识别任意户型图”还没有做，门窗也没有建模。下单前请实测核对尺寸。
- **家具价格是参考价**：目录里的价格是可编辑的示例价，不是实时成交价；“查比价”需要接入商家数据，本版本未接入。
- **瓷砖纹理**：抠出的纹理是单张海报裁剪的样本，不同批次、不同版面的花色会有差异；铺贴效果仅供参考，以实物样砖为准。
- **Floor-plan recognition is an estimate; doors and windows are not modeled. Furniture prices are reference prices, not real-time prices.**
