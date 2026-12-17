/*
 * CyberPunk Pet - Código para ESP32
 * Upload via Arduino IDE
 * 
 * Componentes:
 * - ESP32 DevKit v1
 * - Display OLED 0.96" I2C (SSD1306)
 * - 2 Botões (GPIO 2 e GPIO 4)
 * - LED (GPIO 5)
 * - Buzzer (GPIO 18)
 *
 * Bibliotecas necessarias (ver bibliotecas.txt):
 * - Adafruit SSD1306
 * - Adafruit GFX
 * - Wire (ja vem com o Arduino IDE)
 */

#include <Adafruit_SSD1306.h>
#include <Adafruit_GFX.h>
#include <Wire.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64

#define BTN1 2
#define BTN2 4
#define LED 5
#define BUZZER 18

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, -1);

int fome = 50;
int felicidade = 50;
int energia = 50;

void setup() {
  Serial.begin(115200);

  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println("Falha ao iniciar OLED");
    for (;;);
  }

  pinMode(BTN1, INPUT_PULLUP);
  pinMode(BTN2, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  pinMode(BUZZER, OUTPUT);

  display.clearDisplay();
  display.setTextSize(2);
  display.setTextColor(WHITE);
  display.setCursor(20, 20);
  display.println("^_^");
  display.display();

  tone(BUZZER, 1000, 200);
}

void loop() {
  display.clearDisplay();
  display.setTextSize(2);
  display.setTextColor(WHITE);
  display.setCursor(30, 20);

  if (felicidade > 70 && energia > 50) {
    display.println("^_^");
    digitalWrite(LED, HIGH);
  } else if (felicidade < 30) {
    display.println("T_T");
    digitalWrite(LED, LOW);
  } else {
    display.println("-_-");
    digitalWrite(LED, (millis() / 500) % 2);
  }

  display.display();

  if (digitalRead(BTN1) == LOW) {
    felicidade = min(100, felicidade + 10);
    fome = max(0, fome - 10);
    tone(BUZZER, 800, 100);
    Serial.println("Pet esta feliz!");
    delay(300);
  }

  if (digitalRead(BTN2) == LOW) {
    energia = min(100, energia + 20);
    fome = min(100, fome + 5);
    tone(BUZZER, 600, 100);
    Serial.println("Pet descansou!");
    delay(300);
  }

  fome += 1;
  energia -= 1;

  if (fome > 100) fome = 100;
  if (energia < 0) energia = 0;

  Serial.print("Fome: "); Serial.print(fome);
  Serial.print(" | Felicidade: "); Serial.print(felicidade);
  Serial.print(" | Energia: "); Serial.println(energia);

  delay(1000);
}
