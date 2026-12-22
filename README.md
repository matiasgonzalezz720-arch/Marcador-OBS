# Marcador

Aplicación web para controlar un marcador deportivo en vivo desde un panel,
mostrar una vista previa y abrir un overlay independiente para capturas o
producción. También permite guardar los partidos en un historial local.

## Funcionalidades

- Configuración de equipos local y visitante.
- Selección de período: 1° tiempo, 2° tiempo, prórroga o penales.
- Cronómetro controlable con iniciar, pausar y reiniciar. La duración mostrada
  en configuración no limita automáticamente el tiempo transcurrido.
- Marcador con botones para sumar o restar goles, sin permitir valores negativos.
- Vista previa integrada del marcador.
- Overlay independiente que puede abrirse en una ventana emergente.
- Sincronización del estado del marcador con el overlay mediante `localStorage`
  y eventos de almacenamiento.
- Guardado de partidos en un historial con fecha, equipos, resultado y período.
- Eliminación del historial completo.
- Inicio de un partido nuevo conservando el historial.
- Diseño adaptable a escritorio y dispositivos móviles.

## Archivos

- `index.html`: panel de control, pestañas de resultados, vista previa y overlay.
- `styles.css`: estilos del panel, marcador, vista previa, overlay y disposición
  responsive.
- `script.js`: estado del partido, cronómetro, marcadores, pestañas, historial,
  persistencia y modo overlay.
- `README.md`: documentación del proyecto.

## Uso

1. Abre `index.html` en un navegador moderno.
2. Introduce los nombres de los equipos y selecciona el período.
3. Usa **Iniciar** para activar el cronómetro y **Pausar** para detenerlo.
4. Ajusta los goles con los botones `+` y `−`.
5. Pulsa **Guardar partido en resultados** para añadir el encuentro al historial.
6. Usa **Abrir overlay** para crear una ventana independiente destinada a
   visualizar el marcador.

La casilla **Mostrar overlay** permite ocultar o mostrar el overlay. La duración
indicada en configuración se muestra en la interfaz, pero el cronómetro actual
funciona como contador de tiempo transcurrido y no aplica automáticamente un
límite de duración.

## Overlay

El botón **Abrir overlay** abre la misma página con el parámetro `overlay=1`.
En ese modo se elimina el panel de control y se muestra únicamente el marcador.

Los cambios realizados en el panel principal se guardan en `localStorage` y el
overlay escucha los eventos de almacenamiento para actualizarse. El navegador
debe permitir ventanas emergentes para que la ventana del overlay pueda abrirse.

## Historial

El historial se guarda en la clave `marcadorMatches` de `localStorage`. Cada
registro contiene fecha, equipos, goles y período. **Eliminar historial** borra
todos los registros. **Nuevo partido** reinicia el cronómetro y el marcador,
pero conserva el historial.

El estado actual del partido se guarda en `marcadorState`, incluyendo equipos,
goles, tiempo transcurrido, período y visibilidad del overlay.

## Tecnologías

HTML, CSS y JavaScript sin dependencias externas ni proceso de compilación.
