# Atlas Atómico 3D

Explorador interactivo de los **118 elementos químicos de la tabla periódica (IUPAC)** con modelos tridimensionales detallados generados en tiempo real mediante **Three.js**, simulador térmico de estados de la materia y gráficos de tendencias periódicas.

## Características principales

- **Introducción interactiva con vista 3D en vivo**: Navega por Carbono, Neón y Oro directamente en portada con cambio instantáneo entre modelo de Bohr, orbitales cuánticos y red cristalina.
- **Tabla Periódica completa (Z=1 a Z=118)**:
  - Búsqueda por nombre en español, símbolo químico o número atómico.
  - Filtros por serie química y estado físico.
  - **Simulador térmico (`0 K – 6000 K`)** que calcula en tiempo real qué elementos son sólidos, líquidos o gases a la temperatura seleccionada.
- **Estudio Atómico 3D detallado (4 modos para cada elemento)**:
  1. **Modelo Bohr 3D**: Núcleo compuesto con protones y neutrones distribuidos en esfera de Fibonacci (`InstancedMesh`), anillos orbitales inclinados y electrones orbitando con capa de valencia destacada.
  2. **Orbitales Cuánticos (`s`, `p`, `d`, `f`)**: Armónicos esféricos tridimensionales con ejes cartesianos de referencia y nube de probabilidad electrónica.
  3. **Cristal y Muestra**: Pedestal museográfico calibrado con placa grabada y celda unidad cristalina (`BCC`, `FCC`, `HCP`, `Diamante`, `SC`, molecular) o ampolla sellada de borosilicato para gases nobles/halógenos.
  4. **Capas Explosionadas**: Separación axial suave por niveles energéticos (`K`, `L`, `M`, `N`, `O`, `P`, `Q`).
  - Incluye inspección por cursor (*raycasting*), atajos de teclado (`H` para modo cine, `←` / `→` para cambiar de elemento) y **exportación de captura 3D en PNG**.
- **Tendencias Periódicas**: Gráfico comparativo interactivo de radio atómico, electronegatividad, energía de ionización, punto de fusión y densidad.

## Stack tecnológico

- **React 19** + **TypeScript**
- **Three.js** (PBR `MeshPhysicalMaterial`, `RoomEnvironment`, `InstancedMesh`, `OrbitControls`)
- **Tailwind CSS v4**
- **Vite 8** + **Lucide React**

## Desarrollo local

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo en http://localhost:3000
npm run dev

# 3. Verificar tipos y compilar para producción
npm run lint
npm run build
```

## Publicar en GitHub y GitHub Pages

Este repositorio ya incluye el flujo automático `.github/workflows/deploy.yml` y la configuración de rutas relativas en `vite.config.ts`. Para subirlo a tu cuenta de GitHub:

```bash
git init
git add .
git commit -m "Atlas Atómico 3D: versión inicial lista para GitHub"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/atlas-atomico-3d.git
git push -u origin main
```

Después de subirlo, ve a **Settings → Pages** en tu repositorio de GitHub y selecciona **Source: GitHub Actions**. El sitio se compilará y publicará automáticamente en cada `push` a `main`.

## Licencia

Distribuido bajo licencia Apache 2.0. Consulta el archivo `LICENSE` para más detalles.
