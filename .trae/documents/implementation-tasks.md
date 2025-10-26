# Stitchify 2D Mobile Design Tool - 実装タスク一覧

## 🎯 プロジェクト概要
- **技術スタック**: React 18 + TypeScript + Vite + Tailwind CSS
- **UIライブラリ**: Radix UI Components + Lucide React Icons
- **状態管理**: React Hooks (useState, useEffect, useContext)
- **レスポンシブ**: iPhone 16 (390×844) ベースのモバイルファースト設計

---

## 📋 実装タスク一覧

### Phase 1: コアレイアウト & ナビゲーション (優先度: 🔴 高)

#### 1.1 Header Component (ガラスモーフィズム)
- [ ] **GlassHeader** - ガラス背景 (rgba(255,255,255,0.18) / blur 24 / border)
- [ ] **BackButton** - 戻るボタン (chevron 24px)
- [ ] **Title** - 中央タイトル「デザイン」(16/600)
- [ ] **FrontBackToggle** - Apple風トグル (100×36, R=20)
- [ ] **ReferencePhotoUpload** - 参考写真アップロードボタン
- [ ] **状態管理**: 表/裏状態、タイトル管理

#### 1.2 ActionBar Component
- [ ] **LockToggleButton** - 画面固定ボタン (44×44 円、🔒/🔓)
- [ ] **UndoButton** - 元に戻すボタン (48×48)
- [ ] **RedoButton** - やり直しボタン (48×48)
- [ ] **スクロール連動**: 半透明化 (opacity 0.85→0.6)
- [ ] **履歴管理**: Undo/Redo 機能実装

#### 1.3 Main Canvas Component
- [ ] **CanvasContainer** - メインキャンバスコンテナ (高さ88%)
- [ ] **MockupImage** - モックアップ画像表示 (表/裏切替)
- [ ] **PinchZoom** - ピンチズーム (0.85x–2.5x)
- [ ] **DragPan** - ドラッグパン (弾性境界)
- [ ] **SwipeGesture** - 水平スワイプ (表/裏切替)
- [ ] **LockOverlay** - 固定時のオーバーレイ
- [ ] **ReferencePhotoThumbnail** - 参考写真サムネ (64×64)
- [ ] **ReferencePhotoLightbox** - ライトボックス表示

#### 1.4 BottomToolbar Component (スマートDock)
- [ ] **SmartDock** - フル幅ドック (76px)
- [ ] **ColorTool** - カラーツール (🎨)
- [ ] **ProcessingTool** - 加工設定 (🧵)
- [ ] **PartsTool** - パーツ追加 (🧩)
- [ ] **TagTool** - タグ配置 (🏷)
- [ ] **SaveTool** - 保存 (💾)
- [ ] **CompleteTool** - 完成 (✅)
- [ ] **HorizontalScroll** - 横スクロール (慣性)
- [ ] **FloatingLabels** - ツール名表示

### Phase 2: インタラクティブ機能 (優先度: 🔴 高)

#### 2.1 ジェスチャ & 入力処理
- [ ] **TouchHandler** - タッチイベント管理
- [ ] **PinchHandler** - ピンチイン/アウト
- [ ] **DragHandler** - ドラッグ処理
- [ ] **DoubleTapHandler** - ダブルタップ (集中モード)
- [ ] **LongPressHandler** - 長押し (クイックメニュー)
- [ ] **HapticFeedback** - 触覚フィードバック

#### 2.2 状態管理システム
- [ ] **CanvasState** - キャンバス状態管理
- [ ] **MockupState** - モックアップ状態管理
- [ ] **LayerState** - レイヤー管理 (デザイン/パーツ/テキスト)
- [ ] **HistoryState** - 履歴管理 (Undo/Redo)
- [ ] **ReferencePhotoState** - 参考写真管理
- [ ] **LockState** - 画面固定状態管理

#### 2.3 ツール機能実装
- [ ] **ColorPickerModal** - カラーピッカーモーダル
- [ ] **ProcessingConfigModal** - 加工設定モーダル
- [ ] **PartsLibraryModal** - パーツライブラリ
- [ ] **TagEditorModal** - タグエディター
- [ ] **InteractiveLayer** - インタラクティブレイヤー
- [ ] **SnapGuides** - スナップガイド

### Phase 3: モックアップ & コンテンツ管理 (優先度: 🟡 中)

#### 3.1 モックアップ選択UI
- [ ] **MockupCategories** - カテゴリグリッド (2列)
- [ ] **CategoryCard** - カテゴリカード (Tシャツ/トレーナー/パーカー等)
- [ ] **MockupSelectorModal** - モックアップ選択モーダル
- [ ] **MockupPreview** - モックアッププレビュー
- [ ] **FrontBackImagePair** - 表/裏画像ペア管理

#### 3.2 コンテンツ管理
- [ ] **DesignLibrary** - デザインライブラリ
- [ ] **PartLibrary** - パーツライブラリ
- [ ] **TextEditor** - テキストエディター
- [ ] **AssetManager** - アセット管理
- [ ] **FileUploadHandler** - ファイルアップロード処理

### Phase 4: 知識ベース & 解説 (優先度: 🟡 中)

#### 4.1 解説ページ (Knowledge)
- [ ] **KnowledgeBase** - 知識ベースメイン
- [ ] **CategoryTabs** - カテゴリタブ (素材/印刷・加工/縫製/付属/品質とケア)
- [ ] **KnowledgeCard** - 解説カード (16:9画像+要約)
- [ ] **ProsConsSection** - 長所/短所表示
- [ ] **DetailModal** - 詳細モーダル

#### 4.2 データ構造
- [ ] **KnowledgeData** - 解説データJSON構造
- [ ] **CategoryData** - カテゴリデータ管理
- [ ] **SearchFunctionality** - 検索機能

### Phase 5: フィードバック & パフォーマンス (優先度: 🟢 低)

#### 5.1 フィードバックシステム
- [ ] **ToastNotifications** - トースト通知
- [ ] **LoadingStates** - ローディング状態
- [ ] **ErrorHandling** - エラーハンドリング
- [ ] **SuccessFeedback** - 成功フィードバック
- [ ] **AutoSaveIndicator** - 自動保存インジケーター

#### 5.2 パフォーマンス最適化
- [ ] **ImageOptimization** - 画像最適化 (WebP/JPEG)
- [ ] **LazyLoading** - 遅延読み込み
- [ ] **VirtualScrolling** - 仮想スクロール
- [ ] **MemoOptimization** - React.memo最適化
- [ ] **BundleOptimization** - バンドル最適化

### Phase 6: アクセシビリティ & テスト (優先度: 🟢 低)

#### 6.1 アクセシビリティ
- [ ] **ARIALabels** - ARIAラベル
- [ ] **KeyboardNavigation** - キーボードナビゲーション
- [ ] **ScreenReaderSupport** - スクリーンリーダー対応
- [ ] **HighContrastMode** - ハイコントラストモード
- [ ] **MotionReduction** - モーション軽減対応

#### 6.2 テスト実装
- [ ] **UnitTests** - ユニットテスト
- [ ] **IntegrationTests** - 統合テスト
- [ ] **E2ETests** - E2Eテスト
- [ ] **VisualRegressionTests** - ビジュアル回帰テスト
- [ ] **PerformanceTests** - パフォーマンステスト

---

## 🏗️ 技術設計

### 状態管理アーキテクチャ
```
CanvasContext (React Context)
├── CanvasState
│   ├── mockup: Mockup | null
│   ├── mockupColor: string
│   ├── mockupView: "front" | "back"
│   ├── zoomLevel: number
│   ├── isLocked: boolean
│   └── position: { x: number, y: number }
├── LayerState
│   ├── designs: DesignLayer[]
│   ├── parts: PartLayer[]
│   ├── texts: TextLayer[]
│   └── selectedLayer: string | null
├── HistoryState
│   ├── history: HistoryState[]
│   ├── historyIndex: number
│   └── maxHistory: number
└── UIState
    ├── showMockupModal: boolean
    ├── showColorPicker: boolean
    ├── showRefLightbox: boolean
    └── referencePhoto: string | null
```

### コンポーネント階層
```
App
├── GlassHeader
│   ├── BackButton
│   ├── Title
│   ├── FrontBackToggle
│   └── ReferencePhotoUpload
├── ActionBar
│   ├── LockToggleButton
│   ├── UndoButton
│   └── RedoButton
├── MainCanvas
│   ├── CanvasContainer
│   │   ├── MockupImage
│   │   ├── InteractiveLayer
│   │   └── SnapGuides
│   ├── ReferencePhotoThumbnail
│   └── ReferencePhotoLightbox
├── BottomToolbar (SmartDock)
│   ├── ColorTool
│   ├── ProcessingTool
│   ├── PartsTool
│   ├── TagTool
│   ├── SaveTool
│   └── CompleteTool
└── Modals
    ├── AddMockupModal
    ├── ColorPickerModal
    ├── ProcessingConfigModal
    ├── PartsLibraryModal
    ├── TagEditorModal
    └── InfoBookModal
```

### スタイリングアプローチ
- **Tailwind CSS**: ユーティリティファーストCSS
- **CSS Variables**: カラー・サイズの一括管理
- **Glass Morphism**: カスタムクラス
- **Responsive Design**: モバイルファースト
- **Dark Mode**: 対応準備

### API統合ポイント
```
Supabase Edge Functions
├── /v1/uploads/presign
├── /v1/images/remove_bg
├── /v1/images/optimize
├── /v1/previews/render
├── /v1/jobs/status
└── Database (mockups, designs, parts, knowledge)
```

---

## 📊 実装優先度マトリクス

| 機能 | ビジネス価値 | 技術的複雑度 | ユーザ影響 | 優先度 |
|------|------------|------------|------------|--------|
| Header + Navigation | 高 | 中 | 高 | 🔴 高 |
| Canvas + Zoom/Pan | 高 | 高 | 高 | 🔴 高 |
| Undo/Redo | 中 | 中 | 高 | 🔴 高 |
| Lock Toggle | 中 | 低 | 中 | 🔴 高 |
| Bottom Toolbar | 高 | 中 | 高 | 🔴 高 |
| Mockup Selection | 高 | 中 | 高 | 🟡 中 |
| Reference Photo | 中 | 中 | 中 | 🟡 中 |
| Knowledge Base | 低 | 中 | 低 | 🟢 低 |
| Accessibility | 中 | 高 | 中 | 🟢 低 |
| Performance Opt | 低 | 高 | 中 | 🟢 低 |

---

## 🎯 次のステップ

1. **Phase 1 開始**: HeaderとActionBarの実装
2. **状態管理設計**: CanvasContextの作成
3. **スタイルガイド**: カラー・タイポグラフィの定義
4. **コンポーネント開発**: 優先度順に実装
5. **テスト実装**: 各Phase完了後にテスト追加

---

**作成日**: 2024年
**更新日**: 随時
**作成者**: Development Team