# ESP32 de Copán

Copia del circuito y programa del [proyecto Wokwi validado](https://wokwi.com/projects/483442755384051713). Archivos originales: `sketch.ino`, `diagram.json` y `libraries.txt`.

Iniciar la simulación y esperar «MQTT conectado correctamente». Sensor A (GPIO 25) → sensor B (GPIO 26) registra una entrada; B → A registra una salida. Mantener cada pulsación más de 50 ms y completar la secuencia antes de 5 segundos.

Broker `test.mosquitto.org:1883`, tópico `touria/483442755384051713/copan/ocupacion`, dispositivo `ESP32-COPAN-01`. Capacidad de referencia: 100. Solo publica datos simulados, sin retención. Con la migración aplicada y `MQTT_ENABLED=true`, el panel React muestra los mensajes recibidos cada 10 segundos.
