# Design Brief · Westeros Royal (Edición Cine HBO · Hielo y Fuego)

## 1. Design Read & Dirección Creativa
> **Reading this as:** Invitación de boda cinematográfica de lujo (temática *Game of Thrones · Hielo y Fuego*) para parejas modernas y sus invitados, con un lenguaje visual **HBO Dark-Cinema + Apple Fluid-Motion**, bloqueada en modo oscuro obsidiana puro, con arte fotorrealista de dragones y fortalezas, heráldica monocromática en oro champaña/acero valyrio y física de movimiento fluida.

- **Estilo / Vibe**: Dark Cinema Editorial (inspirado en las 3 referencias: *Dragon Capital* minimalismo monumental + *Game of Thrones* oscuro con marco champaña y escudos monocromáticos + *HBO King of the Night* póster ultra-limpio).
- **Inspiración principal**: `design/references/moodboard.jpg`
- **Dials (`design-taste-frontend`)**: `DESIGN_VARIANCE: 8` · `MOTION_INTENSITY: 7` · `VISUAL_DENSITY: 3`
- **Page Theme Lock**: **100% Modo Oscuro Obsidiana** en toda la invitación. Sin cajas beige/pergamino pegadas que rompan la inmersión cinematográfica.

## 2. Tokens Visuales Clave
- **Paleta de Colores (Bloqueo Oscuro Cinematográfico)**:
  - Fondo Principal (Obsidiana Puro): `#060709`
  - Superficie Elevada (Piedra Forjada): `#0D0F14`
  - Superficie Translúcida (Vidrio Ahumado estilo Apple): `rgba(14, 16, 22, 0.72)` con `backdrop-filter: blur(20px)` y borde `1px` `rgba(200, 173, 126, 0.22)`
  - Acento Principal (Oro Champaña Forjado): `#C8AD7E` / Brillo `#EAD7B2`
  - Acento Secundario Contextual (Hielo Stark / Fuego Targaryen): Acero Valyrio `#9DB6CC` · Brasa Dragón `#C85328` (solo en partículas y auras sutiles, nunca chillón)
  - Texto Principal: `#F3EFE6`
  - Texto Secundario: `#9E9990`
- **Tipografías (Google Fonts)**:
  - Display / Títulos Cinematográficos: `Cinzel` (tracking refinado, estilo títulos HBO)
  - Editorial / Nombres & Citas: `Cormorant Garamond` (itálica elegante de boda de lujo)
  - Lectura & UI (Limpia, alta legibilidad): `Plus Jakarta Sans`

## 3. Signature Moments (Interacciones Estrella)
1. **Apertura Cinematográfica de Lacre Real**: Pantalla inmersiva con fotografía macro real de sello de lacre sobre algodón negro; al presionarlo (feedback instantáneo en `pointerdown`), estalla en brasas y revela el Hero con física de resorte Apple.
2. **Hero Dividido Estilo Cine HBO**: Dragón fotorrealista respirando brasas fundido en negro obsidiana a la izquierda + tipografía monumental y barra de escudos monocromáticos a la derecha.
3. **Motor Atmosférico Canvas 3D**: Brasas de fuego real y neblina/escarcha norteña con profundidad Z y parallax suave al puntero y scroll, que se adapta si el invitado jura lealtad a Casa Stark, Casa Targaryen o la Alianza.
4. **Cajón Interactivo / Lightbox con Gestos Apple**: Físicas de resorte (`damping` / `velocity`), arrastre táctil con rubber-banding y navegación por teclado.
