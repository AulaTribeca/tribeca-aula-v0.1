# Protocolo de producción de recursos educativos de Tribeca Aula

Versión 1.2 · 30 de diciembre de 2026

## 1. Fundamentación y alcance
Aplicar a los recursos nuevos y revisiones, manuales o programados. Identificar centro, curso, materia, lengua, libro y edición, unidad, temario, conocimientos previos, objetivos, fecha y formato real de evaluación. Comprobar la clase y asignatura exactas y evitar duplicados. Si faltan fuentes fiables, indicar qué falta; nunca atribuir contenidos a una unidad por intuición. Utilizar materiales originales y fuentes autorizadas, citar cuando corresponda y respetar los derechos de autor. Adaptar al nivel y necesidades sin infantilizar ni etiquetar al alumno.

## 2. Nomenclatura, iconografía y orden
Título corto, descriptivo, estable y sin códigos técnicos, versiones, nombres de archivo, siglas internas, numeración artificial ni repetición de centro/curso/unidad. Usar “Taller de vocabulario”, “Taller de gramática”, “Repaso y diagnóstico inicial”, “Taller de destrezas comunicativas”, “Ronda relámpago”, “Simulacro de examen · Nivel 1/2/3”, “Laboratorio · …”, “Mapa interactivo · …”, “Línea temporal · …”, “Tutorial · …”, “Gráfico interactivo · …”, “Guía de estudio · …”. En inglés, Reading, Listening, Writing y Speaking son denominaciones curriculares aceptadas; mantener consistencia y no mezclar idiomas arbitrariamente. Respetar la lengua didáctica de la materia (incluido gallego). Usar el prefijo pedagógico para clasificación e icono de navegación (v295); los nombres no deben cambiar el tipo técnico necesario para el visor. Orden lógico con sort_order/display_order, no códigos en los títulos. En unidades de tres recursos utilizar exactamente «Secuencia didáctica», «Actividades de consolidación» y «Simulacro de examen», con los tipos e iconos correspondientes; el título de la unidad se muestra aparte, no se repite en los recursos. Studygram es exclusivamente una opción estética, nunca parte del título. Evitar duplicar lecturas, audios y tareas entre materiales o bloques de un mismo examen. No modificar IDs ni registros históricos al renombrar.

## 3. Diseño instruccional y selección de medios
No aplicar una plantilla universal ni confundir cantidad de recursos con calidad. Analizar objetivos y obstáculos, seleccionar el medio adecuado y justificarlo por su función: explicación, modelado, práctica, experimentación, representación, recuperación, transferencia o evaluación. Secuencia orientativa: diagnóstico cuando proceda, explicación/guía, ejemplos resueltos, práctica guiada con retirada gradual de ayudas, práctica autónoma, recuperación espaciada, simulacros y revisión de errores.
- Matemáticas: fracciones verticales, notación correcta, procedimientos paso a paso, manipuladores, gráficos y geometría dinámica cuando ayuden; ejercicios de cálculo y razonamiento con variantes válidas.
- Física y química: laboratorio virtual 2D/3D, tabla periódica interactiva, representaciones moleculares, variables manipulables, conservación y unidades, experimentos seguros, ecuaciones animadas y ajustes verificables.
- Biología: diagramas anatómicos etiquetables, relaciones estructura-función, procesos secuenciados, sistemas y simulaciones cuando sean pertinentes.
- Geografía e historia: cartografía y mapas interactivos, líneas temporales con fechas verificadas, fuentes, comparaciones, relaciones causa-consecuencia, contextos y preguntas de interpretación.
- Lenguas: vocabulario con tarjetas de formato uniforme, traducción y pronunciación real cuando proceda; talleres de gramática y sintaxis, lectura, escritura, oralidad, comprensión auditiva; listenings naturales, reproductor clásico, transcripción desplegable y no visible durante evaluación si da pistas. No usar audio robótico como sustituto de una grabación natural; si falta voz apropiada, declarar limitación.
- Tecnología: mecanismos y circuitos interactivos, simuladores y representaciones espaciales funcionales, no solo decorativas.
- Primaria: andamiaje, instrucciones breves, apoyos visuales, interacción táctil, ritmo y motivación ajustados a edad; cuando se soliciten personajes o sprites, utilizar material con derechos adecuados. No usar gamificación como sustituto de aprendizaje.
Añadir vídeos, audio, animaciones, mapas, gráficos, ejes temporales, diagramas, talleres, tarjetas, microsimulaciones y tutoriales cuando aporten valor real. No inventar enlaces ni afirmar que se creó audio/vídeo si no existe; no incrustar elementos externos sin comprobar accesibilidad, derechos y pertinencia.

## 4. Evaluación y feedback
Ejercicios originales con formatos semejantes a los del libro/examen, no solo opción múltiple. Variar completar, transformar, relacionar, ordenar, clasificar, redactar, calcular, interpretar y resolver según materia. Evitar pistas involuntarias: patrones de respuestas, soluciones en instrucciones, traducciones que revelen respuestas, preguntas ambiguas o distractores absurdos. Simulacros graduados con cobertura completa y dificultad real: nivel 1 fundamentos, nivel 2 aplicación y nivel 3 transferencia y razonamiento. Cuando proceda y según encargo: examen de 50 minutos con 10 ejercicios de 5–10 apartados (ajustar carga; primaria según edad, no imponer este formato universal). En práctica, feedback inmediato, explicaciones específicas y reintentos; en simulacro, separar práctica formativa de evaluación, ofrecer resultado/solucionario al finalizar, sin pistas antes de responder. Puntuación verificable sobre 10, ponderaciones explícitas y suma correcta; contemplar respuestas equivalentes, acentos/ortografía cuando son objeto de evaluación, decimales/unidades, tolerancia y crédito parcial si corresponde. Escritura y oralidad abiertas: rúbrica y ejemplos, revisión docente; no fingir evaluación automática fiable. Solucionario completo y paso a paso conciso en matemáticas. PDF imprimible cuando se solicite o aporte valor.

## 5. Experiencia y accesibilidad
Minimal premium académico, identidad Tribeca, coherencia, jerarquía, nada de marcos gigantes, cabeceras redundantes, márgenes excesivos, scroll horizontal o hover indispensable. Mobile/tablet first y escritorio; aprovechar espacio, índice útil y scroll vertical continuo en las secuencias didácticas, instrucciones breves, estado/progreso claro, conservar posición y respuestas al volver si es posible. Interacción táctil y teclado, objetivos cómodos, contraste, etiquetas, foco, alternativas accesibles, reducción de movimiento, no depender solo del color. No recortar contenidos para ocultar desbordes. Repetición significativa y variación, feedback no punitivo y gamificación sobria apropiada al nivel.

## 6. Implementación, validación y revisión
HTML/CSS/JS autónomo, sin secretos, datos personales ni dependencias externas no autorizadas; si un recurso necesita archivos multimedia, paquete completo privado y verificado, no simular que existe. Comprobar compatibilidad con el visor y el mecanismo de progreso existente, incluidas pruebas de reintento, puntuación, persistencia, navegación y finalización; usar el puente documentado, no inventar API. Validar todas las respuestas, notación, cálculos, fechas, conceptos, ortografía, gramática y referencias. Probar en móvil, tablet y escritorio con anchuras representativas (320, 390, 768, 1280 px), teclado, accesibilidad, navegación y desbordes; declarar pruebas no realizadas. Si un ejercicio usa aleatoriedad, verificar que no produzca casos imposibles. No publicar borradores ni datos privados en repositorios públicos. En encargos automáticos, guardar únicamente borradores revisables en la bandeja docente según el flujo autorizado; publicar solo tras autorización expresa de la profesora. No enviar correos ni cambiar notas, pagos, asistencia, registros o permisos. Informar de bloqueos reales y no afirmar que se ha comprobado algo sin hacerlo.

## 7. Puerta de calidad
Antes de entregar: confirmar destino y temario; revisar cobertura y pertinencia de formatos; revisar títulos, iconos y orden; validar respuestas y puntuación; revisar experiencias de práctica y examen; comprobar responsividad y funcionamiento; verificar archivos y multimedia; controlar privacidad, autoría y accesibilidad; registrar pendientes y no confundir borrador, autorización y publicación.

## 8. Selección de encargos a partir de exámenes
Los registros del calendario se conservan íntegros, independientemente de que generen recursos. Excluir las pruebas orales como desencadenantes automáticos de desarrollo y los exámenes de Música si no se ha recibido material de referencia suficiente. Respetar el ámbito individual de apoyo fijado por la docente (por ejemplo, alumnado con apoyo exclusivo en Matemáticas); consultar las instrucciones privadas vigentes, nunca incluir nombres de estudiantes en repositorios públicos. Aplicar estas exclusiones sin impedir el desarrollo de materiales de la misma materia para otros alumnos cuando exista un encargo válido independiente. En la planificación docente identificar siempre centro, curso y, en registros individuales, el alumno; no inventar asignaciones si los datos son ambiguos.

## 9. Secuencia, superficie útil y reanudación (v303)
Un recurso es un recorrido didáctico, no una colección de tarjetas y contenidos. Explicitar objetivo y prerrequisitos, ordenar bloques de menor a mayor complejidad, enlazar conceptos y pasar de comprensión a ejemplo, práctica, revisión y transferencia. Evitar menús iniciales interminables y saltos no justificados; ofrecer un itinerario recomendado y acceso directo a bloques mediante índice. Las secuencias didácticas deben ser de scroll vertical continuo: todo el itinerario es accesible en la misma página, sin dividirlo en pantallas obligatorias ni botones de avance. Las actividades de práctica y los simulacros pueden adoptar otros patrones cuando la tarea lo justifique. Separar apoyos opcionales del itinerario evaluable. En el visor el título y contexto de la publicación ya existen: no repetir cabeceras de centro/curso/asignatura ni títulos gigantes dentro del HTML. Evitar panel dentro de panel, bordes y márgenes redundantes; reservar la mayor superficie a la actividad, con una pregunta por pantalla solo en actividades independientes cuando resulte útil, nunca para segmentar una secuencia didáctica.
El guardado es requisito funcional en los nuevos recursos con estado. En HTML embebido compatible con v303, usar window.TribecaResourceState?.load() al inicializar y window.TribecaResourceState?.save(estadoSerializable, porcentajeReal) después de cada cambio significativo. El estado incluye versión de esquema, unidad/pregunta seleccionada, semilla o conjunto exacto de preguntas y opciones, respuestas, intentos, puntuación, retroalimentación, fase y elementos manipulados pertinentes; rehidratar el modelo de JavaScript antes de renderizar, no solo el DOM. El porcentaje refleja avance real, no meramente el número de campos presentes. No guardar datos personales ni credenciales. Mantener el recurso utilizable si el puente no existe; no afirmar persistencia remota si no está disponible. Antes de publicar comprobar cerrar y reabrir a mitad de actividad, reanudar la misma pregunta sin cambiar opciones, conservar respuestas y puntuación, y reinicio explícito. No sustituir avances anteriores sin migración compatible cuando sea posible; indicar limitaciones. El modo docente de previsualización no debe guardar resultados en nombre del alumnado.

## 10. Inglés: formación de comparativos y superlativos
Aplicar la regla mnemotécnica YOWER de la docente como primer esquema de decisión. Separar adjetivos cortos (una sílaba) de largos (tres o más sílabas); para dos sílabas, tratar como cortos los que terminan en Y, OW o ER (happy, narrow, clever) y como largos los demás en la regla básica de aula (careful). Mostrar primero cómo clasificar y después cómo formar: corto → -er/-est; largo → more/the most. Enseñar por separado la ortografía (-e, consonante + y, duplicación de consonante) y los irregulares. La regla es una guía práctica, no una ley exhaustiva: señalar discretamente que algunos adjetivos de dos sílabas admiten ambas formas y que existen otras excepciones (simple → simpler). Practicar cada decisión por separado antes de integrarlas en oraciones con el vocabulario de la unidad. Las explicaciones gramaticales deben ser breves, claras, ordenadas y completas, con estructuras, ejemplos traducidos, errores concretos y práctica inmediata, sin frases motivacionales ni relleno.

## 11. Historial individual de respuestas y ayudas

Cada recurso interactivo nuevo o revisado debe permitir reconstruir el aprendizaje desde **Actividad y resultados → Respuestas**. El progreso reanuda el trabajo y el historial conserva las versiones anteriores. Mantener ambos canales. La actividad debe explicar al alumnado, en su idioma y antes de empezar, que su profesora podrá revisar borradores, respuestas, cambios y ayudas.

### Qué registrar

- Asignar una clave estable a cada pregunta o apartado. Identificar la versión del recurso y cada variante con sus datos concretos. Al cambiar los datos de un ejercicio aleatorio, cambiar también la clave de esa variante. Conservar el enunciado y los textos o datos necesarios para interpretarlo.
- Guardar un borrador al hacer una pausa, abandonar un campo o cambiar de actividad. Conservar el texto original con espacios, saltos de línea, tildes y errores. Conservar el valor y la etiqueta visible de las opciones, los cambios y las deselecciones. Representar explícitamente un campo vacío y una selección vacía.
- Al abrir una pista, una guía, un ejemplo resuelto o un modelo, capturar primero el estado de la respuesta. Guardar junto a él la ayuda literal que llegó a mostrarse. Evitar contar un cierre como una consulta.
- Registrar cada comprobación, revisión, entrega, reintento o reinicio. Incluir la respuesta exacta, el valor anterior, el número de intento y el feedback que vio el alumno. Si la corrección llega después, vincularla al mismo intento. Registrar también las rúbricas de escritura, los criterios marcados y sus cambios. Distinguir orientación automática, autoevaluación y calificación.
- Distinguir las ayudas abiertas expresamente del comentario automático de un intento anterior. «Sin ayuda registrada» se refiere a lo observado en ese recurso. La interfaz no puede determinar si el alumnado recurrió a fuentes externas.
- Al recargar, recuperar los datos de reanudación sin volver a registrar los intentos ya realizados. Mantener las evidencias anteriores aunque se reinicie la actividad.

### Integración en el visor

Para un HTML nuevo, declarar `<html data-tribeca-audit="explicit">` e implementar `window.TribecaResourceState.recordEvent`. La marca desactiva la captura genérica para evitar duplicados. Añadirla únicamente al implementar el registro completo. Seguir utilizando `save` para el progreso y, donde proceda, `recordAttempt` para los indicadores existentes. El visor vincula el envío con la sesión, la cuenta y el material. Un recurso nunca debe incluir identificadores de estudiantes, credenciales ni claves de base de datos.

Ejemplo de uso en una actividad con una respuesta por texto.

```js
const api = window.TribecaResourceState
const question = {
  key: 'relacion-03-a',
  version: 'causas-v1',
  question: enunciado.innerText,
  variant: 'A',
  source: 'actividad'
}
// Al pulsar la pista, antes de modificar el campo.
const antes = respuesta.value
pista.hidden = false
api.recordEvent({ ...question, kind: 'hint', answer: antes,
  help: pista.innerText, attempt: intento, assisted: true })
// Al comprobar después de editar, guardar el valor sin normalizar.
const escrito = respuesta.value
mostrarCorreccion(escrito)
api.recordEvent({ ...question, kind: 'check', answer: escrito,
  previous: antes, feedback: correccion.innerText,
  status: resultado, attempt: intento, assisted: true })
```

Los tipos admitidos son `draft`, `selection`, `hint`, `solution`, `check`, `review`, `retry`, `submit`, `feedback` y `reset`. Se pueden incluir `criteria`, `expected`, `selection`, `mode`, `scoring` y `run` cuando ayuden a interpretar la acción. Usar objetos con etiquetas para preguntas con varios campos. En actividades gráficas, registrar en orden el elemento elegido, su origen, su destino y el resultado. Una acción debe ocupar como máximo 220 000 bytes de detalle. Diseñar la división por apartados para preservar los textos completos.

La compatibilidad automática de los controles HTML habituales cubre recursos anteriores de forma parcial. Un lienzo, una interacción personalizada o un recurso externo requieren integración propia y verificación de cada tipo de acción. Evitar que se confundan recursos con cobertura parcial y recursos verificados.

### Comprobación antes de publicar

1. Usar datos ficticios. Probar error inicial, pista, edición, segunda comprobación, solución y reintento. Comparar en el panel el texto exacto de cada momento con el que vio el alumno.
2. Probar opciones marcadas y desmarcadas, respuesta en blanco, comentario largo con varios párrafos, cierre rápido, reanudación y corte de conexión. Verificar el orden y la ausencia de duplicados.
3. Comprobar la vista docente en móvil y escritorio. Verificar que cambiar de cuenta o entrar en vista previa no crea respuestas de un alumno.
4. Limitar el registro al trabajo didáctico. Excluir pulsaciones individuales, contraseñas, búsquedas, ajustes y datos ajenos a la actividad. Usar `data-tribeca-audit="off"` en controles excluidos de la captura automática. Las pruebas y el repositorio solo deben contener ejemplos ficticios.
