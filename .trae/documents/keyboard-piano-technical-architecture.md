## 1. 架构设计

```mermaid
graph TD
  A[用户浏览器] --> B[React前端应用]
  B --> C[Tone.js音频引擎]
  B --> D[Web Audio API]
  C --> E[音频上下文]
  D --> F[扬声器输出]
  
  subgraph "前端层"
    B
    C
    D
  end
  
  subgraph "音频处理层"
    E
    F
  end
```

## 2. 技术描述
- **前端**: React@18 + TypeScript + Vite
- **音频处理**: Tone.js@14 + Web Audio API
- **动画效果**: Framer-motion@10 + CSS3动画
- **状态管理**: React Hooks (useState, useEffect, useRef)
- **初始化工具**: vite-init
- **后端**: 无（纯前端应用）

## 3. 路由定义
| 路由 | 目的 |
|------|------|
| / | 游戏主页面，钢琴演奏界面 |
| /songs | 曲目选择页面，乱弹模式曲目列表 |

## 4. 核心类型定义

### 4.1 音符类型定义
```typescript
interface Note {
  name: string;        // 音符名称 (C4, D#5等)
  frequency: number;     // 频率(Hz)
  key: string;         // 对应键盘按键
  octave: number;      // 八度
  isSharp: boolean;    // 是否为升音
}

interface Song {
  id: string;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  notes: Note[];
  description: string;
}

interface GameState {
  mode: 'normal' | 'chaos';
  currentSong: Song | null;
  currentNoteIndex: number;
  pressedKeys: Set<string>;
  volume: number;
  synthType: 'piano' | 'sine' | 'square';
}
```

### 4.2 音频控制接口
```typescript
interface AudioController {
  playNote(note: Note, duration?: number): void;
  stopNote(note: Note): void;
  setVolume(level: number): void;
  setSynth(type: string): void;
  dispose(): void;
}
```

## 5. 组件架构

```mermaid
graph TD
  A[App] --> B[GameContainer]
  B --> C[PianoKeyboard]
  B --> D[ModeSelector]
  B --> E[NoteDisplay]
  B --> F[VisualEffects]
  B --> G[AudioController]
  
  C --> H[PianoKey]
  F --> I[ParticleSystem]
  F --> J[WaveAnimation]
  G --> K[ToneJSAdapter]
  
  subgraph "UI组件层"
    C
    D
    E
    F
  end
  
  subgraph "音频控制层"
    G
    K
  end
```

## 6. 音频系统设计

### 6.1 音符映射表
```typescript
const KEYBOARD_MAPPING: Record<string, Note> = {
  'KeyA': { name: 'C4', frequency: 261.63, key: 'A', octave: 4, isSharp: false },
  'KeyW': { name: 'C#4', frequency: 277.18, key: 'W', octave: 4, isSharp: true },
  'KeyS': { name: 'D4', frequency: 293.66, key: 'S', octave: 4, isSharp: false },
  // ... 继续映射其他23个键位，覆盖多个八度
};
```

### 6.2 预设曲目数据
```typescript
const PRESET_SONGS: Song[] = [
  {
    id: 'twinkle',
    name: '小星星',
    difficulty: 'easy',
    description: '经典儿童歌曲',
    notes: [
      { name: 'C4', frequency: 261.63, key: 'A', octave: 4, isSharp: false },
      { name: 'C4', frequency: 261.63, key: 'A', octave: 4, isSharp: false },
      { name: 'G4', frequency: 392.00, key: 'H', octave: 4, isSharp: false },
      // ... 完整音符序列
    ]
  },
  // ... 其他预设曲目
];
```

## 7. 状态管理设计

### 7.1 游戏状态管理
```typescript
const useGameState = () => {
  const [mode, setMode] = useState<'normal' | 'chaos'>('normal');
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [currentNoteIndex, setCurrentNoteIndex] = useState(0);
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());
  const [volume, setVolume] = useState(0.7);
  
  const playNextNote = useCallback(() => {
    if (mode === 'chaos' && currentSong) {
      const note = currentSong.notes[currentNoteIndex];
      setCurrentNoteIndex((prev) => (prev + 1) % currentSong.notes.length);
      return note;
    }
    return null;
  }, [mode, currentSong, currentNoteIndex]);
  
  return {
    mode, setMode, currentSong, setCurrentSong,
    currentNoteIndex, setCurrentNoteIndex,
    pressedKeys, setPressedKeys, volume, setVolume,
    playNextNote
  };
};
```

## 8. 音频处理模块

### 8.1 Tone.js集成
```typescript
class ToneJSAdapter implements AudioController {
  private synth: Tone.Synth;
  private volume: Tone.Volume;
  
  constructor() {
    this.volume = new Tone.Volume(-12).toDestination();
    this.synth = new Tone.Synth().connect(this.volume);
    Tone.start();
  }
  
  playNote(note: Note, duration: number = 0.5): void {
    this.synth.triggerAttackRelease(note.name, duration);
  }
  
  setVolume(level: number): void {
    this.volume.volume.value = Tone.gainToDb(level);
  }
  
  dispose(): void {
    this.synth.dispose();
    this.volume.dispose();
  }
}
```

## 9. 视觉效果系统

### 9.1 粒子效果配置
```typescript
interface ParticleConfig {
  count: number;
  colors: string[];
  lifetime: number;
  speed: number;
  size: number;
}

const PARTICLE_EFFECTS: Record<string, ParticleConfig> = {
  'normal': {
    count: 20,
    colors: ['#FF6B6B', '#4ECDC4', '#45B7D1'],
    lifetime: 1000,
    speed: 2,
    size: 4
  },
  'chaos': {
    count: 50,
    colors: ['#FF00FF', '#00FFFF', '#FFFF00'],
    lifetime: 2000,
    speed: 4,
    size: 6
  }
};
```

## 10. 性能优化策略

### 10.1 音频优化
- 使用音频上下文池管理多个音频实例
- 实现音频资源的预加载和缓存
- 使用Web Workers处理复杂的音频计算

### 10.2 渲染优化
- 使用React.memo优化组件重渲染
- 实现虚拟化技术处理大量粒子效果
- 使用requestAnimationFrame优化动画性能

### 10.3 内存管理
- 及时清理音频上下文和事件监听器
- 实现粒子系统的自动回收机制
- 使用WeakMap管理临时对象引用