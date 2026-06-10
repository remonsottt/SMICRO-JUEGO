export const EXAM_POOL = {
  level1: [
    {
      year: 2017,
      title: "TRAP #1 y máscara de interrupción",
      context: `El siguiente código instala un handler para TRAP #1 que modifica el SR apilado:`,
      code: `    ORG $0
    DC.L $00002000    ; SSP inicial
    DC.L INICIO       ; PC inicial
    ORG $84           ; posición del vector TRAP #1
    DC.L TRAP1
    ORG $1000
INICIO
    NOP
    TRAP #1
    ...
TRAP1
    MOVE.L 0(A7),D0
    AND.L #$FFFFFFFF-$00000700,D0
    OR.L  #$00000400,D0
    MOVE.L D0,0(A7)
    RTE`,
      questions: [
        {
          id: "q1",
          text: "¿Qué tipo de excepción provoca TRAP #1?",
          type: "multiple_choice",
          options: ["Interrupción autovectorizada", "TRAP (excepción de software)", "Reset", "Violación de privilegio"],
          correct: "TRAP (excepción de software)",
          explanation: "TRAP #N es una excepción software que el programador provoca explícitamente. Corresponde a los vectores 32–47 (TRAP #0 = NV32, TRAP #1 = NV33...)."
        },
        {
          id: "q2",
          text: "¿Cuál es el número de vector (NV) de TRAP #1?",
          type: "number_input",
          correct: 33,
          explanation: "TRAP #0 → NV=32, TRAP #1 → NV=33, TRAP #N → NV=32+N."
        },
        {
          id: "q3",
          text: "¿Por qué el handler está en ORG $84?",
          type: "multiple_choice",
          options: [
            "Es la dirección fija del reset",
            "VBR=0, posición = 4 × NV = 4 × 33 = $84",
            "Es el valor inicial del PC",
            "El compilador la asigna automáticamente"
          ],
          correct: "VBR=0, posición = 4 × NV = 4 × 33 = $84",
          explanation: "La dirección en la tabla = VBR + 4×NV. Como VBR=0 tras reset y NV=33: 4×33=132=0x84."
        },
        {
          id: "q4",
          text: "¿Qué campo del SR apilado modifica la rutina TRAP1?",
          type: "multiple_choice",
          options: ["El bit T (Trace)", "La máscara de interrupción I[2:0] (bits 10-8)", "El bit S (Supervisor)", "Los bits de condición (NZVC)"],
          correct: "La máscara de interrupción I[2:0] (bits 10-8)",
          explanation: "AND elimina bits 10-8 (máscara $700) y OR pone $400 = 0b100. Resultado: I[2:0]=4."
        },
        {
          id: "q5",
          text: "Tras ejecutar RTE, ¿qué interrupciones quedan bloqueadas?",
          type: "multiple_choice",
          options: [
            "Todas las interrupciones (I=7)",
            "Interrupciones de nivel 1–4 (I=4 bloquea ≤4)",
            "Ninguna (I=0)",
            "Solo interrupciones de nivel 1"
          ],
          correct: "Interrupciones de nivel 1–4 (I=4 bloquea ≤4)",
          explanation: "Con I[2:0]=4 en el SR, solo se atienden interrupciones de nivel >4, es decir niveles 5, 6 y 7."
        }
      ]
    },
    {
      year: 2018,
      title: "Interrupción autovectorizada nivel 6",
      context: `El siguiente código instala un handler para una interrupción externa:`,
      code: `    ORG $0
    DC.L $00002000    ; SSP inicial
    DC.L INICIO       ; PC inicial
    ORG $78           ; posición en tabla de vectores
    DC.L INT6
    ORG INICIO
    ...
BUCLE
    JMP BUCLE
    ...
INT6
    ...
    RTE`,
      questions: [
        {
          id: "q1",
          text: "¿Qué tipo de excepción atiende la rutina INT6?",
          type: "multiple_choice",
          options: ["TRAP #6", "Interrupción autovectorizada nivel 6", "Interrupción espuria", "Error de bus"],
          correct: "Interrupción autovectorizada nivel 6",
          explanation: "Los vectores 25–31 corresponden a interrupciones autovectorizadas nivel 1–7. Nivel 6 → NV=30."
        },
        {
          id: "q2",
          text: "¿Cuál es el número de vector (NV) de esta excepción?",
          type: "number_input",
          correct: 30,
          explanation: "Autovectorizada nivel N → NV = 24 + N. Nivel 6 → NV = 24+6 = 30."
        },
        {
          id: "q3",
          text: "¿Por qué el handler está instalado en ORG $78?",
          type: "multiple_choice",
          options: [
            "Es la dirección por defecto de las interrupciones",
            "VBR=0, posición = 4 × NV = 4 × 30 = $78",
            "El linker la asigna automáticamente al nivel 6",
            "Es la primera posición libre de la tabla"
          ],
          correct: "VBR=0, posición = 4 × NV = 4 × 30 = $78",
          explanation: "Posición en tabla = VBR + 4×NV = 0 + 4×30 = 120 = 0x78."
        },
        {
          id: "q4",
          text: "¿Cuántos bytes ocupa la tabla de vectores de excepción completa?",
          type: "multiple_choice",
          options: ["256 bytes", "512 bytes", "1 KB (1024 bytes)", "4 KB"],
          correct: "1 KB (1024 bytes)",
          explanation: "256 vectores × 4 bytes/vector = 1024 bytes = 1 KB."
        },
        {
          id: "q5",
          text: "¿Cuánto vale VBR en este sistema?",
          type: "multiple_choice",
          options: ["$00001000", "$00000000", "$00002000", "Se desconoce"],
          correct: "$00000000",
          explanation: "El VBR vale 0 tras un reset (no se modifica en el código). Por eso la tabla empieza en $0."
        }
      ]
    },
    {
      year: 2019,
      title: "Reset y tabla de vectores",
      context: `Responde a las siguientes preguntas sobre el procesamiento de excepciones en el MCF5272.
El siguiente código se usa para la segunda pregunta:`,
      code: `    ORG $24        ; posición en tabla de vectores
    DC.L HANDLER   ; dirección del manejador
    ORG $1000
    MOVE.L #$100000,D0
    MOVE.L D0,A7
    AND.W  #$F800,SR
    ...
HANDLER
    ...
    RTE`,
      questions: [
        {
          id: "q1",
          text: "¿Qué tipo de excepción lee 8 bytes (2 longwords) de la tabla de vectores durante su procesamiento?",
          type: "multiple_choice",
          options: ["TRAP #0", "Interrupción autovectorizada nivel 7", "Reset", "Violación de privilegio"],
          correct: "Reset",
          explanation: "Reset es la única excepción que lee 2 longwords: posiciones 0-3 (SSP inicial) y 4-7 (PC inicial)."
        },
        {
          id: "q2",
          text: "Durante un reset, ¿qué se lee en las direcciones 0–3 de la tabla?",
          type: "multiple_choice",
          options: ["El PC inicial", "El valor inicial del SSP (puntero de pila supervisor)", "El VBR", "La instrucción NOP"],
          correct: "El valor inicial del SSP (puntero de pila supervisor)",
          explanation: "Vector 0 (posición 0–3) = valor inicial del SSP. Vector 1 (posición 4–7) = valor inicial del PC."
        },
        {
          id: "q3",
          text: "¿Cuál es el número de vector (NV) del handler instalado en ORG $24?",
          type: "number_input",
          correct: 9,
          explanation: "Posición $24 = 36 decimal. NV = posición / 4 = 36 / 4 = 9."
        },
        {
          id: "q4",
          text: "NV=9 corresponde a la excepción de...",
          type: "multiple_choice",
          options: ["Instrucción ilegal", "Excepción de traza (Trace)", "División por cero", "Error de formato"],
          correct: "Excepción de traza (Trace)",
          explanation: "Según la tabla estándar del MCF5272: NV=9 → Trace (excepción de traza), tipo NEXT."
        },
        {
          id: "q5",
          text: "¿Cuánto vale VBR en este sistema?",
          type: "multiple_choice",
          options: ["$00001000", "$00100000", "$00000000", "$00000024"],
          correct: "$00000000",
          explanation: "El VBR no se modifica en el código (MOVEC no aparece), así que conserva el valor de reset: $00000000."
        }
      ]
    }
  ],

  level2: [
    {
      year: 2017,
      title: "512 KB RAM con 4× chips 128K×8",
      description: "Conecta el MCF5272 a 4 chips 128K×8 (BW=32, CS4, espacio DU). No se necesita decodificador.",
      chipInfo: { type: "128K×8", totalKB: 512, bw: 32, cs: "CS4", space: "DU" },
      sourcePins: [
        { id: "A18_A2", label: "A18–A2", description: "Bus de dirección (17 líneas)" },
        { id: "BS0", label: "/BS0", description: "Byte select 0 (D31–D24)" },
        { id: "BS1", label: "/BS1", description: "Byte select 1 (D23–D16)" },
        { id: "BS2", label: "/BS2", description: "Byte select 2 (D15–D8)" },
        { id: "BS3", label: "/BS3", description: "Byte select 3 (D7–D0)" },
        { id: "CS4", label: "/CS4", description: "Chip select del micro" },
        { id: "RW", label: "R/W", description: "Lectura/escritura" },
        { id: "D31_D0", label: "D31–D0", description: "Bus de datos 32 bits" }
      ],
      targetPins: [
        { id: "chip_A", label: "A16–A0 (chips)", description: "Entradas de dirección de los 4 chips" },
        { id: "chip_CS_D31_24", label: "/CS chip D31–D24", description: "Chip select del chip byte 0" },
        { id: "chip_CS_D23_16", label: "/CS chip D23–D16", description: "Chip select del chip byte 1" },
        { id: "chip_CS_D15_8", label: "/CS chip D15–D8", description: "Chip select del chip byte 2" },
        { id: "chip_CS_D7_0", label: "/CS chip D7–D0", description: "Chip select del chip byte 3" },
        { id: "chip_OE", label: "/OE (G0) chips", description: "Output enable compartido" },
        { id: "chip_WE", label: "/WE (W0) chips", description: "Write enable compartido" },
        { id: "chip_data", label: "D7–D0 (× 4 chips)", description: "Bus de datos de los chips" }
      ],
      correctConnections: [
        { source: "A18_A2", target: "chip_A" },
        { source: "BS0", target: "chip_CS_D31_24" },
        { source: "BS1", target: "chip_CS_D23_16" },
        { source: "BS2", target: "chip_CS_D15_8" },
        { source: "BS3", target: "chip_CS_D7_0" },
        { source: "CS4", target: "chip_OE" },
        { source: "RW", target: "chip_WE" },
        { source: "D31_D0", target: "chip_data" }
      ],
      csbrForm: {
        fields: [
          { id: "BA", label: "BA [31-12] — Dirección base", correct: "0x07000", hint: "DI = $0700_0000, BA = DI[31:12]" },
          { id: "BW", label: "BW [9-8] — Ancho de bus", correct: "00", hint: "BW=32 bits → 00" },
          { id: "TM", label: "TM [4-2] — Transfer Mode", correct: "001", hint: "DU (datos usuario) = 001" },
          { id: "CTM", label: "CTM [1] — Comprueba TM", correct: "1", hint: "CTM=1 para verificar el espacio de acceso" },
          { id: "E", label: "E [0] — Enable", correct: "1", hint: "E=1 para activar el chip select" }
        ],
        apt2Question: "¿Cómo modificarías el CSBR para que también responda al espacio DS (datos supervisor)?",
        apt2Options: [
          "Cambiar TM a 101 (DS) en el mismo CSBR",
          "Añadir segundo CS con TM=101 y AND hardware de ambos",
          "Poner CTM=0 (ignora TM, responde a todos los espacios)",
          "No es posible cubrir DS y DU simultáneamente"
        ],
        apt2Correct: "Añadir segundo CS con TM=101 y AND hardware de ambos",
        apt2Explanation: "Añadir un segundo CS (CSBR5) con TM=101 (DS) y hacer AND hardware de ambas salidas CSn. No se puede con un solo CSBR y CTM=1 ya que CTM=1 solo cubre un TM a la vez."
      }
    },
    {
      year: 2018,
      title: "512 KB RAM con 16× chips 32K×8 + 74139",
      description: "Conecta el MCF5272 a 4 bancos de 4 chips 32K×8 (BW=32, CS5). Necesitas un decodificador 74139.",
      chipInfo: { type: "32K×8", totalKB: 512, bw: 32, cs: "CS5", space: "DU", banks: 4, decoder: "74139" },
      sourcePins: [
        { id: "A17_A16", label: "A17–A16", description: "Selección de banco (2 bits → 4 bancos)" },
        { id: "A15_A1", label: "A15–A1", description: "Bus de dirección a chips (15 líneas)" },
        { id: "CS5", label: "/CS5", description: "Chip select del micro → enable decoder" },
        { id: "BS0", label: "/BS0", description: "Byte select 0" },
        { id: "BS1", label: "/BS1", description: "Byte select 1" },
        { id: "BS2", label: "/BS2", description: "Byte select 2" },
        { id: "BS3", label: "/BS3", description: "Byte select 3" },
        { id: "RW", label: "R/W", description: "Lectura/escritura" }
      ],
      targetPins: [
        { id: "dec_A1", label: "74139 A1", description: "Entrada MSB del decoder" },
        { id: "dec_A0", label: "74139 A0", description: "Entrada LSB del decoder" },
        { id: "dec_E", label: "74139 /E", description: "Enable del decodificador" },
        { id: "chip_A", label: "A14–A0 (chips)", description: "Dirección a todos los chips" },
        { id: "chip_CS_BS0", label: "/CS chip D31–D24", description: "Un CS por byte lane" },
        { id: "chip_CS_BS1", label: "/CS chip D23–D16", description: "" },
        { id: "chip_CS_BS2", label: "/CS chip D15–D8", description: "" },
        { id: "chip_CS_BS3", label: "/CS chip D7–D0", description: "" }
      ],
      correctConnections: [
        { source: "A17_A16", target: "dec_A1", note: "A17→A1, A16→A0 del decoder" },
        { source: "A17_A16", target: "dec_A0" },
        { source: "CS5", target: "dec_E" },
        { source: "A15_A1", target: "chip_A" },
        { source: "BS0", target: "chip_CS_BS0" },
        { source: "BS1", target: "chip_CS_BS1" },
        { source: "BS2", target: "chip_CS_BS2" },
        { source: "BS3", target: "chip_CS_BS3" }
      ],
      csbrForm: {
        fields: [
          { id: "BA", label: "BA [31-12]", correct: "0x07000", hint: "Igual que el año anterior: DI=$07000000" },
          { id: "BW", label: "BW [9-8]", correct: "00", hint: "BW=32 bits → 00" },
          { id: "TM", label: "TM [4-2]", correct: "001", hint: "DU = 001" },
          { id: "CTM", label: "CTM [1]", correct: "1", hint: "Verifica el espacio de acceso" },
          { id: "E", label: "E [0]", correct: "1", hint: "Activa el chip select" }
        ],
        apt2Question: "¿Cómo modificar la configuración para que responda a TODOS los espacios de memoria?",
        apt2Options: [
          "Añadir 8 chip selects (uno por espacio)",
          "Poner CTM=0 en el CSBR (ignora el campo TM)",
          "Cambiar TM a 111 (todos los espacios)",
          "No es posible con un solo chip select"
        ],
        apt2Correct: "Poner CTM=0 en el CSBR (ignora el campo TM)",
        apt2Explanation: "Con CTM=0 el campo TM se ignora y el chip select responde a cualquier tipo de transferencia."
      }
    },
    {
      year: 2019,
      title: "64 KB RAM con 16× chips 2K×16 + 74138",
      description: "Conecta el MCF5272 a 8 bancos de 2 chips 2K×16 (BW=32, CS1, espacio DU). Chips con pines E0, E1, G, W.",
      chipInfo: { type: "2K×16", totalKB: 64, bw: 32, cs: "CS1", space: "DU", banks: 8, decoder: "74138" },
      sourcePins: [
        { id: "A15_A13", label: "A15–A13", description: "Selección de banco (3 bits → 8 bancos)" },
        { id: "A12_A2", label: "A12–A2", description: "Bus de dirección a chips (11 líneas)" },
        { id: "CS1", label: "/CS1", description: "Chip select → enable 74138 (G2B)" },
        { id: "VCC", label: "VCC (1)", description: "Tensión positiva para G1 del decoder" },
        { id: "GND", label: "GND (0)", description: "Tierra para G2A del decoder" },
        { id: "BS0", label: "/BS0", description: "Byte select 0 (D31–D24)" },
        { id: "BS1", label: "/BS1", description: "Byte select 1 (D23–D16)" },
        { id: "BS2", label: "/BS2", description: "Byte select 2 (D15–D8)" },
        { id: "BS3", label: "/BS3", description: "Byte select 3 (D7–D0)" },
        { id: "RW", label: "R/W", description: "Lectura/escritura" }
      ],
      targetPins: [
        { id: "dec_A2", label: "74138 A2", description: "MSB selección banco" },
        { id: "dec_A1", label: "74138 A1", description: "" },
        { id: "dec_A0", label: "74138 A0", description: "LSB selección banco" },
        { id: "dec_G1", label: "74138 G1", description: "Enable activo alto" },
        { id: "dec_G2A", label: "74138 /G2A", description: "Enable activo bajo" },
        { id: "dec_G2B", label: "74138 /G2B", description: "Enable activo bajo" },
        { id: "chip_A", label: "A10–A0 (chips)", description: "Dirección a los chips" },
        { id: "chip1_E1", label: "E1 chip D31–D16", description: "Habilita D15–D8 del chip (= D31–D24 del bus)" },
        { id: "chip1_E0", label: "E0 chip D31–D16", description: "Habilita D7–D0 del chip (= D23–D16 del bus)" },
        { id: "chip2_E1", label: "E1 chip D15–D0", description: "Habilita D15–D8 del chip (= D15–D8 del bus)" },
        { id: "chip2_E0", label: "E0 chip D15–D0", description: "Habilita D7–D0 del chip (= D7–D0 del bus)" }
      ],
      correctConnections: [
        { source: "A15_A13", target: "dec_A2", note: "A15→A2, A14→A1, A13→A0" },
        { source: "A15_A13", target: "dec_A1" },
        { source: "A15_A13", target: "dec_A0" },
        { source: "VCC", target: "dec_G1" },
        { source: "GND", target: "dec_G2A" },
        { source: "CS1", target: "dec_G2B" },
        { source: "A12_A2", target: "chip_A" },
        { source: "BS0", target: "chip1_E1" },
        { source: "BS1", target: "chip1_E0" },
        { source: "BS2", target: "chip2_E1" },
        { source: "BS3", target: "chip2_E0" }
      ],
      csbrForm: {
        fields: [
          { id: "BA", label: "BA [31-12]", correct: "0xD8800", hint: "DI=$D8800000, BA=DI[31:12]" },
          { id: "BW", label: "BW [9-8]", correct: "10", hint: "BW=16 bits para chips ×16 → 10" },
          { id: "TM", label: "TM [4-2]", correct: "001", hint: "DU (datos usuario) = 001" },
          { id: "CTM", label: "CTM [1]", correct: "1", hint: "Verifica el espacio" },
          { id: "E", label: "E [0]", correct: "1", hint: "Activa el chip select" }
        ],
        apt2Question: "¿Cómo modificar para que también funcione en espacio PU (programa usuario)?",
        apt2Options: [
          "Cambiar TM a 100 (PU) en el mismo CSBR",
          "Poner CTM=0 (responde a todos los espacios)",
          "Añadir segundo CS con TM=100 y AND hardware de ambos",
          "No es necesario modificar nada"
        ],
        apt2Correct: "Añadir segundo CS con TM=100 y AND hardware de ambos",
        apt2Explanation: "Añadir un segundo chip select (CSBR2) con TM=100 (PU) y hacer AND hardware de /CS1 y /CS2. Con CTM=1 solo se puede cubrir un TM a la vez por registro."
      }
    }
  ],

  level3: [
    {
      year: 2017,
      title: "Configuración CSBR/CSOR — 1 MB RAM todos los espacios",
      description: "Configura los registros CSBR1 y CSOR1 para mapear 1 MB de RAM modificable (R+W) a partir de DI=$00100000, accesible desde todos los espacios (DU+DS+PU+PS).",
      given: { DI: "$00100000", size: "1 MB", type: "RAM R+W", spaces: "DU+DS+PU+PS", BW: 32 },
      questions: [
        {
          id: "q1",
          text: "¿Cuál es el valor de BA [31-12] en CSBR1?",
          type: "hex_input",
          correct: "00100",
          hint: "BA = DI[31:12] = $00100000 >> 12 = $00100",
          explanation: "Los bits 31–12 de la dirección de inicio: $00100000 → BA = $00100."
        },
        {
          id: "q2",
          text: "¿Cuál es el valor de BW [9-8] en CSBR1?",
          type: "multiple_choice",
          options: ["00 (32 bits)", "01 (8 bits)", "10 (16 bits)", "11 (reservado)"],
          correct: "00 (32 bits)",
          explanation: "Bus width 32 bits → BW = 00."
        },
        {
          id: "q3",
          text: "¿Cuál debe ser CTM [1] en CSBR1 para responder a DU+DS+PU+PS?",
          type: "multiple_choice",
          options: ["CTM=1 (comprueba TM)", "CTM=0 (ignora TM, responde a todos)"],
          correct: "CTM=0 (ignora TM, responde a todos)",
          explanation: "Con CTM=0, el campo TM se ignora y el CS responde a cualquier tipo de transferencia."
        },
        {
          id: "q4",
          text: "¿Cuántos bits a 0 tiene el campo BAM [31-12] en CSOR1 para 1 MB?",
          type: "number_input",
          correct: 20,
          hint: "1 MB = 2^20 bytes → los 20 bits bajos son libres (0 en BAM)",
          explanation: "1 MB = 2^20. El BAM tiene 20 bits a 0 (bits libres). Las 20 posiciones inferiores del campo de 20 bits → BAM[19:0] = 0."
        },
        {
          id: "q5",
          text: "¿Cuántos bits a 1 tiene el campo BAM [31-12] para 1 MB dentro del espacio de 4 GB?",
          type: "number_input",
          correct: 12,
          hint: "32 bits totales - 20 bits libres = 12 bits fijos → 12 bits a 1 en BAM",
          explanation: "BAM[31:20] = 12 bits a 1 (direcciones fijas que deben coincidir con BA)."
        }
      ]
    },
    {
      year: 2018,
      title: "Configuración CSBR/CSOR — Periféricos internos",
      description: "Dado el mapa de memoria del MCF5272, completa los campos del RAMBAR y MBAR para la RAM interna ($EFE8_1000) y los periféricos ($D3C1_0000), ambos accesibles en DU+DS.",
      given: {
        RAM_DI: "$EFE81000", RAM_spaces: "DU+DS R+W",
        PER_DI: "$D3C10000", PER_spaces: "DU+DS"
      },
      questions: [
        {
          id: "q1",
          text: "¿Cuántos bits tiene el campo de dirección base en RAMBAR/MBAR?",
          type: "multiple_choice",
          options: ["12 bits [31-20]", "16 bits [31-16]", "20 bits [31-12]", "24 bits [31-8]"],
          correct: "16 bits [31-16]",
          explanation: "RAMBAR y MBAR usan BA[31:16] (16 bits) a diferencia de CSBR que usa BA[31:12] (20 bits)."
        },
        {
          id: "q2",
          text: "¿Cuál es BA [31-16] de la RAM interna en $EFE8_1000?",
          type: "hex_input",
          correct: "EFE8",
          hint: "BA = DI[31:16] = $EFE8_1000 >> 16 = $EFE8",
          explanation: "$EFE8_1000: bits 31–16 = $EFE8."
        },
        {
          id: "q3",
          text: "¿Cuál es BA [31-16] de los periféricos internos en $D3C1_0000?",
          type: "hex_input",
          correct: "D3C1",
          hint: "BA = $D3C1_0000 >> 16 = $D3C1",
          explanation: "$D3C1_0000: bits 31–16 = $D3C1."
        },
        {
          id: "q4",
          text: "Para DU+DS en RAMBAR/MBAR, ¿qué bits de espacio se activan?",
          type: "multiple_choice",
          options: [
            "Solo bit DU (bit 4 = 1)",
            "Bits DU y DS (bits 4 y 5 = 1)",
            "Todos los bits de espacio (bits 4-7 = 1)",
            "No existen bits de espacio en RAMBAR"
          ],
          correct: "Bits DU y DS (bits 4 y 5 = 1)",
          explanation: "RAMBAR/MBAR tienen bits individuales por espacio: DU=bit4, DS=bit5, PU=bit6, PS=bit7."
        },
        {
          id: "q5",
          text: "¿Qué bit del RAMBAR indica que la RAM también permite escritura (R+W)?",
          type: "multiple_choice",
          options: ["Bit WP=0 (Write Protect desactivado)", "Bit RW=1", "Bit E=1", "No existe ese bit en RAMBAR"],
          correct: "Bit WP=0 (Write Protect desactivado)",
          explanation: "En RAMBAR, el bit WP (Write Protect) a 0 permite escritura; a 1 solo lectura."
        }
      ]
    },
    {
      year: 2019,
      title: "Cálculo DI, DF y BAM para mapa de memoria",
      description: "Calcula los parámetros de configuración para mapear una región de 512 KB a partir de $07000000.",
      given: { DI: "$07000000", size: "512 KB", BW: 32 },
      questions: [
        {
          id: "q1",
          text: "¿Cuál es la dirección final DF de la región?",
          type: "hex_input",
          correct: "0707FFFF",
          hint: "DF = DI + tamaño - 1 = $07000000 + $7FFFF = $0707FFFF",
          explanation: "512 KB = $80000 bytes. DF = $07000000 + $80000 - 1 = $0707FFFF."
        },
        {
          id: "q2",
          text: "¿Cuántos bits libres (a 0) tiene el BAM para 512 KB?",
          type: "number_input",
          correct: 19,
          hint: "512 KB = 2^19 bytes → 19 bits libres en BAM",
          explanation: "512 KB = 2^19. El BAM tiene 19 bits a 0 para los 19 bits libres dentro de la región."
        },
        {
          id: "q3",
          text: "¿Cuál es el valor del campo BA [31-12] en el CSBR?",
          type: "hex_input",
          correct: "07000",
          hint: "BA = DI[31:12] = $07000000 >> 12 = $07000",
          explanation: "$07000000 desplazado 12 bits a la derecha = $07000."
        },
        {
          id: "q4",
          text: "¿Cuántas posiciones posibles existen para una región de 512 KB en 4 GB?",
          type: "number_input",
          correct: 8192,
          hint: "4 GB / 512 KB = 2^32 / 2^19 = 2^13 = 8192",
          explanation: "4 GB / 512 KB = 2^32 / 2^19 = 2^13 = 8192 posiciones posibles."
        },
        {
          id: "q5",
          text: "¿Cuántos bits a 1 tiene el BAM [31-12] para esta región de 512 KB?",
          type: "number_input",
          correct: 13,
          hint: "32 bits totales - 19 bits libres = 13 fijos en [31:19]",
          explanation: "32 bits totales. 19 libres (región de 512KB=2^19). Bits fijos = 32-19 = 13. En el campo BAM[31:12] (20 bits), los superiores 13 bits son 1."
        }
      ]
    }
  ],

  level4: [
    {
      year: 2019,
      title: "Ciclo de lectura MCF5272 a 50 MHz — RAM 512K×32",
      description: "El MCF5272 trabaja a 50 MHz (T=20 ns). Está conectado a una RAM 512K×32 mediante un 74139 con retardo de puerta tg_min=7 ns, tg_max=10 ns. Se pregunta por el parámetro B5.",
      timingInfo: {
        f_MHz: 50, T_ns: 20,
        gate_min_ns: 7, gate_max_ns: 10,
        diagramDescription: "Ciclo de lectura estándar (sin wait states): S0–S5. CS se activa en flanco de subida de S2. Dirección estable desde S1↑. Datos deben ser válidos antes de S5↑."
      },
      questions: [
        {
          id: "q1",
          text: "¿Cuántos nanosegundos dura un ciclo de reloj a 50 MHz?",
          type: "number_input",
          correct: 20,
          explanation: "T = 1/f = 1/(50×10^6) = 20 ns."
        },
        {
          id: "q2",
          text: "El parámetro B5 es el tiempo desde la activación de CS hasta que el dato debe ser válido. ¿Cuántos semi-ciclos dura ese tiempo (sin wait states)?",
          type: "number_input",
          correct: 3,
          hint: "CS se activa en S2↑. Datos deben estar en S5↑. S2→S3→S4→S5 = 3 semiciclos.",
          explanation: "Desde S2↑ (CS activo) hasta S5↑ (dato muestreado) = 3 semiciclos × 10 ns = 30 ns."
        },
        {
          id: "q3",
          text: "¿Cuántos nanosegundos vale B5 (tiempo de acceso desde CS) sin wait states?",
          type: "number_input",
          correct: 30,
          explanation: "B5 = 3 semiciclos × T/2 = 3 × 10 ns = 30 ns."
        },
        {
          id: "q4",
          text: "El 74139 introduce un retardo antes de que /CS llegue al chip de memoria. ¿Cuál es el tiempo de acceso real disponible para la memoria (tAC_disponible = B5 - tg_max)?",
          type: "number_input",
          correct: 20,
          hint: "tAC_disponible = B5 - tg_max = 30 - 10 = 20 ns",
          explanation: "El decoder consume 10 ns (tg_max) del tiempo de acceso. Quedan 30-10=20 ns para el chip de memoria."
        },
        {
          id: "q5",
          text: "Si la memoria tiene un tiempo de acceso de 55 ns, ¿cuántos wait states se necesitan para que el sistema funcione correctamente? (Cada wait state añade 1 ciclo = 20 ns a B5)",
          type: "number_input",
          correct: 2,
          hint: "Necesitamos tAC_real ≥ 55+10=65 ns. B5 con N WS = 30+20N. ¿Mínimo N tal que 30+20N-10 ≥ 55?",
          explanation: "Con 2 WS: B5=70ns, tAC_real=70-10=60ns≥55 ✓. Con 1 WS: B5=50ns, tAC=40ns<55 ✗. Se necesitan 2 wait states."
        }
      ]
    },
    {
      year: 2018,
      title: "Análisis temporal — ciclo de escritura",
      description: "MCF5272 a 50 MHz conectado a una SRAM. Calcula los parámetros del ciclo de escritura.",
      timingInfo: { f_MHz: 50, T_ns: 20 },
      questions: [
        {
          id: "q1",
          text: "¿En qué semi-ciclo se activa el chip select /CS en un ciclo de bus estándar?",
          type: "multiple_choice",
          options: ["S0↑", "S1↑", "S2↑ (flanco de subida de S2)", "S3↑"],
          correct: "S2↑ (flanco de subida de S2)",
          explanation: "En el ciclo de bus del MCF5272, /CSn se activa en el flanco de subida de S2."
        },
        {
          id: "q2",
          text: "¿En qué semi-ciclo se activa /WE (write enable) en un ciclo de escritura?",
          type: "multiple_choice",
          options: ["S1↑", "S2↑", "S3↑ (un ciclo después de CS)", "S4↑"],
          correct: "S3↑ (un ciclo después de CS)",
          explanation: "En escritura, /WE se activa un semi-ciclo después de /CS, en S3↑, para garantizar setup de dirección."
        },
        {
          id: "q3",
          text: "¿Cuántos semiciclos dura el pulso de /WE en un ciclo de escritura sin wait states?",
          type: "number_input",
          correct: 2,
          explanation: "/WE activo de S3↑ a S5↑ = 2 semiciclos = 20 ns."
        },
        {
          id: "q4",
          text: "¿Cuánto tiempo (ns) tiene el procesador para estabilizar el dato en el bus antes de desactivarse /WE? (= tiempo de escritura = ancho pulso /WE)",
          type: "number_input",
          correct: 20,
          explanation: "El dato debe estar estable durante el pulso de /WE: 2 semiciclos × 10 ns = 20 ns."
        },
        {
          id: "q5",
          text: "Si la memoria requiere un tiempo de setup de dato de 15 ns antes del flanco de desactivación de /WE, ¿funciona sin wait states?",
          type: "multiple_choice",
          options: [
            "Sí, porque 20 ns > 15 ns",
            "No, porque el dato llega justo en S3 cuando se activa /WE",
            "Depende del retardo de los buses",
            "No se puede determinar sin el cronograma completo"
          ],
          correct: "Sí, porque 20 ns > 15 ns",
          explanation: "El pulso de /WE dura 20 ns y la memoria solo necesita 15 ns de setup. Funciona sin wait states."
        }
      ]
    },
    {
      year: 2017,
      title: "Análisis temporal — parámetros B4 y B5",
      description: "El MCF5272 trabaja a 33 MHz (T=30 ns). Identifica los parámetros B4 y B5 en el cronograma.",
      timingInfo: { f_MHz: 33, T_ns: 30 },
      questions: [
        {
          id: "q1",
          text: "¿Cuántos nanosegundos dura un ciclo a 33 MHz?",
          type: "number_input",
          correct: 30,
          explanation: "T = 1/33MHz ≈ 30 ns."
        },
        {
          id: "q2",
          text: "El parámetro B4 mide el tiempo desde la activación de /CS hasta que el dato es válido. ¿Es B4 un parámetro del microprocesador o de la memoria?",
          type: "multiple_choice",
          options: [
            "Del microprocesador (define cuánto tiempo espera)",
            "De la memoria (define cuánto tarda en responder)",
            "Del decodificador externo",
            "Del bus de datos"
          ],
          correct: "Del microprocesador (define cuánto tiempo espera)",
          explanation: "B4/B5 son parámetros del MCF5272: definen el tiempo máximo que el micro espera para que el dato sea válido."
        },
        {
          id: "q3",
          text: "Sin wait states a 33 MHz, ¿cuántos ns vale B5 (desde CS activo hasta muestreo de dato)?",
          type: "number_input",
          correct: 45,
          hint: "CS activo en S2↑. Dato muestreado en S5↑. 3 semiciclos × 15 ns = 45 ns",
          explanation: "T/2 = 15 ns. 3 semiciclos = 45 ns."
        },
        {
          id: "q4",
          text: "¿Qué debe cumplir el tiempo de acceso de la memoria (tAC) respecto a B5?",
          type: "multiple_choice",
          options: [
            "tAC < B5 (la memoria debe responder antes de que el micro muestree)",
            "tAC > B5 (la memoria debe ser más lenta que B5)",
            "tAC = B5 exactamente",
            "No hay relación entre tAC y B5"
          ],
          correct: "tAC < B5 (la memoria debe responder antes de que el micro muestree)",
          explanation: "La memoria debe presentar el dato antes de que el MCF5272 lo muestree en S5↑, es decir tAC < B5."
        },
        {
          id: "q5",
          text: "Si la memoria tiene tAC=70 ns, ¿cuántos wait states hacen falta a 33 MHz? (cada WS añade T=30 ns a B5)",
          type: "number_input",
          correct: 1,
          hint: "Con 0 WS: B5=45ns < 70ns ✗. Con 1 WS: B5=75ns > 70ns ✓",
          explanation: "Con 1 WS: B5 = 45 + 30 = 75 ns > 70 ns ✓. Con 0 WS: 45 ns < 70 ns ✗."
        }
      ]
    }
  ]
};
