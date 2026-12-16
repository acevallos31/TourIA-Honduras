
#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <esp_system.h>

// TourIA Honduras - Sistema IoT y MQTT

constexpr int PIN_SENSOR_A = 25;
constexpr int PIN_SENSOR_B = 26;
constexpr int CAPACIDAD = 100;

constexpr unsigned long TIEMPO_SECUENCIA = 5000;
constexpr unsigned long ANTIRREBOTE = 50;
constexpr unsigned long REINTENTO_MQTT = 10000;

// Configuracion WiFi
const char* WIFI_SSID = "Wokwi-GUEST";
const char* WIFI_PASSWORD = "";

// Configuracion MQTT de demostracion
const char* MQTT_SERVIDOR = "test.mosquitto.org";
constexpr int MQTT_PUERTO = 1883;

const char* MQTT_TOPIC =
  "touria/483442755384051713/copan/ocupacion";

WiFiClient clienteWiFi;
PubSubClient mqtt(clienteWiFi);

unsigned long ultimoIntentoMQTT = 0;

// Contadores
int visitantes = 0;
unsigned long entradas = 0;
unsigned long salidas = 0;

// Estados del contador bidireccional
enum Estado {
  ESPERANDO,
  SENSOR_A_ACTIVADO,
  SENSOR_B_ACTIVADO
};

Estado estado = ESPERANDO;
unsigned long inicioSecuencia = 0;

struct Sensor {
  int pin;
  int lecturaAnterior;
  int estadoEstable;
  unsigned long ultimoCambio;
};

Sensor sensorA = {PIN_SENSOR_A, HIGH, HIGH, 0};
Sensor sensorB = {PIN_SENSOR_B, HIGH, HIGH, 0};

// Conexion WiFi
void conectarWiFi() {
  Serial.println("Conectando a WiFi...");

  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD, 6);

  unsigned long inicio = millis();

  while (WiFi.status() != WL_CONNECTED &&
         millis() - inicio < 15000) {
    delay(250);
    Serial.print(".");
  }

  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("WiFi conectado correctamente");
    Serial.print("Direccion IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("No se pudo conectar a WiFi");
  }
}

// Conexion con el broker MQTT
bool conectarMQTT() {
  ultimoIntentoMQTT = millis();

  if (WiFi.status() != WL_CONNECTED) {
    return false;
  }

  Serial.println("Conectando al broker MQTT...");

  char clienteId[40];

  snprintf(
    clienteId,
    sizeof(clienteId),
    "TourIA-Copan-%08lx",
    (unsigned long)esp_random()
  );

  if (mqtt.connect(clienteId)) {
    Serial.println("MQTT conectado correctamente");
    Serial.print("Broker: ");
    Serial.println(MQTT_SERVIDOR);
    Serial.print("Topic: ");
    Serial.println(MQTT_TOPIC);

    return true;
  }

  Serial.print("Error MQTT. Estado: ");
  Serial.println(mqtt.state());

  return false;
}

// Deteccion de pulsaciones con antirrebote
bool detectarPulsacion(Sensor &sensor) {
  int lectura = digitalRead(sensor.pin);
  unsigned long ahora = millis();

  if (lectura != sensor.lecturaAnterior) {
    sensor.ultimoCambio = ahora;
    sensor.lecturaAnterior = lectura;
  }

  if (ahora - sensor.ultimoCambio >= ANTIRREBOTE) {
    if (lectura != sensor.estadoEstable) {
      sensor.estadoEstable = lectura;

      if (lectura == LOW) {
        return true;
      }
    }
  }

  return false;
}

// Publicar un evento MQTT
void publicarEvento(const char* mensaje) {
  if (!mqtt.connected()) {
    Serial.println("MQTT desconectado. Evento no enviado.");
    return;
  }

  if (mqtt.publish(MQTT_TOPIC, mensaje, false)) {
    Serial.println("Evento publicado por MQTT");
  } else {
    Serial.println("Error al publicar evento MQTT");
  }
}

// Generar y transmitir mediciones
void mostrarOcupacion(const char* evento) {
  float ocupacion =
    visitantes * 100.0f / CAPACIDAD;

  Serial.println();
  Serial.println("================================");

  Serial.printf("Evento: %s\n", evento);
  Serial.printf("Visitantes: %d\n", visitantes);
  Serial.printf("Entradas: %lu\n", entradas);
  Serial.printf("Salidas: %lu\n", salidas);
  Serial.printf("Ocupacion: %.1f%%\n", ocupacion);

  if (ocupacion >= 80) {
    Serial.println("Nivel: ALTO");
  } else if (ocupacion >= 50) {
    Serial.println("Nivel: MODERADO");
  } else {
    Serial.println("Nivel: BAJO");
  }

  // Construccion del mensaje JSON
  char mensaje[384];

  int longitud = snprintf(
    mensaje,
    sizeof(mensaje),
    "{\"destino\":\"Copan Ruinas\","
    "\"dispositivo\":\"ESP32-COPAN-01\","
    "\"evento\":\"%s\","
    "\"visitantes\":%d,"
    "\"capacidad\":%d,"
    "\"entradas\":%lu,"
    "\"salidas\":%lu,"
    "\"ocupacion\":%.1f,"
    "\"simulado\":true}",
    evento,
    visitantes,
    CAPACIDAD,
    entradas,
    salidas,
    ocupacion
  );

  if (longitud < 0 ||
      longitud >= (int)sizeof(mensaje)) {
    Serial.println("Error al generar JSON");
    return;
  }

  Serial.println("--------------------------------");
  Serial.println(mensaje);

  publicarEvento(mensaje);

  Serial.println("================================");
}

// Registro de entradas
void registrarEntrada() {
  visitantes++;
  entradas++;

  mostrarOcupacion("entrada");
}

// Registro de salidas
void registrarSalida() {
  if (visitantes > 0) {
    visitantes--;
    salidas++;

    mostrarOcupacion("salida");
  } else {
    Serial.println(
      "Salida ignorada: no hay visitantes."
    );
  }
}

// Mantener la conexion MQTT
void mantenerMQTT() {
  if (mqtt.connected()) {
    mqtt.loop();
    return;
  }

  if (WiFi.status() == WL_CONNECTED &&
      millis() - ultimoIntentoMQTT >= REINTENTO_MQTT) {

    if (conectarMQTT()) {
      mostrarOcupacion("sincronizacion");
    }
  }
}

void setup() {
  Serial.begin(115200);

  pinMode(PIN_SENSOR_A, INPUT_PULLUP);
  pinMode(PIN_SENSOR_B, INPUT_PULLUP);

  Serial.println("================================");
  Serial.println("TourIA Honduras - Sistema IoT");
  Serial.println("Destino: Copan Ruinas");
  Serial.println("Dispositivo: ESP32-COPAN-01");
  Serial.println("Sistema iniciado correctamente");
  Serial.println("A -> B: Entrada");
  Serial.println("B -> A: Salida");
  Serial.println("================================");

  conectarWiFi();

  mqtt.setServer(MQTT_SERVIDOR, MQTT_PUERTO);
  mqtt.setBufferSize(512);
  mqtt.setSocketTimeout(2);

  conectarMQTT();

  mostrarOcupacion("inicio");
}

void loop() {
  mantenerMQTT();

  bool activadoA = detectarPulsacion(sensorA);
  bool activadoB = detectarPulsacion(sensorB);

  unsigned long ahora = millis();

  // Cancelar secuencias incompletas
  if (estado != ESPERANDO &&
      ahora - inicioSecuencia >= TIEMPO_SECUENCIA) {

    estado = ESPERANDO;

    Serial.println(
      "Secuencia cancelada: tiempo agotado."
    );
  }

  // Evitar secuencias ambiguas
  if (activadoA && activadoB) {
    estado = ESPERANDO;
    Serial.println("Activacion simultanea ignorada.");
    return;
  }

  switch (estado) {
    case ESPERANDO:
      if (activadoA) {
        estado = SENSOR_A_ACTIVADO;
        inicioSecuencia = ahora;
        Serial.println("Sensor A detectado.");
      } else if (activadoB) {
        estado = SENSOR_B_ACTIVADO;
        inicioSecuencia = ahora;
        Serial.println("Sensor B detectado.");
      }
      break;

    case SENSOR_A_ACTIVADO:
      if (activadoB) {
        registrarEntrada();
        estado = ESPERANDO;
      }
      break;

    case SENSOR_B_ACTIVADO:
      if (activadoA) {
        registrarSalida();
        estado = ESPERANDO;
      }
      break;
  }

  delay(10);
}
