// Phase-1 mock catalog (v2 sample: design/prototype/sample-knowledge-base.md).
// Synthetic data. Removed when screens read from the database.
import type { StockResult } from "@/contracts/enums";

export type MockVariant = { color: string; size: string; stock: StockResult };
export type MockProduct = { code: string; name: string; attributes: Record<string, string[]>; price: number; variants: MockVariant[] };

export const mockCatalog: MockProduct[] = [
  {
    "code": "P-1001",
    "name": "مانتو الف",
    "attributes": {
      "دسته": [
        "مانتو"
      ],
      "جنس": [
        "لینن ترکیبی"
      ],
      "فصل": [
        "بهار",
        "تابستان"
      ],
      "کاربرد": [
        "روزمره",
        "اداری"
      ],
      "قد": [
        "متوسط"
      ],
      "فرم": [
        "آزاد"
      ]
    },
    "price": 2450000,
    "variants": [
      {
        "color": "مشکی",
        "size": "S",
        "stock": "in_stock"
      },
      {
        "color": "مشکی",
        "size": "M",
        "stock": "in_stock"
      },
      {
        "color": "مشکی",
        "size": "L",
        "stock": "in_stock"
      },
      {
        "color": "کرم",
        "size": "S",
        "stock": "in_stock"
      },
      {
        "color": "کرم",
        "size": "M",
        "stock": "in_stock"
      },
      {
        "color": "کرم",
        "size": "L",
        "stock": "out_of_stock"
      }
    ]
  },
  {
    "code": "P-1002",
    "name": "مانتو ب",
    "attributes": {
      "دسته": [
        "مانتو"
      ],
      "جنس": [
        "کتان"
      ],
      "فصل": [
        "بهار",
        "تابستان"
      ],
      "کاربرد": [
        "اداری"
      ],
      "قد": [
        "بلند"
      ],
      "فرم": [
        "راسته"
      ]
    },
    "price": 1850000,
    "variants": [
      {
        "color": "سرمه‌ای",
        "size": "S",
        "stock": "in_stock"
      },
      {
        "color": "سرمه‌ای",
        "size": "M",
        "stock": "in_stock"
      },
      {
        "color": "سرمه‌ای",
        "size": "L",
        "stock": "unknown"
      },
      {
        "color": "مشکی",
        "size": "M",
        "stock": "out_of_stock"
      }
    ]
  },
  {
    "code": "P-1003",
    "name": "مانتو پ",
    "attributes": {
      "دسته": [
        "مانتو"
      ],
      "جنس": [
        "لینن"
      ],
      "فصل": [
        "تابستان"
      ],
      "کاربرد": [
        "روزمره",
        "اداری"
      ],
      "قد": [
        "متوسط"
      ],
      "فرم": [
        "راسته"
      ]
    },
    "price": 2190000,
    "variants": [
      {
        "color": "کرم",
        "size": "S",
        "stock": "in_stock"
      },
      {
        "color": "کرم",
        "size": "M",
        "stock": "in_stock"
      },
      {
        "color": "کرم",
        "size": "L",
        "stock": "in_stock"
      },
      {
        "color": "زیتونی",
        "size": "S",
        "stock": "in_stock"
      },
      {
        "color": "زیتونی",
        "size": "M",
        "stock": "out_of_stock"
      },
      {
        "color": "زیتونی",
        "size": "L",
        "stock": "in_stock"
      }
    ]
  },
  {
    "code": "P-1004",
    "name": "مانتو ت",
    "attributes": {
      "دسته": [
        "مانتو"
      ],
      "جنس": [
        "نخی"
      ],
      "فصل": [
        "تابستان"
      ],
      "کاربرد": [
        "روزمره"
      ],
      "قد": [
        "کوتاه"
      ],
      "فرم": [
        "آزاد"
      ]
    },
    "price": 1750000,
    "variants": [
      {
        "color": "کرم",
        "size": "M",
        "stock": "in_stock"
      },
      {
        "color": "کرم",
        "size": "L",
        "stock": "in_stock"
      },
      {
        "color": "سفید",
        "size": "M",
        "stock": "in_stock"
      },
      {
        "color": "سفید",
        "size": "L",
        "stock": "in_stock"
      }
    ]
  },
  {
    "code": "P-1005",
    "name": "مانتو ث",
    "attributes": {
      "دسته": [
        "مانتو"
      ],
      "جنس": [
        "کرپ"
      ],
      "فصل": [
        "پاییز",
        "زمستان"
      ],
      "کاربرد": [
        "اداری"
      ],
      "قد": [
        "بلند"
      ],
      "فرم": [
        "راسته"
      ]
    },
    "price": 3400000,
    "variants": [
      {
        "color": "مشکی",
        "size": "M",
        "stock": "in_stock"
      },
      {
        "color": "مشکی",
        "size": "L",
        "stock": "in_stock"
      },
      {
        "color": "طوسی",
        "size": "M",
        "stock": "in_stock"
      },
      {
        "color": "طوسی",
        "size": "L",
        "stock": "in_stock"
      }
    ]
  },
  {
    "code": "P-2001",
    "name": "شلوار جین الف",
    "attributes": {
      "دسته": [
        "شلوار"
      ],
      "جنس": [
        "جین"
      ],
      "فصل": [
        "بهار",
        "تابستان",
        "پاییز",
        "زمستان"
      ],
      "کاربرد": [
        "روزمره"
      ],
      "فرم": [
        "راسته"
      ]
    },
    "price": 1950000,
    "variants": [
      {
        "color": "آبی",
        "size": "30",
        "stock": "unknown"
      },
      {
        "color": "آبی",
        "size": "32",
        "stock": "unknown"
      },
      {
        "color": "آبی",
        "size": "34",
        "stock": "unknown"
      },
      {
        "color": "مشکی",
        "size": "32",
        "stock": "unknown"
      }
    ]
  },
  {
    "code": "P-2002",
    "name": "شلوار پارچه‌ای ب",
    "attributes": {
      "دسته": [
        "شلوار"
      ],
      "جنس": [
        "کرپ"
      ],
      "فصل": [
        "بهار",
        "تابستان",
        "پاییز",
        "زمستان"
      ],
      "کاربرد": [
        "اداری"
      ],
      "فرم": [
        "راسته"
      ]
    },
    "price": 1680000,
    "variants": [
      {
        "color": "مشکی",
        "size": "36",
        "stock": "in_stock"
      },
      {
        "color": "مشکی",
        "size": "38",
        "stock": "in_stock"
      },
      {
        "color": "مشکی",
        "size": "40",
        "stock": "in_stock"
      },
      {
        "color": "طوسی",
        "size": "36",
        "stock": "in_stock"
      },
      {
        "color": "طوسی",
        "size": "38",
        "stock": "in_stock"
      },
      {
        "color": "طوسی",
        "size": "40",
        "stock": "out_of_stock"
      }
    ]
  },
  {
    "code": "P-2003",
    "name": "شلوار جین پ",
    "attributes": {
      "دسته": [
        "شلوار"
      ],
      "جنس": [
        "جین"
      ],
      "فصل": [
        "بهار",
        "تابستان",
        "پاییز",
        "زمستان"
      ],
      "کاربرد": [
        "روزمره"
      ],
      "فرم": [
        "آزاد"
      ]
    },
    "price": 2100000,
    "variants": [
      {
        "color": "آبی روشن",
        "size": "30",
        "stock": "in_stock"
      },
      {
        "color": "آبی روشن",
        "size": "32",
        "stock": "in_stock"
      },
      {
        "color": "آبی روشن",
        "size": "34",
        "stock": "in_stock"
      }
    ]
  },
  {
    "code": "P-2004",
    "name": "شلوار لینن ت",
    "attributes": {
      "دسته": [
        "شلوار"
      ],
      "جنس": [
        "لینن"
      ],
      "فصل": [
        "تابستان"
      ],
      "کاربرد": [
        "روزمره"
      ],
      "فرم": [
        "آزاد"
      ]
    },
    "price": 1490000,
    "variants": [
      {
        "color": "کرم",
        "size": "S",
        "stock": "in_stock"
      },
      {
        "color": "کرم",
        "size": "M",
        "stock": "in_stock"
      },
      {
        "color": "کرم",
        "size": "L",
        "stock": "in_stock"
      },
      {
        "color": "مشکی",
        "size": "S",
        "stock": "in_stock"
      },
      {
        "color": "مشکی",
        "size": "M",
        "stock": "in_stock"
      },
      {
        "color": "مشکی",
        "size": "L",
        "stock": "in_stock"
      }
    ]
  },
  {
    "code": "P-3001",
    "name": "شال الف",
    "attributes": {
      "دسته": [
        "شال و روسری"
      ],
      "جنس": [
        "نخی"
      ],
      "فصل": [
        "تابستان"
      ],
      "کاربرد": [
        "روزمره"
      ]
    },
    "price": 480000,
    "variants": [
      {
        "color": "کرم",
        "size": "تک‌سایز",
        "stock": "in_stock"
      },
      {
        "color": "صورتی",
        "size": "تک‌سایز",
        "stock": "in_stock"
      }
    ]
  },
  {
    "code": "P-3002",
    "name": "روسری ب",
    "attributes": {
      "دسته": [
        "شال و روسری"
      ],
      "جنس": [
        "ابریشم مصنوعی"
      ],
      "فصل": [
        "بهار",
        "تابستان",
        "پاییز",
        "زمستان"
      ],
      "کاربرد": [
        "مهمانی"
      ]
    },
    "price": 690000,
    "variants": [
      {
        "color": "سرمه‌ای",
        "size": "تک‌سایز",
        "stock": "out_of_stock"
      }
    ]
  },
  {
    "code": "P-3003",
    "name": "شال پ",
    "attributes": {
      "دسته": [
        "شال و روسری"
      ],
      "جنس": [
        "پشمی"
      ],
      "فصل": [
        "پاییز",
        "زمستان"
      ],
      "کاربرد": [
        "روزمره"
      ]
    },
    "price": 850000,
    "variants": [
      {
        "color": "طوسی",
        "size": "تک‌سایز",
        "stock": "in_stock"
      },
      {
        "color": "مشکی",
        "size": "تک‌سایز",
        "stock": "in_stock"
      }
    ]
  }
];

export const mockRelations = [
  { from: "P-1001", to: "P-1003", type: "alternative" },
  { from: "P-1001", to: "P-3001", type: "complementary" },
  { from: "P-1001", to: "P-2004", type: "complementary" },
] as const;
