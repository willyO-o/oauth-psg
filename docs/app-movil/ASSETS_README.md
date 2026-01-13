# Notas sobre Assets de la App Móvil

## 📌 Información Importante

Los archivos de assets (imágenes) en `app-movil/assets/` son placeholders de texto.

Para que la aplicación funcione correctamente en producción, necesitas reemplazarlos con imágenes reales.

## 🖼️ Assets Requeridos

### 1. icon.png
- **Ubicación**: `app-movil/assets/icon.png`
- **Tamaño**: 1024x1024 px
- **Formato**: PNG con transparencia
- **Uso**: Icono principal de la aplicación
- **Recomendación**: Logo de tu aplicación en formato cuadrado

### 2. splash.png
- **Ubicación**: `app-movil/assets/splash.png`
- **Tamaño**: 1242x2436 px (o mayor)
- **Formato**: PNG
- **Uso**: Pantalla de inicio (splash screen)
- **Recomendación**: Fondo con logo centrado

### 3. adaptive-icon.png
- **Ubicación**: `app-movil/assets/adaptive-icon.png`
- **Tamaño**: 1024x1024 px
- **Formato**: PNG con transparencia
- **Uso**: Icono adaptativo para Android
- **Recomendación**: Logo que se vea bien con diferentes formas (círculo, cuadrado)

### 4. favicon.png
- **Ubicación**: `app-movil/assets/favicon.png`
- **Tamaño**: 48x48 px (o mayor)
- **Formato**: PNG
- **Uso**: Favicon para la versión web
- **Recomendación**: Versión simplificada del logo

## 🎨 Cómo Crear los Assets

### Opción 1: Usar Herramientas en Línea

1. **App Icon Generator**:
   - https://www.appicon.co/
   - Sube tu logo y genera todos los tamaños

2. **Makeappicon**:
   - https://makeappicon.com/
   - Genera iconos para iOS y Android

### Opción 2: Usar Herramientas de Diseño

1. **Figma** (gratis):
   - Crear artboard de 1024x1024
   - Diseñar el icono
   - Exportar como PNG

2. **Canva** (gratis):
   - Usar plantillas para iconos de app
   - Personalizar con tu marca
   - Descargar en PNG

### Opción 3: Contratar un Diseñador

- **Fiverr**: A partir de $5
- **99designs**: Concursos de diseño
- **Upwork**: Diseñadores freelance

## 📐 Especificaciones Detalladas

### icon.png
```
Tamaño: 1024x1024 px
Resolución: 72 DPI o superior
Formato: PNG-24 con canal alpha
Fondo: Transparente o color sólido
Padding: ~5% desde los bordes
```

### splash.png
```
Tamaño: 1242x2436 px (iPhone 13 Pro Max)
Resolución: 72 DPI o superior
Formato: PNG-24
Fondo: Color sólido o gradiente
Contenido: Logo centrado (máximo 40% del alto)
```

### adaptive-icon.png
```
Tamaño: 1024x1024 px
Resolución: 72 DPI o superior
Formato: PNG-24 con canal alpha
Área segura: Círculo interior de 66% (676x676 px)
Fondo: Transparente
```

### favicon.png
```
Tamaño: 48x48 px (mínimo), 512x512 px (recomendado)
Resolución: 72 DPI
Formato: PNG-24
Fondo: Transparente o color sólido
```

## 🚀 Reemplazar los Assets

1. Crea o descarga tus imágenes
2. Reemplaza los archivos en `app-movil/assets/`
3. Asegúrate de que los nombres coincidan exactamente
4. Reinicia el servidor de Expo: `npm start`

## ⚠️ Notas Importantes

- **NO** cambies los nombres de los archivos
- Mantén las proporciones cuadradas (1:1) para iconos
- Usa imágenes de alta calidad
- Evita texto pequeño en los iconos
- Prueba cómo se ven en diferentes dispositivos

## 🔄 Durante el Desarrollo

Mientras desarrollas, los placeholders de texto funcionan bien. Pero antes de:
- Publicar en tiendas
- Mostrar a clientes
- Hacer demos
- Build de producción

**¡Asegúrate de reemplazar todos los assets con imágenes reales!**

## 📱 Vista Previa de Assets

Para ver cómo se verán tus assets:

```bash
cd app-movil
npx expo-asset-generator --icon ./assets/icon.png
```

## 🎨 Paleta de Colores Actual

La app usa esta paleta (puedes usarla en tus assets):

```
Primario: #e94560 (Rojo/Rosa)
Secundario: #0f3460 (Azul Oscuro)
Fondo: #1a1a2e (Azul Muy Oscuro)
Acento: #16213e (Azul Medio)
Texto: #ffffff (Blanco)
Texto Secundario: #a8a8a8 (Gris)
```

## 📚 Recursos Útiles

- [Expo Asset System](https://docs.expo.dev/guides/assets/)
- [iOS App Icon Guidelines](https://developer.apple.com/design/human-interface-guidelines/app-icons)
- [Android Icon Guidelines](https://developer.android.com/guide/practices/ui_guidelines/icon_design_adaptive)
- [Material Design Icons](https://material.io/design/iconography)

## 🆘 ¿Necesitas Ayuda?

Si no tienes recursos de diseño:
1. Usa un generador de logos: https://www.canva.com/create/logos/
2. Usa iniciales de tu app en un fondo de color
3. Usa iconos de Font Awesome o Material Icons

## ✅ Checklist antes de Publicar

- [ ] icon.png reemplazado con imagen real
- [ ] splash.png reemplazado con imagen real
- [ ] adaptive-icon.png reemplazado con imagen real
- [ ] favicon.png reemplazado con imagen real
- [ ] Todas las imágenes tienen las dimensiones correctas
- [ ] Las imágenes se ven bien en dispositivos de prueba
- [ ] Los colores coinciden con la marca
- [ ] No hay texto ilegible en los iconos

---

**Recuerda**: Los assets son la primera impresión de tu app. ¡Invierte tiempo en hacerlos bien! 🎨
