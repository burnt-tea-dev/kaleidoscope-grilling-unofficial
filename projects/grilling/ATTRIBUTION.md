# Attribution / 來源與修改聲明

本工程是 Kaleidoscope Grilling 的**非官方、尚未完成**基岩版移植素材工作包。不是原作者或 Cookery 基岩版作者發布的成品，未聲稱獲其背書。

原專案：breezeth-CN/KaleidoscopeGrilling；原作者 breezeth。鎖定提交 `9a1acdab27698457bec16c9362678e574895a28c`。
原素材：Copyright (c) 2026 breezeth；其中含改編或重用 Kaleidoscope Cookery 素材，Copyright (c) 2025 Kaleidoscope Official Production Team。

授權來源：[上游 LICENSE-ASSETS](https://github.com/breezeth-CN/KaleidoscopeGrilling/blob/9a1acdab27698457bec16c9362678e574895a28c/LICENSE-ASSETS)。完整條款：https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode

## 原始素材與基岩版修改

原始模型、貼圖與相關 JSON 保存在儲存庫的 `assets-src/java/`。逐檔來源網址、Git blob、SHA-256 與原始位元組是否一致，見 `assets-src/java/source_manifest.json`。Java 玩法參照資料及上游授權則位於 `data/java/`。

基岩版資源位於 `projects/grilling/gameplay_core/resource_pack/`。改編包括 Java 到 Bedrock 的座標、UV 與模型層次轉換，將原圖像素排列成圖集，將反向內壁拆成原位單面片，以及按原作規則組合模型部件與狀態。指南縮圖也使用改編後的模型。原始美術及其衍生模型、貼圖與縮圖均適用 CC BY-NC-SA 4.0。

## 額外烤爐素材

四個烤爐模型與兩張貼圖來自 **Arbousier1/KaleidoscopeGrilling** 的 CraftEngine 移植，固定提交為 `1f58a520a4e8424b2f10558d2a60e2817bcb5635`。六個檔案的原始路徑、來源網址與核對值見 `assets-src/java/source_manifest.json`。原始及改編素材保留 CC BY-NC-SA 4.0。

## 程式碼與宿主接入

新 Python 工具與測試的授權見 `projects/grilling/LICENSE-TOOLS`。由 [Senluo Bedrock Core](https://github.com/burnt-tea-dev/senluo-bedrock-core) 維護的 `scripts/host_api/event_router.js` 與 `scripts/host_api/food_api_core.js` 依 `core-sdk.lock.json` 固定來源，適用 BSD-3-Clause。

公開來源提供接入宣告，使用者可在本機處理自行取得的 Cookery 原包並保留作者授權及來源聲明。早期 Cookery 1.0.6 指南整合的聲明見 `projects/grilling/integration/cookery106/ATTRIBUTION.md`。

## G82 Java Cookery palette sources

Default generated particle samples for 99 original foods are reviewed from KaleidoscopeMods/KaleidoscopeCookery Forge `2f4e386ce23f49a385ddf003c67fc6415c55417a` and NeoForge `4d39e36cfa749939ba5f9d6d3b715ef9a984cb9c`. Only suspicious stir fry changes its seven derived stage atlases; 98 equal palettes remain. Original/derived resources: Copyright (c) 2025 Kaleidoscope Official Production Team, CC BY-NC-SA 4.0. Detailed source paths, identities and limited tint scope remain in the [archived palette fixture](https://github.com/burnt-tea-dev/kaleidoscope-grilling-unofficial/tree/d7adcef6fbeb9e5aa58b5a6e078bde79a6532cdd/development/gameplay_core/fixtures/java-cookery-palette-160); its original attribution at `projects/grilling/notices/Java-Cookery-palette-ATTRIBUTION.md` is retained locally without changes. No author endorsement or private Bedrock food scripts are included.

## Failure-skewer source alignment candidate (2026-10-15)

The mysterious-skewer and dark-grilling source closure is from [breezeth-CN/KaleidoscopeGrilling at 9a1acdab27698457bec16c9362678e574895a28c](https://github.com/breezeth-CN/KaleidoscopeGrilling/tree/9a1acdab27698457bec16c9362678e574895a28c). Credit: Copyright (c) 2026, breezeth; reused Cookery resources Copyright (c) 2025, Kaleidoscope Official Production Team. No endorsement is implied.

The 403 pinned files and per-file Git blob/SHA256 provenance remain in the [archived source fixture](https://github.com/burnt-tea-dev/kaleidoscope-grilling-unofficial/tree/d7adcef6fbeb9e5aa58b5a6e078bde79a6532cdd/development/gameplay_core/fixtures/java-failure-skewer-9a1acdab). Its original license texts, also used by the custom-skewer GUI sources, are retained byte-for-byte in `data/java/LICENSE-CODE` and `data/java/LICENSE-ASSETS`. Author Java source remains under BSD 3-Clause. Original art and all adapted failure-skewer geometries, texture atlases and attachable/model asset data remain under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/); this project's tool/code license does not relicense those assets.

## Cookery 1.6.1 public food visual extension

The four appended food slots 214–217 (`tea_egg`, `butter_tea`, `clay_pot_milk_tea`, `mystery_tea`) reference the required [Cookery Bedrock 1.6.1 public file 9123386](https://www.curseforge.com/minecraft-bedrock/addons/kaleidoscope-cookery-unofficial/files/9123386), archive SHA256 `5b01865d4dd9a455cd80dae4ddc94dc45964e074025f7d24c6f0c5e35f0fbe52`. Original creator: Kaleidoscope Official Production Team; Bedrock adaptation: Loyallay. The pack's `ATTRIBUTION.txt` retains the original resource license, CC BY-NC-SA 4.0.

The canonical pack keeps its derived Grilling stage palettes and sprite outlines; the retired catalog, sixteen-color samples and alpha fixtures remain available in Git. Complete Cookery artwork and behavior scripts are not included. Other helper textures reference `textures/items/kc_{food_name}` in the installed dependency RP. Mystery tea uses all nine square frames from the unmodified Java sprite at `assets-src/secret-food/mystery_tea.png`, with the author's `frametime: 2` metadata. Source: KaleidoscopeMods/KaleidoscopeCookery, Forge `2f4e386ce23f49a385ddf003c67fc6415c55417a` and NeoForge `4d39e36cfa749939ba5f9d6d3b715ef9a984cb9c`, `src/main/resources/assets/kaleidoscope_cookery/textures/item/mystery_tea.png`. The source sprite and derived frames, palette PNGs and outlines are Copyright (c) 2025, Kaleidoscope Official Production Team, CC BY-NC-SA 4.0. The current tea input and its model, texture and animation identities are recorded in `tools/fixtures/secret-visual/legacy-palettes.json`. The archived fixtures record the other source item paths and their hashes from the exact archive. These static samples make no claim of complete Java item-color parity, author endorsement, or native client rendering acceptance.

Adaptations are Java-to-Bedrock coordinate/UV conversion, source-pixel atlas packing, ordered override selection and held/eating attachment routing. No replacement art, guessed tint or corrected upstream override is introduced. The Bedrock resource pack includes the converted failure-skewer models, textures, render controllers and attachables. Extracted vanilla charcoal/magma-cream research textures and the vanilla client archive are not bundled.

## Notices preserved when retiring the development workspace

The original Mojang Bedrock samples license, Cookery palette attribution, and placed-asset attribution under `projects/grilling/notices/` retain their exact original bytes. They continue to apply to the referenced source material and surviving derived assets; retiring authoring tools does not change those rights.

The Mojang fluid reference came from `Mojang/bedrock-samples@46ba6ea985fb5a92d79a9419198f10dda14c199d` for Bedrock `1.26.50.4`. Its source files and the placed-asset provenance remain available in the [archived fixtures](https://github.com/burnt-tea-dev/kaleidoscope-grilling-unofficial/tree/d7adcef6fbeb9e5aa58b5a6e078bde79a6532cdd/development/gameplay_core/fixtures). These archives are historical references, not build inputs or evidence of client acceptance.

## Bound-bone camera reference

The held-plate camera fitting tool uses the coordinate model published by Dofes in [blockbench-bedrock-attachable](https://github.com/Dofes/blockbench-bedrock-attachable/blob/0dbcc4919b2152f81606a7a1bb4e11b292e0ceac/plugins/bedrock_attachable/bedrock_attachable.js), Copyright 2026 Dofes, Apache-2.0, alongside the Bedrock Wiki attachables guide. The preview is an analytical aid; rendered acceptance is recorded separately. Original Java plate assets and their existing license are retained.
