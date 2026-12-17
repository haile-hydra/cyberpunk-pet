# Guia de Montagem Física

## Lista de peças
| Item | Quantidade | Preço aprox. |
|------|-----------|--------------|
| ESP32 DevKit v1 | 1 | R$ 35,00 |
| Display OLED 0.96" I2C | 1 | R$ 15,00 |
| Botões tácteis | 2 | R$ 3,00 |
| LED 5mm | 1 | R$ 1,00 |
| Buzzer ativo | 1 | R$ 4,00 |
| Bateria 18650 + módulo TP4056 | 1 | R$ 22,00 |
| Caixinha chaveiro (acrílico/3D) | 1 | R$ 10,00 |
| Fios jumpers | 1 kit | R$ 10,00 |

**Total aproximado: R$ 100,00**

## Ligações (ESP32 → OLED)
| OLED | ESP32 |
|------|-------|
| VCC | 3.3V |
| GND | GND |
| SCL | GPIO 22 |
| SDA | GPIO 21 |

## Ligações (botões e saída)
| Componente | ESP32 |
|------------|-------|
| Botão 1 | GPIO 2 |
| Botão 2 | GPIO 4 |
| LED | GPIO 5 |
| Buzzer | GPIO 18 |

## Passo a passo
1. Conecte os fios conforme a tabela acima.
2. Coloque os botões com um lado no GPIO e o outro no GND (usamos INPUT_PULLUP no código).
3. Fixe o display OLED na frente da caixinha.
4. Instale a bateria e o módulo de carregamento dentro da caixa.
5. Feche a caixa e cole um chaveiro.

## Vídeos e fotos
Coloque aqui fotos e vídeos reais da sua montagem em `assets/images/montagem/` e `assets/videos/`.
