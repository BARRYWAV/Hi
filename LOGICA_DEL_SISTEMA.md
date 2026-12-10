# 📱 Lógica del Sistema — Hi!

Documento conciso y sencillo que explica el funcionamiento, la arquitectura de privacidad, el flujo de usuario y todos los apartados y mini menús del sistema **Hi!**.

---

## 1. Filosofía y Modelo de Privacidad

El sistema fue diseñado como una **PWA móvil optimizada para iPhone (y adaptable a escritorio)** con estética **Liquid Glass**, donde interactúan dos usuarios (pareja o individual) bajo cuatro reglas de privacidad:

1. **100% Compartido:** Sincronizado en tiempo real entre ambos (Catálogo de comidas, plan semanal de menú, lista de compras del súper y metas de ahorro mutuo).
2. **100% Privado:** Datos exclusivos del usuario que nadie más puede ver (Cuentas bancarias, saldo, gastos/ingresos personales, préstamos y hobbies personales).
3. **Condicional (Calendario):** Los eventos marcados como *Privados* solo muestran un bloque de `🔒 Ocupado` para la otra persona, evitando choques de horario sin revelar el contenido.
4. **Instanciado:** Misma pantalla pero con datos independientes (Registro de peso, rutinas de ejercicio, hábitos diarios).

---

## 2. Acceso y Autenticación

### 2.1 Inicio de Sesión y Registro (`LoginScreen`)
* **Iniciar sesión:** Ingreso mediante correo y contraseña.
* **Registrarse:** Nombre, correo y contraseña (mínimo 6 caracteres).
* **Acceso Biométrico:** Botón de huella / rostro para entrar rápidamente con **Face ID / Touch ID** (WebAuthn).
* **Switch Sol/Luna:** Permite cambiar el tema visual antes de entrar.

### 2.2 Reautenticación Biométrica (`BiometricReauthScreen`)
* Si la sesión se bloquea o requiere validación de identidad para acciones sensibles, solicita Face ID/Touch ID para continuar sin volver a escribir la contraseña.

### 2.3 Vinculación de Pareja (`PairingScreen`)
Se muestra al crear una cuenta nueva o desde los Ajustes:
* **Invitar a pareja:** Genera un código único alfanumérico que se puede copiar con un toque.
* **Unirse con código:** Campo de texto para pegar el código recibido y vincular ambas cuentas.
* **Omitir:** Permite usar la aplicación como "Espacio Personal" individual.

---

## 3. Estructura y Navegación Global

### 3.1 Cabecera Superior Móvil (Fixed Top Header)
* **Fija en la parte superior** con material **Liquid Glass transparente**, dejando que el contenido se deslice por detrás.
* **Logotipo Hi!:** Tocarlo regresa inmediatamente al Dashboard (Home).
* **Switch Día / Noche (Sol & Luna):** Alterna el diseño entre:
  * **Modo Día:** Fondo blanco con acento rojo vibrante (`#d62725`).
  * **Modo Noche:** Fondo oscuro obsidiana con acento ámbar/dorado cálido (`#fcbf48`).
* **Botón de Ajustes (Engranaje):** Abre el panel flotante de configuración personal.

### 3.2 Barra Inferior Móvil (Dock Glisse)
* **Pestaña Home:** Acceso al Dashboard principal.
* **Pestaña Calendario:** Agenda y vista mensual.
* **Pestaña Apps:** Mosaico de aplicaciones (Finanzas, Comidas, Ejercicio, Pareja, Hobbies).
* **Botón Flotante (+):** Abre la hoja de **Captura Rápida** desde cualquier pantalla.
* **Ocultamiento inteligente:** El dock se esconde automáticamente cuando se abre el teclado o un modal para no estorbar.

### 3.3 Barra Lateral en Escritorio (Sidebar)
* En computadoras y tablets, sustituye la barra inferior por un menú lateral fijo a la izquierda con perfil, navegación completa y botón de captura rápida.

---

## 4. Dashboard (Pantalla Principal)

Diseñado como un resumen rápido de ejecución diaria ("espejo del día") sin necesidad de navegar a otros menús.

### Componentes:
1. **Saludo dinámico:** Saludo automático según la hora ("Buenos días", "Buenas tardes", "Buenas noches") y avatar del usuario.
2. **Billetera Financiera (Wallet):**
   - Tarjeta frontal animada tipo tarjeta bancaria (chip + contactless).
   - Muestra el saldo disponible de **Efectivo** o de las tarjetas bancarias registradas.
   - **Switch vertical rotativo:** Permite alternar entre Efectivo, tarjetas de débito y crédito.
   - Al tocar la tarjeta se entra directo al módulo de Finanzas.
3. **Bloque de Salud (`SALUD`):**
   - Tres anillos de progreso circulares interactivos:
     - **Calorías:** Meta diaria (ej. 0 / 2,200 Cal).
     - **Agua:** Meta de hidratación (ej. 0.0 / 2.5 L).
     - **Ejercicio:** Sesiones completadas esta semana (ej. 1/3 sem).
   - Tocar un anillo abre la captura de ese hábito.
4. **Bloque de Agenda (`AGENDA`):**
   - Muestra el próximo evento inmediato con hora y categoría.
   - Si no hay eventos pendientes, ofrece un botón directo al calendario.

---

## 5. Botón de Captura Rápida (FAB `+`)

Un panel inferior (*BottomSheet*) diseñado para registrar información en menos de 5 segundos.

### Pestañas:

#### A. Hábitos (Cero fricción / Sin texto)
* **Digestión `[ 💩 ]`:** Botón circular grande. Suma +1 al contador diario con vibración de confirmación.
* **Agua:** Chips de un solo toque: `[ +250 ml ]`, `[ +500 ml ]`, `[ +1 L ]`, `[ +1.5 L ]`.
* **Amor `[ ❤️ ]`:** Botón afectivo que suma al histórico de días en racha con la pareja.

#### B. Finanzas
* **Submenú Movimiento:**
  - Teclado numérico integrado en pantalla.
  - Selector de tipo: **Gasto** o **Ingreso**.
  - Selector de cuenta: Efectivo o bancos registrados (ej. Nu, BBVA, etc.).
  - Concepto opcional.
* **Submenú Préstamos:**
  - `Nuevo Préstamo`: Nombre de contacto, monto, fecha límite y tipo ("Me deben" o "Debo").
  - `Abonar / Liquidar`: Lista de deudas activas con saldo pendiente para realizar abonos parciales o totales.

#### C. Nutrición (Generativo)
* Campo de texto libre y botón de micrófono para dictar por voz (ej. *"Comí 2 tacos de bistec y un agua de jamaica"*).
* El sistema calcula automáticamente calorías estimadas, proteínas, carbohidratos y grasas, sumándolos a la meta del día.

---

## 6. Módulo de Calendario

Control de fechas, citas y pendientes con protección de privacidad.

### Opciones y Vistas:
* **Selector Agenda vs. Mes:**
  - **Agenda:** Lista vertical en orden cronológico con líneas temporales y colores por categoría.
  - **Mes:** Cuadrícula del mes con puntos de colores en los días ocupados. Al tocar un día muestra los eventos de esa fecha.
* **Recordatorios de "Todo el día":** Chips anclados en la parte superior para tareas sin hora fija.
* **Creación de Eventos:**
  - Título y descripción.
  - Selectores rápidos de fecha `[ Hoy ] [ Mañana ]` o selector giratorio de fecha/hora (estilo tambor de iPhone).
  - Categorías predefinidas: Trabajo, Personal, Pareja, Salud, Finanzas, Hobbies.
  - **Interruptor de Privacidad `[ Compartido / Privado ]`:**
    - Si es *Compartido*, la pareja ve el evento completo.
    - Si es *Privado*, la pareja solo ve un bloque que dice `🔒 Ocupado`.

---

## 7. Mosaico de Apps (Centro de Aplicaciones)

Punto de encuentro para acceder a los 5 módulos especializados:

```
[ Finanzas ]   [ Comidas ]   [ Ejercicio ]   [ Pareja ]   [ Hobbies ]
```

---

### 7.1 Finanzas Personales (100% Privado)

* **Hero de Saldo:**
  - Saldo total acumulado en MXN.
  - Mini tarjetas deslizables con el desglose por cuenta (Efectivo y cada banco).
* **Sección de Ahorros:**
  - Lista de metas de ahorro mutuas o personales con barra de progreso.
  - Botón **"Crear un ahorro"**: define nombre de la meta (ej. Viaje, Fondo de emergencia), monto objetivo y fecha límite.
  - Botón **"Aportar"**: permite sumar dinero a cualquier meta existente.
* **Sección "Otros" (Mini Menús):**
  1. **Préstamos (`LoansView`):**
     - Pestañas entre préstamos activos y liquidados.
     - Indicador de "Me deben" (icono verde) vs "Debo" (icono rojo).
     - **Barra de tiempo dinámica:** cambia de verde a amarillo y rojo según se acerque la fecha de vencimiento; si ya venció, parpadea en rojo.
     - Botón para registrar abonos parciales o liquidar con confeti.
  2. **Movimientos (`MovementsView`):**
     - Selector: `Todos` | `Ingresos` | `Gastos`.
     - Lista cronológica detallada de transacciones con cuenta utilizada, fecha y montos.
  3. **Bancos (`BanksView`):**
     - Lista de tarjetas bancarias registradas con diseño visual realista.
     - Botón `+` para **Agregar nuevo banco**:
       - Vista previa de tarjeta en tiempo real.
       - Nombre (ej. Nu, BBVA, Santander).
       - Saldo inicial.
       - Tipo de tarjeta: Débito (`TD`) o Crédito (`TC`).
       - Selector de color del plástico.
       - Opción para eliminar tarjetas con confirmación.

---

### 7.2 Comidas y Lista de Súper (100% Compartido)

* **Sub-pestaña Planeador Semanal:**
  - Catálogo de recetas con filtros: `Todos`, `Desayuno`, `Comida`, `Cena`.
  - Muestra foto real, calorías, tiempo de preparación e ingredientes base.
  - Canvas semanal de **Lunes a Domingo** dividido en los 3 tiempos de comida.
  - **Asignación interactiva:** Al colocar un platillo en un día, se abre un **micro-modal de porciones** con el valor `[ 2 ]` preseleccionado.
* **Sub-pestaña Lista de Súper:**
  - Botón **"Generar Súper"**: multiplica los ingredientes de la semana por las porciones planificadas, junta los repetidos y genera la lista automáticamente.
  - **Agrupación por pasillos:** Proteínas, Lácteos, Frutas y Verduras, Despensa, Panadería.
  - Lista interactiva para tachar productos mientras se hace la compra.
  - Opción para agregar productos manuales y botón para limpiar productos ya comprados.

---

### 7.3 Salud y Ejercicio (Instanciado)

* **Onboarding y Perfil Físico:**
  - Configuración de Peso, Altura, IMC automático.
  - Meta de entrenamiento: Días por semana (ej. 3, 4, 5) y Duración por sesión (minutos).
  - Toggles de equipo disponible: Mancuernas, Piso, Cajón, Barra, Bandas.
* **Evolución del Peso:**
  - Registro de peso diario/semanal.
  - Gráfica de línea minimalista con el historial de cambios.
* **Generador de Rutina:**
  - Botón **"Generar Rutina de Hoy"**: crea una serie de ejercicios adaptados al equipo disponible del usuario.
* **Modo Entrenamiento (`Workout Player` / Companion Timer):**
  - Pantalla completa oscura libre de distracciones.
  - Nombre del ejercicio grande.
  - **Master Timer Circular:** muestra el tiempo transcurrido; al superar la meta de duración, el anillo cambia a color naranja sin detenerse.
  - **Burbujas de Descanso:** botones rápidos `[ 1m ]`, `[ 2m ]`, `[ 3m ]`, `[ 4m ]`, `[ 5m ]` que activan un reloj regresivo con alarma háptica para medir el descanso entre series.
  - Botón "Finalizar Entrenamiento": suma +1 a la meta semanal (ej. de 1/3 a 2/3), actualiza el Dashboard y lanza confeti.

---

### 7.4 Espacio de Pareja (Estilo de Vida)

Área dedicada a la convivencia y proyectos de vida en conjunto:

1. **Bucket List de Pareja:**
   - Sueños, viajes y experiencias compartidas (ej. Viaje a Japón, Buceo).
   - Tarjetas con imagen de fondo, categoría y barra de progreso editable (0% a 100%).
   - Al llegar al 100% se celebra con confeti.
2. **Citas Kanban (Planeador de Citas):**
   - Tablero visual con dos columnas:
     - **Ideas:** Lugares o planes tentativos pendientes de fecha.
     - **Planeadas:** Citas confirmadas con fecha agendada.
   - Permite mover tarjetas entre columnas con un toque o arrastrándolas.
3. **Metas a Largo Plazo (Pactos de Vida):**
   - Lista de hitos vitales (ej. Comprar departamento, crear fondo de inversión).
   - Checkbox interactivo para marcar metas conjuntas alcanzadas.

---

### 7.5 Gestor de Hobbies y Proyectos Personales

* Lista de pasiones y proyectos individuales (ej. Aprender guitarra, curso de programación, lectura).
* Cada proyecto contiene:
  - Título, categoría y fecha límite objetivo.
  - **Contador de horas/minutos acumulados de práctica.**
  - Lista de hitos (*milestones*) con casillas de verificación.
* **Temporizador de Práctica (`PracticeTimerModal`):**
  - Cronómetro integrado para medir sesiones de práctica en vivo.
  - Al detenerlo, suma los minutos practicados al proyecto correspondiente.
* Modal para agregar nuevos hobbies con fechas e hitos personalizados.

---

## 8. Menú de Ajustes (`SettingsView`)

Se accede desde el botón de engranaje en la cabecera superior o tocando el avatar del Dashboard:

* **Perfil:**
  - Cambio de foto de perfil (compresión y recorte automático).
  - Nombre visible y correo electrónico.
* **Datos Físicos:**
  - Ajuste rápido de altura (cm) y peso (kg).
* **Vinculación de Pareja:**
  - Muestra si la cuenta está en "Espacio Personal" o enlazada con la pareja.
  - Código de emparejamiento para compartir.
* **Seguridad:**
  - Configuración y activación de autenticación con Face ID / Touch ID.
* **Acentos Visuales:**
  - Selección de paleta de colores de acento para botones e indicadores.
* **Zona de Datos:**
  - **Cargar datos de prueba:** Llena la aplicación con información de ejemplo para probar los módulos.
  - **Restablecer a estado vacío:** Limpia la base de datos local para empezar desde cero.
* **Cerrar Sesión:** Sale de la cuenta de forma segura.

---

## 9. Resumen del Flujo de Datos

```
[Usuario / Pareja]
       │
       ▼
 [ Autenticación ] ────▶ (Login / Registro / Biometría / Vinculación)
       │
       ▼
 [ Dashboard Principal ] ────▶ Vista rápida de Saldo, Salud y Próximo Evento
       │
  ┌────┴───────────────────────────┬────────────────────────────┐
  ▼                                ▼                            ▼
[ Dock Inferior ]            [ Botón FAB (+) ]             [ Mosaico Apps ]
  ├─ Home                      ├─ Hábitos (💩, 💧, ❤️)       ├─ Finanzas (Préstamos, Bancos, Movimientos)
  ├─ Calendario                ├─ Finanzas (Gastos, Deudas)   ├─ Comidas (Planeador, Recetas, Súper)
  └─ Apps Hub                  └─ Nutrición (IA / Macros)     ├─ Ejercicio (Rutinas, Companion Timer)
                                                              ├─ Pareja (Bucket list, Citas, Metas)
                                                              └─ Hobbies (Proyectos, Timer de práctica)
```

