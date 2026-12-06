export const workedExamples={
  "split": {
    "input": [
      1200,
      900
    ],
    "output": [
      [
        400,
        300
      ],
      [
        400,
        300
      ],
      [
        400,
        300
      ],
      [
        400,
        300
      ],
      [
        400,
        300
      ],
      [
        400,
        300
      ],
      [
        400,
        300
      ],
      [
        400,
        300
      ],
      [
        400,
        300
      ]
    ]
  },
  "split-image-in-2": {
    "input": [
      1001,
      600
    ],
    "output": [
      [
        500,
        600
      ],
      [
        501,
        600
      ]
    ]
  },
  "split-image-in-3": {
    "input": [
      1500,
      600
    ],
    "output": [
      [
        500,
        600
      ],
      [
        500,
        600
      ],
      [
        500,
        600
      ]
    ]
  },
  "split-image-in-4": {
    "input": [
      800,
      600
    ],
    "output": [
      [
        400,
        300
      ],
      [
        400,
        300
      ],
      [
        400,
        300
      ],
      [
        400,
        300
      ]
    ]
  },
  "split-image-in-9": {
    "input": [
      900,
      900
    ],
    "output": [
      [
        300,
        300
      ],
      [
        300,
        300
      ],
      [
        300,
        300
      ],
      [
        300,
        300
      ],
      [
        300,
        300
      ],
      [
        300,
        300
      ],
      [
        300,
        300
      ],
      [
        300,
        300
      ],
      [
        300,
        300
      ]
    ]
  },
  "long-image-splitter": {
    "input": [
      800,
      3500
    ],
    "settings": {
      "tileW": 800,
      "tileH": 1000
    },
    "output": [
      [
        800,
        1000
      ],
      [
        800,
        1000
      ],
      [
        800,
        1000
      ],
      [
        800,
        500
      ]
    ]
  },
  "instagram-grid-maker": {
    "input": [
      1800,
      1800
    ],
    "settings": {
      "outW": 600,
      "outH": 600
    },
    "output": [
      [
        600,
        600
      ],
      [
        600,
        600
      ],
      [
        600,
        600
      ],
      [
        600,
        600
      ],
      [
        600,
        600
      ],
      [
        600,
        600
      ],
      [
        600,
        600
      ],
      [
        600,
        600
      ],
      [
        600,
        600
      ]
    ]
  },
  "instagram-carousel-splitter": {
    "input": [
      3000,
      1000
    ],
    "settings": {
      "outW": 1000,
      "outH": 1000
    },
    "output": [
      [
        1000,
        1000
      ],
      [
        1000,
        1000
      ],
      [
        1000,
        1000
      ]
    ]
  },
  "tiktok-banner-maker": {
    "input": [
      1800,
      600
    ],
    "settings": {
      "outW": 600,
      "outH": 600,
      "text": "STUDIO"
    },
    "output": [
      [
        600,
        600
      ],
      [
        600,
        600
      ],
      [
        600,
        600
      ]
    ]
  },
  "split-image-for-printing": {
    "input": [
      1000,
      1400
    ],
    "settings": {
      "posterW": 400,
      "posterH": 560,
      "paperMargin": 5,
      "overlap": 5
    },
    "pdf": 6
  },
  "gif-splitter": {
    "input": [
      160,
      100
    ],
    "gif": true,
    "output": [
      [
        160,
        100
      ],
      [
        160,
        100
      ],
      [
        160,
        100
      ]
    ]
  },
  "merge-images": {
    "input": [
      600,
      400
    ],
    "second": [
      600,
      400
    ],
    "settings": {
      "gap": 20
    },
    "output": [
      [
        1220,
        400
      ]
    ]
  },
  "image-size-checker": {
    "input": [
      1200,
      800
    ],
    "json": true
  },
  "recolor-image": {
    "input": [
      600,
      400
    ],
    "kind": "recolor",
    "settings": {
      "key": "#0066ff",
      "replacement": "#ff8800",
      "tolerance": 0,
      "feather": 1
    },
    "output": [
      [
        600,
        400
      ]
    ],
    "pixel": [
      255,
      136,
      0,
      255
    ]
  },
  "invert-image-colors": {
    "input": [
      600,
      400
    ],
    "kind": "invert",
    "output": [
      [
        600,
        400
      ]
    ],
    "pixel": [
      245,
      155,
      15,
      255
    ]
  },
  "green-screen-remover": {
    "input": [
      600,
      400
    ],
    "kind": "green",
    "settings": {
      "key": "#00ff00",
      "tolerance": 0,
      "feather": 1
    },
    "output": [
      [
        600,
        400
      ]
    ],
    "pixel": [
      0,
      0,
      0,
      0
    ]
  },
  "square-image": {
    "input": [
      1200,
      800
    ],
    "settings": {
      "outW": 1200,
      "fitMode": "fit"
    },
    "output": [
      [
        1200,
        1200
      ]
    ]
  },
  "aspect-ratio-changer": {
    "input": [
      1600,
      900
    ],
    "settings": {
      "outW": 1000,
      "outH": 1000,
      "fitMode": "fit"
    },
    "output": [
      [
        1000,
        1000
      ]
    ]
  },
  "discord-banner-size": {
    "input": [
      1200,
      800
    ],
    "settings": {
      "outW": 960,
      "outH": 540
    },
    "output": [
      [
        960,
        540
      ]
    ]
  },
  "crop-image": {
    "input": [
      1000,
      800
    ],
    "settings": {
      "cropX": 200,
      "cropY": 150,
      "cropW": 400,
      "cropH": 300
    },
    "output": [
      [
        400,
        300
      ]
    ]
  },
  "image-resizer": {
    "input": [
      1800,
      1200
    ],
    "settings": {
      "resizeMode": "percent",
      "percent": 50
    },
    "output": [
      [
        900,
        600
      ]
    ]
  },
  "perspective-crop": {
    "input": [
      800,
      600
    ],
    "kind": "perspective",
    "settings": {
      "quad": "15,20;85,10;90,85;10,90",
      "outW": 600,
      "outH": 400
    },
    "output": [
      [
        600,
        400
      ]
    ]
  },
  "brighten-image": {
    "input": [
      600,
      400
    ],
    "kind": "dark",
    "settings": {
      "brightness": 35,
      "shadows": 25
    },
    "output": [
      [
        600,
        400
      ]
    ]
  },
  "overlay-images": {
    "input": [
      800,
      600
    ],
    "second": [
      400,
      300
    ],
    "secondKind": "overlay",
    "settings": {
      "opacity": 50,
      "scale": 100
    },
    "output": [
      [
        800,
        600
      ]
    ]
  },
  "split-screen-photo": {
    "input": [
      800,
      600
    ],
    "second": [
      800,
      600
    ],
    "secondKind": "dark",
    "settings": {
      "outW": 1200,
      "outH": 600,
      "labels": "Before|After"
    },
    "output": [
      [
        1200,
        600
      ]
    ]
  }
};
export const exampleMode=route=>route.replace(/^\/es(?=\/)/,'').replace(/^\/|\/$/g,'')||'split';
export function aspectRatio(w,h){let a=w,b=h;while(b){[a,b]=[b,a%b]}return w/a+':'+h/a}
