# ♞ [Coipo Chess - offline](https://coiponorte.github.io/Coipo-Chess-offline/)

> **Ajedrez libre — Por amor al arte 🇨🇱**

Plataforma de ajedrez gratuita y open source, inspirada en Chess.com y Lichess, con identidad propia. Nombrada en honor al **Coipo** (*Myocastor coypus*), el roedor semiacuático nativo de Chile 🦫.

![Coipo Chess](public/favicon.png)

---

## ✨ Características

### ♟️ Juega vs Computadora
- **5 niveles de IA**: Beginner (~400 ELO) → Expert (~2000 ELO)
- Motor con evaluación posicional, tablas pieza-casilla, alfa-beta pruning y ordenamiento de movimientos
- Elige color (blancas/negras) y control de tiempo
- Drag & drop + tap para mover piezas
- Animaciones de deslizamiento suave en cada movimiento
- Sonido de movimiento y captura via Web Audio API
- Deshacer movimiento, voltear tablero, resignar, nueva partida

### 🧩 Puzzles
- Colección de puzzles tácticos con ratings variados
- **Multi-movimiento**: secuencias de jugador → oponente → jugador
- **Pista**: resalta la casilla de la pieza que debes mover
- **Ver solución**: reproduce toda la secuencia animada paso a paso
- Sistema de rating personal (+15 por acierto, -10 por error)
- Racha de puzzles consecutivos correctos

### 📚 Aprende
- Lecciones interactivas con tablero visual en cada paso
- **Piezas**: Peón, Caballo, Alfil, Torre, Dama, Rey
- **Tácticas**: Horquilla (Fork), Clavada (Pin), Enfilada (Skewer)
- Mini tablero preview en cada tarjeta del catálogo
- Navegación paso a paso con indicadores de progreso

### 🎨 Editor de Tablero (Pixel Art)
- Cuadrícula 16×16 para diseñar tiles de casillas claras y oscuras
- Herramientas: Lápiz, Borrador, Relleno
- Paleta de 25 colores + selector de color personalizado
- Preview en vivo del tablero completo 8×8
- Exportar como PNG (512×512)

### ✏️ Editor de Piezas (Pixel Art)
- Cuadrícula 16×16 por pieza
- 6 tipos × 2 colores = 12 piezas editables
- Fondo de transparencia (checkerboard)
- Herramientas: Lápiz, Borrador, Relleno, Espejo horizontal
- Exportar individual o set completo como PNG
- Sets nombrados para organización

---

## 🎨 Identidad Visual

| Elemento | Color |
|---|---|
| Fondo principal | `#090908` (casi negro cálido) |
| Superficies | `#1c1916` → `#2b251f` (marrones oscuros) |
| Acento principal | `#f97316` (naranja Coipo) |
| Casilla clara | `#f5e6d3` (crema pastel) |
| Casilla oscura | `#b08968` (café cálido) |
| Piezas propias | Crema/tan (`#f5e6d3`) |
| Piezas rivales | Naranja (`#ea580c`) |
| Texto principal | `#f5e6d3` |

---

## 📱 Responsive & Mobile-First

- Diseño orientado a móvil con headers compactos
- Tablero se adapta automáticamente al viewport
- Controles touch-friendly con tamaños mínimos de 40px
- Prevención de zoom accidental
- Safe areas para dispositivos con notch
- Layout landscape para tablets
- Sidebar desktop con historial de movimientos

---

## 🛠️ Stack Técnico

| Tecnología | Uso |
|---|---|
| **React 19** | UI components |
| **TypeScript** | Type safety |
| **Vite 7** | Build tool |
| **Tailwind CSS 4** | Styling |
| **Zustand** | State management |
| **chess.js** | Lógica de ajedrez |
| **Lucide React** | Iconos SVG |
| **IndexedDB (idb)** | Persistencia local |
| **Web Audio API** | Sonidos |

---

## 🚀 Desarrollo

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo
npm run dev

# Build de producción
npm run build

# Preview del build
npm run preview
```

---

## 📂 Estructura

```
src/
├── components/
│   ├── ChessBoard.tsx      # Tablero con animaciones y drag&drop
│   ├── ChessPieces.tsx     # Piezas SVG personalizadas
│   ├── GameScreen.tsx      # Pantalla de juego vs IA
│   ├── PuzzleScreen.tsx    # Pantalla de puzzles
│   ├── LearnScreen.tsx     # Pantalla de aprendizaje
│   ├── MainMenu.tsx        # Menú principal
│   ├── MoveHistory.tsx     # Lista de movimientos
│   ├── PixelBoardEditor.tsx # Editor pixel art tablero
│   └── PixelPieceEditor.tsx # Editor pixel art piezas
├── engine/
│   └── chessAI.ts          # Motor de IA con minimax + alpha-beta
├── store/
│   ├── gameStore.ts        # Estado del juego
│   ├── puzzleStore.ts      # Estado de puzzles
│   └── db.ts               # IndexedDB persistence
├── App.tsx
├── main.tsx
└── index.css               # Sistema de diseño CSS
```

---

## 🧩 Agregar Assets Personalizados

### Tableros
Exporta desde el Board Editor o coloca PNGs en `public/boards/`:
```
public/boards/
├── mi-tablero.png     # 512×512 recommended
└── madera-oscura.png
```

### Piezas
Exporta desde el Piece Editor o crea carpetas en `public/pieces/`:
```
public/pieces/
└── MiSet/
    ├── white_king.png
    ├── white_queen.png
    ├── black_king.png
    └── ...
```

---

## 🇨🇱 Sobre el Coipo

El **Coipo** (*Myocastor coypus*), también conocido como *nutria*, es un roedor semiacuático originario de Sudamérica. En Chile habita ríos, lagos y humedales desde la Región de Coquimbo hasta la Región de Los Lagos. Es un animal sociable, herbívoro y excelente nadador.

Este proyecto lleva su nombre como símbolo de la fauna chilena y el espíritu libre del software open source.

---

## 📄 Licencia

Free & Open Source — Por amor al arte ♟️🇨🇱

---

*Made with ♥ in Chile*
