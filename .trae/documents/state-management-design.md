# Stitchify 2D - 状態管理設計書

## 🎯 概要
このドキュメントは、Stitchify 2D Mobile Design Toolの状態管理アーキテクチャを定義します。

---

## 🏗️ 状態管理アーキテクチャ

### グローバル状態構造
```typescript
interface AppState {
  // キャンバス状態
  canvas: CanvasState;
  
  // レイヤー状態
  layers: LayerState;
  
  // UI状態
  ui: UIState;
  
  // 履歴状態
  history: HistoryState;
  
  // 非同期状態
  async: AsyncState;
  
  // ユーザー状態
  user: UserState;
}
```

---

## 📋 状態定義

### 1. キャンバス状態 (CanvasState)
```typescript
interface CanvasState {
  // 基本プロパティ
  dimensions: {
    width: number;  // 390 (iPhone 16)
    height: number; // 844 (iPhone 16)
    scale: number;  // 0.85 - 2.5
  };
  
  // モックアップ
  mockup: {
    id: string | null;
    name: string | null;
    frontImage: string | null;
    backImage: string | null;
    color: string; // #FFFFFF
    view: 'front' | 'back';
    category: string | null;
  };
  
  // キャンバス位置
  position: {
    x: number;
    y: number;
  };
  
  // ロック状態
  isLocked: boolean;
  
  // ジェスチャ状態
  gestures: {
    isDragging: boolean;
    isPinching: boolean;
    touchPoints: TouchPoint[];
  };
}

interface TouchPoint {
  id: number;
  x: number;
  y: number;
}
```

### 2. レイヤー状態 (LayerState)
```typescript
interface LayerState {
  // デザインレイヤー
  designs: DesignLayer[];
  
  // パーツレイヤー
  parts: PartLayer[];
  
  // テキストレイヤー
  texts: TextLayer[];
  
  // 選択状態
  selectedLayerId: string | null;
  
  // レイヤー順序
  layerOrder: string[];
  
  // 表示/非表示
  visibility: Record<string, boolean>;
}

// ベースレイヤーインターフェース
interface BaseLayer {
  id: string;
  type: 'design' | 'part' | 'text';
  name: string;
  position: {
    x: number;
    y: number;
  };
  scale: number;
  rotation: number;
  opacity: number;
  locked: boolean;
  createdAt: string;
  updatedAt: string;
}

// デザインレイヤー
interface DesignLayer extends BaseLayer {
  type: 'design';
  assetId: string;
  url: string;
  originalSize: {
    width: number;
    height: number;
  };
  processedUrl?: string; // 背景除去後
}

// パーツレイヤー
interface PartLayer extends BaseLayer {
  type: 'part';
  partType: 'logo' | 'patch' | 'tag' | 'button' | 'zipper';
  assetId: string;
  url: string;
  color?: string;
  material?: string;
}

// テキストレイヤー
interface TextLayer extends BaseLayer {
  type: 'text';
  content: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  color: string;
  textAlign: 'left' | 'center' | 'right';
  lineHeight: number;
  letterSpacing: number;
}
```

### 3. UI状態 (UIState)
```typescript
interface UIState {
  // モーダル状態
  modals: {
    mockupSelector: boolean;
    colorPicker: boolean;
    processingConfig: boolean;
    partsLibrary: boolean;
    tagEditor: boolean;
    infoBook: boolean;
    saveDialog: boolean;
    completeDialog: boolean;
  };
  
  // ツールバー状態
  toolbar: {
    activeTool: 'color' | 'processing' | 'parts' | 'tag' | 'save' | 'complete' | null;
    isScrolling: boolean;
    scrollPosition: number;
  };
  
  // 参考写真
  referencePhoto: {
    url: string | null;
    position: {
      x: number;
      y: number;
    };
    size: number; // 40-100px
    isDragging: boolean;
    showLightbox: boolean;
  };
  
  // 通知
  notifications: Notification[];
  
  // ローディング
  loading: {
    isLoading: boolean;
    message: string | null;
    progress: number; // 0-100
  };
  
  // レスポンシブ
  viewport: {
    width: number;
    height: number;
    isMobile: boolean;
    safeArea: {
      top: number;
      bottom: number;
      left: number;
      right: number;
    };
  };
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration: number; // ms
  position: 'top' | 'bottom' | 'center';
}
```

### 4. 履歴状態 (HistoryState)
```typescript
interface HistoryState {
  // 履歴スタック
  stack: HistoryEntry[];
  
  // 現在の位置
  currentIndex: number;
  
  // 最大履歴数
  maxSize: number; // デフォルト: 50
  
  // 一時保存
  tempState: HistoryEntry | null;
}

interface HistoryEntry {
  id: string;
  timestamp: string;
  action: HistoryAction;
  canvas: CanvasState['mockup'];
  layers: {
    designs: DesignLayer[];
    parts: PartLayer[];
    texts: TextLayer[];
  };
  metadata: {
    description: string;
    userAgent: string;
    timestamp: number;
  };
}

type HistoryAction = 
  | 'mockup_changed'
  | 'layer_added'
  | 'layer_removed'
  | 'layer_moved'
  | 'layer_scaled'
  | 'layer_rotated'
  | 'layer_opacity_changed'
  | 'color_changed'
  | 'view_toggled'
  | 'bulk_operation';
```

### 5. 非同期状態 (AsyncState)
```typescript
interface AsyncState {
  // アップロードジョブ
  uploads: Record<string, UploadJob>;
  
  // 画像処理ジョブ
  processing: Record<string, ProcessingJob>;
  
  // プレビュー生成ジョブ
  previews: Record<string, PreviewJob>;
  
  // 保存ジョブ
  saves: Record<string, SaveJob>;
  
  // エラー状態
  errors: AsyncError[];
}

// ベースジョブインターフェース
interface BaseJob {
  id: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number; // 0-100
  createdAt: string;
  updatedAt: string;
  error?: string;
  retryCount: number;
  maxRetries: number;
}

interface UploadJob extends BaseJob {
  type: 'upload';
  file: File;
  presignedUrl: string;
  publicUrl: string;
}

interface ProcessingJob extends BaseJob {
  type: 'processing';
  operation: 'remove_bg' | 'optimize';
  inputAssetId: string;
  outputAssetId?: string;
  result?: any;
}

interface PreviewJob extends BaseJob {
  type: 'preview';
  designId: string;
  view: 'front' | 'back';
  previewUrl?: string;
  thumbnailUrl?: string;
}

interface SaveJob extends BaseJob {
  type: 'save';
  designData: any;
  autoSave: boolean;
}

interface AsyncError {
  id: string;
  jobId: string;
  type: string;
  message: string;
  timestamp: string;
  recoverable: boolean;
}
```

### 6. ユーザー状態 (UserState)
```typescript
interface UserState {
  // ユーザー情報
  profile: UserProfile | null;
  
  // 認証状態
  auth: {
    isAuthenticated: boolean;
    token: string | null;
    expiresAt: string | null;
  };
  
  // 設定
  preferences: UserPreferences;
  
  // 使用状況
  usage: {
    designsCreated: number;
    imagesProcessed: number;
    storageUsed: number; // bytes
    lastActive: string;
  };
  
  // レート制限
  rateLimits: {
    uploads: RateLimitStatus;
    processing: RateLimitStatus;
    previews: RateLimitStatus;
  };
}

interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  plan: 'free' | 'premium' | 'enterprise';
  createdAt: string;
  updatedAt: string;
}

interface UserPreferences {
  // UI設定
  theme: 'light' | 'dark' | 'auto';
  language: string;
  
  // アクセシビリティ
  reduceMotion: boolean;
  highContrast: boolean;
  
  // エディタ設定
  defaultZoom: number;
  snapToGrid: boolean;
  gridSize: number;
  autoSaveInterval: number; // seconds
  
  // 通知設定
  notifications: {
    email: boolean;
    push: boolean;
    autoSave: boolean;
  };
}

interface RateLimitStatus {
  remaining: number;
  resetAt: string;
  window: string; // "1m", "1h", "1d"
}
```

---

## 🔄 状態更新フロー

### 1. キャンバス更新フロー
```typescript
// actions/canvas.ts
export const canvasActions = {
  // モックアップ変更
  setMockup: (mockup: Mockup) => ({
    type: 'CANVAS_SET_MOCKUP',
    payload: mockup
  }),
  
  // ビュー切替
  toggleView: () => ({
    type: 'CANVAS_TOGGLE_VIEW'
  }),
  
  // ズーム変更
  setZoom: (zoom: number) => ({
    type: 'CANVAS_SET_ZOOM',
    payload: Math.max(0.85, Math.min(2.5, zoom))
  }),
  
  // 位置変更
  setPosition: (position: { x: number; y: number }) => ({
    type: 'CANVAS_SET_POSITION',
    payload: position
  }),
  
  // ロック切替
  toggleLock: () => ({
    type: 'CANVAS_TOGGLE_LOCK'
  }),
  
  // カラー変更
  setMockupColor: (color: string) => ({
    type: 'CANVAS_SET_COLOR',
    payload: color
  })
};
```

### 2. レイヤー更新フロー
```typescript
// actions/layers.ts
export const layerActions = {
  // レイヤー追加
  addLayer: (layer: BaseLayer) => ({
    type: 'LAYER_ADD',
    payload: layer
  }),
  
  // レイヤー削除
  removeLayer: (layerId: string) => ({
    type: 'LAYER_REMOVE',
    payload: layerId
  }),
  
  // レイヤー移動
  moveLayer: (layerId: string, position: { x: number; y: number }) => ({
    type: 'LAYER_MOVE',
    payload: { layerId, position }
  }),
  
  // レイヤースケール
  scaleLayer: (layerId: string, scale: number) => ({
    type: 'LAYER_SCALE',
    payload: { layerId, scale }
  }),
  
  // レイヤー回転
  rotateLayer: (layerId: string, rotation: number) => ({
    type: 'LAYER_ROTATE',
    payload: { layerId, rotation }
  }),
  
  // レイヤー選択
  selectLayer: (layerId: string | null) => ({
    type: 'LAYER_SELECT',
    payload: layerId
  })
};
```

### 3. 履歴管理フロー
```typescript
// actions/history.ts
export const historyActions = {
  // Undo
  undo: () => ({
    type: 'HISTORY_UNDO'
  }),
  
  // Redo
  redo: () => ({
    type: 'HISTORY_REDO'
  }),
  
  // 状態保存
  pushState: (action: HistoryAction) => ({
    type: 'HISTORY_PUSH',
    payload: action
  }),
  
  // 履歴クリア
  clearHistory: () => ({
    type: 'HISTORY_CLEAR'
  })
};
```

---

## 🎯 状態管理実装パターン

### 1. Context + Reducer パターン
```typescript
// contexts/AppContext.tsx
import React, { createContext, useContext, useReducer } from 'react';
import { AppState, AppAction } from '../types/state';

const initialState: AppState = {
  canvas: {
    dimensions: { width: 390, height: 844, scale: 1 },
    mockup: {
      id: null,
      name: null,
      frontImage: null,
      backImage: null,
      color: '#FFFFFF',
      view: 'front',
      category: null
    },
    position: { x: 0, y: 0 },
    isLocked: false,
    gestures: {
      isDragging: false,
      isPinching: false,
      touchPoints: []
    }
  },
  layers: {
    designs: [],
    parts: [],
    texts: [],
    selectedLayerId: null,
    layerOrder: [],
    visibility: {}
  },
  ui: {
    modals: {
      mockupSelector: false,
      colorPicker: false,
      processingConfig: false,
      partsLibrary: false,
      tagEditor: false,
      infoBook: false,
      saveDialog: false,
      completeDialog: false
    },
    toolbar: {
      activeTool: null,
      isScrolling: false,
      scrollPosition: 0
    },
    referencePhoto: {
      url: null,
      position: { x: 0, y: 0 },
      size: 64,
      isDragging: false,
      showLightbox: false
    },
    notifications: [],
    loading: {
      isLoading: false,
      message: null,
      progress: 0
    },
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
      isMobile: true,
      safeArea: { top: 16, bottom: 18, left: 0, right: 0 }
    }
  },
  history: {
    stack: [],
    currentIndex: -1,
    maxSize: 50,
    tempState: null
  },
  async: {
    uploads: {},
    processing: {},
    previews: {},
    saves: {},
    errors: []
  },
  user: {
    profile: null,
    auth: {
      isAuthenticated: false,
      token: null,
      expiresAt: null
    },
    preferences: {
      theme: 'light',
      language: 'ja',
      reduceMotion: false,
      highContrast: false,
      defaultZoom: 1,
      snapToGrid: true,
      gridSize: 8,
      autoSaveInterval: 10,
      notifications: {
        email: true,
        push: true,
        autoSave: true
      }
    },
    usage: {
      designsCreated: 0,
      imagesProcessed: 0,
      storageUsed: 0,
      lastActive: new Date().toISOString()
    },
    rateLimits: {
      uploads: { remaining: 20, resetAt: new Date().toISOString(), window: '1m' },
      processing: { remaining: 5, resetAt: new Date().toISOString(), window: '1m' },
      previews: { remaining: 10, resetAt: new Date().toISOString(), window: '1m' }
    }
  }
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'CANVAS_SET_MOCKUP':
      return {
        ...state,
        canvas: {
          ...state.canvas,
          mockup: action.payload
        }
      };
      
    case 'CANVAS_TOGGLE_VIEW':
      return {
        ...state,
        canvas: {
          ...state.canvas,
          mockup: {
            ...state.canvas.mockup,
            view: state.canvas.mockup.view === 'front' ? 'back' : 'front'
          }
        }
      };
      
    case 'LAYER_ADD':
      return {
        ...state,
        layers: {
          ...state.layers,
          [action.payload.type + 's']: [
            ...state.layers[action.payload.type + 's' as keyof typeof state.layers],
            action.payload
          ]
        }
      };
      
    case 'HISTORY_UNDO':
      if (state.history.currentIndex > 0) {
        const previousState = state.history.stack[state.history.currentIndex - 1];
        return {
          ...state,
          canvas: {
            ...state.canvas,
            mockup: previousState.canvas
          },
          layers: previousState.layers,
          history: {
            ...state.history,
            currentIndex: state.history.currentIndex - 1
          }
        };
      }
      return state;
      
    default:
      return state;
  }
}

// Context
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
```

### 2. カスタムフック
```typescript
// hooks/useCanvas.ts
import { useApp } from '../contexts/AppContext';
import { canvasActions } from '../actions/canvas';

export function useCanvas() {
  const { state, dispatch } = useApp();
  
  return {
    canvas: state.canvas,
    setMockup: (mockup: Mockup) => dispatch(canvasActions.setMockup(mockup)),
    toggleView: () => dispatch(canvasActions.toggleView()),
    setZoom: (zoom: number) => dispatch(canvasActions.setZoom(zoom)),
    toggleLock: () => dispatch(canvasActions.toggleLock()),
    setMockupColor: (color: string) => dispatch(canvasActions.setMockupColor(color))
  };
}

// hooks/useLayers.ts
import { useApp } from '../contexts/AppContext';
import { layerActions } from '../actions/layers';

export function useLayers() {
  const { state, dispatch } = useApp();
  
  return {
    layers: state.layers,
    addLayer: (layer: BaseLayer) => dispatch(layerActions.addLayer(layer)),
    removeLayer: (layerId: string) => dispatch(layerActions.removeLayer(layerId)),
    moveLayer: (layerId: string, position: { x: number; y: number }) => 
      dispatch(layerActions.moveLayer(layerId, position)),
    selectLayer: (layerId: string | null) => dispatch(layerActions.selectLayer(layerId))
  };
}

// hooks/useHistory.ts
import { useApp } from '../contexts/AppContext';
import { historyActions } from '../actions/history';

export function useHistory() {
  const { state, dispatch } = useApp();
  
  return {
    history: state.history,
    canUndo: state.history.currentIndex > 0,
    canRedo: state.history.currentIndex < state.history.stack.length - 1,
    undo: () => dispatch(historyActions.undo()),
    redo: () => dispatch(historyActions.redo()),
    pushState: (action: HistoryAction) => dispatch(historyActions.pushState(action))
  };
}
```

---

## 🔄 副作用管理

### 1. 自動保存
```typescript
// effects/autoSave.ts
import { useEffect } from 'react';
import { useApp } from '../contexts/AppContext';

export function useAutoSave() {
  const { state } = useApp();
  
  useEffect(() => {
    const interval = setInterval(() => {
      if (state.canvas.mockup.id) {
        const data = {
          canvas: state.canvas,
          layers: state.layers,
          timestamp: Date.now()
        };
        
        // Save to localStorage
        localStorage.setItem('stitchify_draft', JSON.stringify(data));
        
        // Save to API (if authenticated)
        if (state.user.auth.isAuthenticated) {
          saveToAPI(data);
        }
      }
    }, state.user.preferences.autoSaveInterval * 1000);
    
    return () => clearInterval(interval);
  }, [state.canvas, state.layers, state.user.preferences.autoSaveInterval, state.user.auth.isAuthenticated]);
}
```

### 2. 履歴自動記録
```typescript
// effects/history.ts
import { useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { useHistory } from '../hooks/useHistory';

export function useHistoryTracking() {
  const { state } = useApp();
  const { pushState } = useHistory();
  
  useEffect(() => {
    // Track significant changes
    const unsubscribe = state.subscribe((prevState, nextState) => {
      if (shouldRecordHistory(prevState, nextState)) {
        pushState({
          type: getHistoryActionType(prevState, nextState),
          timestamp: Date.now(),
          description: getHistoryDescription(prevState, nextState)
        });
      }
    });
    
    return unsubscribe;
  }, [pushState]);
}

function shouldRecordHistory(prev: AppState, next: AppState): boolean {
  // Mockup changed
  if (prev.canvas.mockup.id !== next.canvas.mockup.id) return true;
  
  // Layer count changed
  if (prev.layers.designs.length !== next.layers.designs.length) return true;
  if (prev.layers.parts.length !== next.layers.parts.length) return true;
  if (prev.layers.texts.length !== next.layers.texts.length) return true;
  
  // Significant property changes
  // ... more logic
  
  return false;
}
```

---

## 🧪 テスト戦略

### 1. 状態管理テスト
```typescript
// __tests__/state/canvas.test.ts
describe('Canvas State', () => {
  it('should toggle view correctly', () => {
    const initialState = {
      canvas: {
        mockup: { view: 'front' }
      }
    };
    
    const action = { type: 'CANVAS_TOGGLE_VIEW' };
    const newState = appReducer(initialState, action);
    
    expect(newState.canvas.mockup.view).toBe('back');
  });
  
  it('should limit zoom range', () => {
    const action = { 
      type: 'CANVAS_SET_ZOOM',
      payload: 3.0 // exceeds max
    };
    
    const newState = appReducer(initialState, action);
    expect(newState.canvas.dimensions.scale).toBe(2.5);
  });
});
```

### 2. 履歴管理テスト
```typescript
// __tests__/state/history.test.ts
describe('History State', () => {
  it('should undo correctly', () => {
    const stateWithHistory = {
      history: {
        stack: [state1, state2, state3],
        currentIndex: 2
      }
    };
    
    const action = { type: 'HISTORY_UNDO' };
    const newState = appReducer(stateWithHistory, action);
    
    expect(newState.history.currentIndex).toBe(1);
    expect(newState.layers).toEqual(state2.layers);
  });
  
  it('should not undo beyond start', () => {
    const stateAtStart = {
      history: {
        stack: [state1],
        currentIndex: 0
      }
    };
    
    const action = { type: 'HISTORY_UNDO' };
    const newState = appReducer(stateAtStart, action);
    
    expect(newState.history.currentIndex).toBe(0);
  });
});
```

---

## 📊 パフォーマンス最適化

### 1. メモ化
```typescript
// components/Canvas.tsx
import React, { memo } from 'react';
import { useCanvas } from '../hooks/useCanvas';

export const Canvas = memo(function Canvas() {
  const { canvas } = useCanvas();
  
  return (
    <div className="canvas">
      <MockupImage mockup={canvas.mockup} />
      <Layers layers={canvas.layers} />
    </div>
  );
});

// components/MockupImage.tsx
export const MockupImage = memo(function MockupImage({ mockup }: { mockup: Mockup }) {
  return (
    <img 
      src={mockup.view === 'front' ? mockup.frontImage : mockup.backImage}
      alt={mockup.name}
      style={{ backgroundColor: mockup.color }}
    />
  );
}, (prevProps, nextProps) => {
  return prevProps.mockup.id === nextProps.mockup.id &&
         prevProps.mockup.view === nextProps.mockup.view &&
         prevProps.mockup.color === nextProps.mockup.color;
});
```

### 2. バーチャルスクロール
```typescript
// components/LayerList.tsx
import { FixedSizeList } from 'react-window';

export function LayerList({ layers }: { layers: BaseLayer[] }) {
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => (
    <div style={style}>
      <LayerItem layer={layers[index]} />
    </div>
  );
  
  return (
    <FixedSizeList
      height={400}
      itemCount={layers.length}
      itemSize={60}
      width="100%"
    >
      {Row}
    </FixedSizeList>
  );
}
```

---

## 🔮 将来の拡張

### 1. WebSocket リアルタイム更新
```typescript
// hooks/useRealtime.ts
export function useRealtime() {
  const { dispatch } = useApp();
  
  useEffect(() => {
    const ws = new WebSocket(WEBSOCKET_URL);
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case 'JOB_UPDATE':
          dispatch({
            type: 'ASYNC_JOB_UPDATE',
            payload: data.payload
          });
          break;
          
        case 'COLLAB_UPDATE':
          dispatch({
            type: 'COLLAB_LAYER_UPDATE',
            payload: data.payload
          });
          break;
      }
    };
    
    return () => ws.close();
  }, [dispatch]);
}
```

### 2. 永続化戦略
```typescript
// utils/persistence.ts
export function createPersistor(key: string) {
  return {
    save: (state: AppState) => {
      localStorage.setItem(key, JSON.stringify(state));
    },
    
    load: (): AppState | null => {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    },
    
    clear: () => {
      localStorage.removeItem(key);
    }
  };
}
```

---

**作成日**: 2024年  
**バージョン**: 1.0.0  
**最終更新**: 随時