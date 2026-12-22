/// <reference path="../pb_data/types.d.ts" />

// Semilla oficial del catálogo de Mexicanitos de Autor (6 categorías, 25 productos, precios oficiales 15-nov).
// Idempotente: verifica por slug / sku antes de insertar.
migrate((app) => {
  const seed = {
  "categories": [
    {
      "id": "cat-nueces-semillas",
      "name": "Nueces y Semillas",
      "slug": "nueces-y-semillas",
      "shortTagline": "Horneadas, tostadas y selecciones selectas",
      "description": "Selección artesanal de cacahuates, almendras, nuez de la India, pistaches y mezclas de autor.",
      "imageUrl": "/productos/nuez-india.webp",
      "displayOrder": 1,
      "isActive": true
    },
    {
      "id": "cat-deshidratados",
      "name": "Deshidratados",
      "slug": "deshidratados",
      "shortTagline": "Fruta seleccionada en su punto ideal",
      "description": "Arándanos, aros de manzana y mezclas de fruta deshidratada pensadas para disfrutar a cualquier hora.",
      "imageUrl": "/productos/arandanos-deshidratados.webp",
      "displayOrder": 2,
      "isActive": true
    },
    {
      "id": "cat-deshidratados-enchilados",
      "name": "Deshidratados Enchilados",
      "slug": "deshidratados-enchilados",
      "shortTagline": "El equilibrio perfecto entre fruta y picante",
      "description": "Fruta deshidratada con un toque enchilado de autor: arándano, mango, piña, fresa y mix con sal del Himalaya.",
      "imageUrl": "/productos/fresa-enchilada.webp",
      "displayOrder": 3,
      "isActive": true
    },
    {
      "id": "cat-gomitas",
      "name": "Gomitas",
      "slug": "gomitas",
      "shortTagline": "Texturas suaves y sabores clásicos",
      "description": "Gomitas de frutas, de gota y aros de durazno listas para compartir o regalar.",
      "imageUrl": "/productos/gomitas-gota.webp",
      "displayOrder": 4,
      "isActive": true
    },
    {
      "id": "cat-gomitas-enchiladas",
      "name": "Gomitas Enchiladas",
      "slug": "gomitas-enchiladas",
      "shortTagline": "Dulces y picositas para el antojo",
      "description": "Nuestras gomitas de frutas y mango cubiertas con el toque enchilado característico de Mexicanitos.",
      "imageUrl": "/productos/gomitas-frutas-enchiladas-studio.webp",
      "displayOrder": 5,
      "isActive": true
    },
    {
      "id": "cat-enchocolatados",
      "name": "Enchocolatados",
      "slug": "enchocolatados",
      "shortTagline": "Coberturas indulgentes para regalar o consentirte",
      "description": "Bombones, almendras con chocolate y matcha, grageas con confites y pasas cubiertas con chocolate sin azúcar.",
      "imageUrl": "/productos/bombones-chocolate.webp",
      "displayOrder": 6,
      "isActive": true
    }
  ],
  "products": [
    {
      "id": "prod-cacahuate-artesanal",
      "categoryId": "cat-nueces-semillas",
      "name": "Cacahuate Artesanal con Cáscara Salado",
      "slug": "cacahuate-artesanal-con-cascara-salado",
      "shortDescription": "Cacahuate artesanal con cutícula y toque salado en múltiples presentaciones.",
      "description": "Cacahuate artesanal con cáscara y sal, disponible desde bolsa práctica de 50 g hasta presentación de 1 kg y frasco de 6.7 oz.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "ESENCIAL",
      "isFeatured": false,
      "isNew": false,
      "popularityRank": 11,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-cacahuate-artesanal-1",
          "url": "/productos/cacahuate-artesanal.webp",
          "altText": "Cacahuate Artesanal con Cáscara Salado — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-cacahuate-artesanal-ns01-f140",
          "productId": "prod-cacahuate-artesanal",
          "sku": "MXT-NS01-F140",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 140 g",
          "netContent": 140,
          "unit": "g",
          "priceCents": 7900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-artesanal-ns01-s50",
          "productId": "prod-cacahuate-artesanal",
          "sku": "MXT-NS01-S50",
          "presentation": "Bolsa Small",
          "label": "Bolsa Small · 50 g",
          "netContent": 50,
          "unit": "g",
          "priceCents": 2500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-artesanal-ns01-m100",
          "productId": "prod-cacahuate-artesanal",
          "sku": "MXT-NS01-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 3000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-artesanal-ns01-m150",
          "productId": "prod-cacahuate-artesanal",
          "sku": "MXT-NS01-M150",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 150 g",
          "netContent": 150,
          "unit": "g",
          "priceCents": 4500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-artesanal-ns01-b250",
          "productId": "prod-cacahuate-artesanal",
          "sku": "MXT-NS01-B250",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 250 g",
          "netContent": 250,
          "unit": "g",
          "priceCents": 7000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-artesanal-ns01-b350",
          "productId": "prod-cacahuate-artesanal",
          "sku": "MXT-NS01-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 9000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-artesanal-ns01-b500",
          "productId": "prod-cacahuate-artesanal",
          "sku": "MXT-NS01-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 11500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-artesanal-ns01-x1k",
          "productId": "prod-cacahuate-artesanal",
          "sku": "MXT-NS01-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 21500,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-cacahuate-japones",
      "categoryId": "cat-nueces-semillas",
      "name": "Cacahuate Japonés",
      "slug": "cacahuate-japones",
      "shortDescription": "Clásico cacahuate japonés crujiente, esencial para cualquier mesa o reunión.",
      "description": "Cacahuate japonés seleccionado por Mexicanitos de Autor, disponible en frasco de 6.7 oz y bolsas desde 50 g hasta 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "ESENCIAL",
      "isFeatured": false,
      "isNew": false,
      "popularityRank": 12,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-cacahuate-japones-1",
          "url": "/productos/cacahuate-japones.webp",
          "altText": "Cacahuate Japonés — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-cacahuate-japones-ns02-f140",
          "productId": "prod-cacahuate-japones",
          "sku": "MXT-NS02-F140",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 140 g",
          "netContent": 140,
          "unit": "g",
          "priceCents": 8500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-japones-ns02-s50",
          "productId": "prod-cacahuate-japones",
          "sku": "MXT-NS02-S50",
          "presentation": "Bolsa Small",
          "label": "Bolsa Small · 50 g",
          "netContent": 50,
          "unit": "g",
          "priceCents": 3000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-japones-ns02-m100",
          "productId": "prod-cacahuate-japones",
          "sku": "MXT-NS02-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 3500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-japones-ns02-m150",
          "productId": "prod-cacahuate-japones",
          "sku": "MXT-NS02-M150",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 150 g",
          "netContent": 150,
          "unit": "g",
          "priceCents": 5000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-japones-ns02-b250",
          "productId": "prod-cacahuate-japones",
          "sku": "MXT-NS02-B250",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 250 g",
          "netContent": 250,
          "unit": "g",
          "priceCents": 8500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-japones-ns02-b350",
          "productId": "prod-cacahuate-japones",
          "sku": "MXT-NS02-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 11500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-japones-ns02-b500",
          "productId": "prod-cacahuate-japones",
          "sku": "MXT-NS02-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 14000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-japones-ns02-x1k",
          "productId": "prod-cacahuate-japones",
          "sku": "MXT-NS02-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 26500,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-cacahuate-morita",
      "categoryId": "cat-nueces-semillas",
      "name": "Cacahuate Morita",
      "slug": "cacahuate-morita",
      "shortDescription": "Cacahuate con el carácter ahumado y picosito del chile morita.",
      "description": "Novedad de la colección de Nueces y Semillas. Cacahuate con toque de chile morita disponible en frasco y bolsas de distintos tamaños.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "NUEVO",
      "isFeatured": false,
      "isNew": true,
      "popularityRank": 18,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-cacahuate-morita-1",
          "url": "/productos/cacahuate-morita.webp",
          "altText": "Cacahuate Morita — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-cacahuate-morita-ns03-f140",
          "productId": "prod-cacahuate-morita",
          "sku": "MXT-NS03-F140",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 140 g",
          "netContent": 140,
          "unit": "g",
          "priceCents": 8500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-morita-ns03-s50",
          "productId": "prod-cacahuate-morita",
          "sku": "MXT-NS03-S50",
          "presentation": "Bolsa Small",
          "label": "Bolsa Small · 50 g",
          "netContent": 50,
          "unit": "g",
          "priceCents": 3000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-morita-ns03-m100",
          "productId": "prod-cacahuate-morita",
          "sku": "MXT-NS03-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 3500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-morita-ns03-m150",
          "productId": "prod-cacahuate-morita",
          "sku": "MXT-NS03-M150",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 150 g",
          "netContent": 150,
          "unit": "g",
          "priceCents": 5000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-morita-ns03-b250",
          "productId": "prod-cacahuate-morita",
          "sku": "MXT-NS03-B250",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 250 g",
          "netContent": 250,
          "unit": "g",
          "priceCents": 8000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-morita-ns03-b350",
          "productId": "prod-cacahuate-morita",
          "sku": "MXT-NS03-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 11000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-morita-ns03-b500",
          "productId": "prod-cacahuate-morita",
          "sku": "MXT-NS03-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 13500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-cacahuate-morita-ns03-x1k",
          "productId": "prod-cacahuate-morita",
          "sku": "MXT-NS03-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 25500,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-almendra",
      "categoryId": "cat-nueces-semillas",
      "name": "Almendra",
      "slug": "almendra",
      "shortDescription": "Almendra selecta de calidad gourmet, ideal para disfrutar sola o en mezclas.",
      "description": "Almendra seleccionada disponible en frasco de 6.7 oz y bolsas desde 50 g hasta 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "ESENCIAL",
      "isFeatured": true,
      "isNew": false,
      "popularityRank": 9,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-almendra-1",
          "url": "/productos/almendra.webp",
          "altText": "Almendra — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-almendra-ns04-f140",
          "productId": "prod-almendra",
          "sku": "MXT-NS04-F140",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 140 g",
          "netContent": 140,
          "unit": "g",
          "priceCents": 12500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-almendra-ns04-s50",
          "productId": "prod-almendra",
          "sku": "MXT-NS04-S50",
          "presentation": "Bolsa Small",
          "label": "Bolsa Small · 50 g",
          "netContent": 50,
          "unit": "g",
          "priceCents": 5000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-almendra-ns04-m100",
          "productId": "prod-almendra",
          "sku": "MXT-NS04-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 7000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-almendra-ns04-m150",
          "productId": "prod-almendra",
          "sku": "MXT-NS04-M150",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 150 g",
          "netContent": 150,
          "unit": "g",
          "priceCents": 10500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-almendra-ns04-b250",
          "productId": "prod-almendra",
          "sku": "MXT-NS04-B250",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 250 g",
          "netContent": 250,
          "unit": "g",
          "priceCents": 18900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-almendra-ns04-b350",
          "productId": "prod-almendra",
          "sku": "MXT-NS04-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 24500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-almendra-ns04-b500",
          "productId": "prod-almendra",
          "sku": "MXT-NS04-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 29900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-almendra-ns04-x1k",
          "productId": "prod-almendra",
          "sku": "MXT-NS04-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 59000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-nuez-india",
      "categoryId": "cat-nueces-semillas",
      "name": "Nuez de la India Horneada",
      "slug": "nuez-de-la-india-horneada",
      "shortDescription": "Nuez de la India horneada de textura suave y sabor inconfundible.",
      "description": "Uno de los consentidos de Mexicanitos de Autor. Nuez de la India horneada en frasco de 6.7 oz y bolsas de 100 g a 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "CONSENTIDO",
      "isFeatured": true,
      "isNew": false,
      "popularityRank": 4,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-nuez-india-1",
          "url": "/productos/nuez-india.webp",
          "altText": "Nuez de la India Horneada — Bolsa Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        },
        {
          "id": "img-nuez-india-2",
          "url": "/productos/nuez-india-2.webp",
          "altText": "Nuez de la India Horneada — Presentación adicional",
          "displayOrder": 2,
          "isPrimary": false
        }
      ],
      "variants": [
        {
          "id": "prod-nuez-india-ns05-f120",
          "productId": "prod-nuez-india",
          "sku": "MXT-NS05-F120",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 120 g",
          "netContent": 120,
          "unit": "g",
          "priceCents": 12500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-nuez-india-ns05-m100",
          "productId": "prod-nuez-india",
          "sku": "MXT-NS05-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 7500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-nuez-india-ns05-m150",
          "productId": "prod-nuez-india",
          "sku": "MXT-NS05-M150",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 150 g",
          "netContent": 150,
          "unit": "g",
          "priceCents": 11500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-nuez-india-ns05-b350",
          "productId": "prod-nuez-india",
          "sku": "MXT-NS05-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 21500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-nuez-india-ns05-b500",
          "productId": "prod-nuez-india",
          "sku": "MXT-NS05-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 30000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-nuez-india-ns05-x1k",
          "productId": "prod-nuez-india",
          "sku": "MXT-NS05-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 61000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-pistache-salado",
      "categoryId": "cat-nueces-semillas",
      "name": "Pistache Horneado con Sal del Himalaya",
      "slug": "pistache-horneado-con-sal-del-himalaya",
      "shortDescription": "Pistache horneado con delicado toque de sal del Himalaya.",
      "description": "Pistache horneado con sal del Himalaya, un esencial gourmet disponible en frasco de 6.7 oz y bolsas hasta 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "ESENCIAL",
      "isFeatured": true,
      "isNew": false,
      "popularityRank": 8,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-pistache-salado-1",
          "url": "/productos/pistache-salado.webp",
          "altText": "Pistache Horneado con Sal del Himalaya — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-pistache-salado-ns06-f120",
          "productId": "prod-pistache-salado",
          "sku": "MXT-NS06-F120",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 120 g",
          "netContent": 120,
          "unit": "g",
          "priceCents": 13500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pistache-salado-ns06-m100",
          "productId": "prod-pistache-salado",
          "sku": "MXT-NS06-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 9000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pistache-salado-ns06-m150",
          "productId": "prod-pistache-salado",
          "sku": "MXT-NS06-M150",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 150 g",
          "netContent": 150,
          "unit": "g",
          "priceCents": 13500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pistache-salado-ns06-b350",
          "productId": "prod-pistache-salado",
          "sku": "MXT-NS06-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 24000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pistache-salado-ns06-b500",
          "productId": "prod-pistache-salado",
          "sku": "MXT-NS06-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 33900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pistache-salado-ns06-x1k",
          "productId": "prod-pistache-salado",
          "sku": "MXT-NS06-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 67900,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-pistache-enchilado",
      "categoryId": "cat-nueces-semillas",
      "name": "Pistache Horneado Enchilado",
      "slug": "pistache-horneado-enchilado",
      "shortDescription": "Pistache horneado con un toque enchilado intenso y equilibrado.",
      "description": "Integración reciente a nuestra colección de Nueces y Semillas. Pistache horneado enchilado disponible en frasco y bolsas.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "RECIENTE",
      "isFeatured": false,
      "isNew": true,
      "popularityRank": 16,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-pistache-enchilado-1",
          "url": "/productos/pistache-enchilado.webp",
          "altText": "Pistache Horneado Enchilado — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-pistache-enchilado-ns07-f120",
          "productId": "prod-pistache-enchilado",
          "sku": "MXT-NS07-F120",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 120 g",
          "netContent": 120,
          "unit": "g",
          "priceCents": 12500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pistache-enchilado-ns07-m100",
          "productId": "prod-pistache-enchilado",
          "sku": "MXT-NS07-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 8000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pistache-enchilado-ns07-m150",
          "productId": "prod-pistache-enchilado",
          "sku": "MXT-NS07-M150",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 150 g",
          "netContent": 150,
          "unit": "g",
          "priceCents": 12000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pistache-enchilado-ns07-b350",
          "productId": "prod-pistache-enchilado",
          "sku": "MXT-NS07-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 22000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pistache-enchilado-ns07-b500",
          "productId": "prod-pistache-enchilado",
          "sku": "MXT-NS07-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 32000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pistache-enchilado-ns07-x1k",
          "productId": "prod-pistache-enchilado",
          "sku": "MXT-NS07-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 56500,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-seleccion-nueces",
      "categoryId": "cat-nueces-semillas",
      "name": "Selección de Nueces y Especialidades",
      "slug": "seleccion-de-nueces-y-especialidades",
      "shortDescription": "Mezcla selecta de avellana, pistache, almendra, cacahuate y pepita.",
      "description": "Mezcla de nueces y especialidades pensada para paladares exigentes: avellana, pistache, almendra, cacahuate y pepita.",
      "ingredients": "Mezcla de Nueces: Avellana, Pistache, Almendra, Cacahuate y Pepita.",
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "CONSENTIDO",
      "isFeatured": false,
      "isNew": false,
      "popularityRank": 13,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-seleccion-nueces-1",
          "url": "/productos/seleccion-nueces.webp",
          "altText": "Selección de Nueces y Especialidades — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        },
        {
          "id": "img-seleccion-nueces-2",
          "url": "/productos/seleccion-nueces-2.webp",
          "altText": "Selección de Nueces y Especialidades — Vista adicional",
          "displayOrder": 2,
          "isPrimary": false
        }
      ],
      "variants": [
        {
          "id": "prod-seleccion-nueces-ns08-f110",
          "productId": "prod-seleccion-nueces",
          "sku": "MXT-NS08-F110",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 110 g",
          "netContent": 110,
          "unit": "g",
          "priceCents": 16900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-seleccion-nueces-ns08-m100",
          "productId": "prod-seleccion-nueces",
          "sku": "MXT-NS08-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 10000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-seleccion-nueces-ns08-b350",
          "productId": "prod-seleccion-nueces",
          "sku": "MXT-NS08-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 38000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-seleccion-nueces-ns08-b500",
          "productId": "prod-seleccion-nueces",
          "sku": "MXT-NS08-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 53900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-seleccion-nueces-ns08-x1k",
          "productId": "prod-seleccion-nueces",
          "sku": "MXT-NS08-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 92000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-arandanos-deshidratados",
      "categoryId": "cat-deshidratados",
      "name": "Arándanos Deshidratados",
      "slug": "arandanos-deshidratados",
      "shortDescription": "Arándanos deshidratados jugosos, un clásico versátil para disfrutar solos.",
      "description": "Arándanos deshidratados seleccionados, disponibles en frasco de 6.7 oz y bolsas desde 50 g hasta 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "ESENCIAL",
      "isFeatured": false,
      "isNew": false,
      "popularityRank": 10,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-arandanos-desh-1",
          "url": "/productos/arandanos-deshidratados.webp",
          "altText": "Arándanos Deshidratados — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-arandanos-deshidratados-dh01-f140",
          "productId": "prod-arandanos-deshidratados",
          "sku": "MXT-DH01-F140",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 140 g",
          "netContent": 140,
          "unit": "g",
          "priceCents": 8900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-arandanos-deshidratados-dh01-s50",
          "productId": "prod-arandanos-deshidratados",
          "sku": "MXT-DH01-S50",
          "presentation": "Bolsa Small",
          "label": "Bolsa Small · 50 g",
          "netContent": 50,
          "unit": "g",
          "priceCents": 3000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-arandanos-deshidratados-dh01-m100",
          "productId": "prod-arandanos-deshidratados",
          "sku": "MXT-DH01-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 4000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-arandanos-deshidratados-dh01-m150",
          "productId": "prod-arandanos-deshidratados",
          "sku": "MXT-DH01-M150",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 150 g",
          "netContent": 150,
          "unit": "g",
          "priceCents": 6900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-arandanos-deshidratados-dh01-b350",
          "productId": "prod-arandanos-deshidratados",
          "sku": "MXT-DH01-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 13900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-arandanos-deshidratados-dh01-b500",
          "productId": "prod-arandanos-deshidratados",
          "sku": "MXT-DH01-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 15500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-arandanos-deshidratados-dh01-x1k",
          "productId": "prod-arandanos-deshidratados",
          "sku": "MXT-DH01-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 27500,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-aros-manzana",
      "categoryId": "cat-deshidratados",
      "name": "Aros de Manzana Deshidratada",
      "slug": "aros-de-manzana-deshidratada",
      "shortDescription": "Delicados aros de manzana deshidratada con dulzor natural.",
      "description": "Aros de manzana deshidratada en bolsas prácticas desde 100 g hasta 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "CONSENTIDO",
      "isFeatured": false,
      "isNew": false,
      "popularityRank": 15,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-aros-manzana-1",
          "url": "/productos/aros-manzana-2.webp",
          "altText": "Aros de Manzana Deshidratada — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        },
        {
          "id": "img-aros-manzana-2",
          "url": "/productos/aros-manzana.webp",
          "altText": "Aros de Manzana Deshidratada — Vista adicional",
          "displayOrder": 2,
          "isPrimary": false
        }
      ],
      "variants": [
        {
          "id": "prod-aros-manzana-dh02-m100",
          "productId": "prod-aros-manzana",
          "sku": "MXT-DH02-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 5500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-aros-manzana-dh02-m150",
          "productId": "prod-aros-manzana",
          "sku": "MXT-DH02-M150",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 150 g",
          "netContent": 150,
          "unit": "g",
          "priceCents": 8900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-aros-manzana-dh02-b350",
          "productId": "prod-aros-manzana",
          "sku": "MXT-DH02-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 18000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-aros-manzana-dh02-b500",
          "productId": "prod-aros-manzana",
          "sku": "MXT-DH02-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 20000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-aros-manzana-dh02-x1k",
          "productId": "prod-aros-manzana",
          "sku": "MXT-DH02-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 39000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-fruta-mixta",
      "categoryId": "cat-deshidratados",
      "name": "Fruta Mixta Deshidratada sin azúcares añadidos",
      "slug": "fruta-mixta-deshidratada-sin-azucares-anadidos",
      "shortDescription": "Mezcla de chabacano, durazno, pera, dátil, mango, ciruela y manzana.",
      "description": "Selección de siete frutas deshidratadas sin azúcares añadidos: chabacano, durazno, pera, dátil, mango, ciruela y manzana.",
      "ingredients": "Chabacano, Durazno, Pera, Dátil, Mango, Ciruela y Manzana.",
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "NUEVO",
      "isFeatured": false,
      "isNew": true,
      "popularityRank": 19,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-fruta-mixta-1",
          "url": "/productos/fruta-mixta-sin-azucar.webp",
          "altText": "Fruta Mixta Deshidratada sin azúcares añadidos — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-fruta-mixta-dh03-f140",
          "productId": "prod-fruta-mixta",
          "sku": "MXT-DH03-F140",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 140 g",
          "netContent": 140,
          "unit": "g",
          "priceCents": 13500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-fruta-mixta-dh03-m100",
          "productId": "prod-fruta-mixta",
          "sku": "MXT-DH03-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 8000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-fruta-mixta-dh03-b250",
          "productId": "prod-fruta-mixta",
          "sku": "MXT-DH03-B250",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 250 g",
          "netContent": 250,
          "unit": "g",
          "priceCents": 18500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-fruta-mixta-dh03-b350",
          "productId": "prod-fruta-mixta",
          "sku": "MXT-DH03-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 26000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-fruta-mixta-dh03-b500",
          "productId": "prod-fruta-mixta",
          "sku": "MXT-DH03-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 30000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-fruta-mixta-dh03-x1k",
          "productId": "prod-fruta-mixta",
          "sku": "MXT-DH03-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 54000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-arandanos-enchilados",
      "categoryId": "cat-deshidratados-enchilados",
      "name": "Arándanos Deshidratados Enchilados",
      "slug": "arandanos-deshidratados-enchilados",
      "shortDescription": "Arándanos deshidratados cubiertos con nuestro toque enchilado favorito.",
      "description": "Uno de los grandes favoritos de la casa: arándanos deshidratados con el balance exacto de dulzor y picante.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "FAVORITO",
      "isFeatured": true,
      "isNew": false,
      "popularityRank": 3,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-arandanos-ench-1",
          "url": "/productos/arandanos-enchilados.webp",
          "altText": "Arándanos Deshidratados Enchilados — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-arandanos-enchilados-de01-f140",
          "productId": "prod-arandanos-enchilados",
          "sku": "MXT-DE01-F140",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 140 g",
          "netContent": 140,
          "unit": "g",
          "priceCents": 9500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-arandanos-enchilados-de01-s50",
          "productId": "prod-arandanos-enchilados",
          "sku": "MXT-DE01-S50",
          "presentation": "Bolsa Small",
          "label": "Bolsa Small · 50 g",
          "netContent": 50,
          "unit": "g",
          "priceCents": 3500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-arandanos-enchilados-de01-m100",
          "productId": "prod-arandanos-enchilados",
          "sku": "MXT-DE01-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 4500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-arandanos-enchilados-de01-m150",
          "productId": "prod-arandanos-enchilados",
          "sku": "MXT-DE01-M150",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 150 g",
          "netContent": 150,
          "unit": "g",
          "priceCents": 7500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-arandanos-enchilados-de01-b350",
          "productId": "prod-arandanos-enchilados",
          "sku": "MXT-DE01-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 15000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-arandanos-enchilados-de01-b500",
          "productId": "prod-arandanos-enchilados",
          "sku": "MXT-DE01-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 17000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-arandanos-enchilados-de01-x1k",
          "productId": "prod-arandanos-enchilados",
          "sku": "MXT-DE01-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 29000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-mix-frutas-enchiladas",
      "categoryId": "cat-deshidratados-enchilados",
      "name": "Mix de Frutas Enchiladas con sal del Himalaya",
      "slug": "mix-de-frutas-enchiladas-con-sal-del-himalaya",
      "shortDescription": "Mango, piña, arándano, fresa y kiwi enchilados con sal del Himalaya.",
      "description": "Mezcla vibrante de frutas deshidratadas enchiladas con sal del Himalaya: mango, piña, arándano, fresa y kiwi.",
      "ingredients": "Mango, Piña, Arándano, Fresa y Kiwi con sal del Himalaya.",
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "NUEVO",
      "isFeatured": false,
      "isNew": true,
      "popularityRank": 20,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-mix-frutas-enchiladas-1",
          "url": "/productos/mix-frutas-enchiladas.webp",
          "altText": "Mix de Frutas Enchiladas con sal del Himalaya — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-mix-frutas-enchiladas-de02-f160",
          "productId": "prod-mix-frutas-enchiladas",
          "sku": "MXT-DE02-F160",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 160 g",
          "netContent": 160,
          "unit": "g",
          "priceCents": 15000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-mix-frutas-enchiladas-de02-m100",
          "productId": "prod-mix-frutas-enchiladas",
          "sku": "MXT-DE02-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 7000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-mix-frutas-enchiladas-de02-b250",
          "productId": "prod-mix-frutas-enchiladas",
          "sku": "MXT-DE02-B250",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 250 g",
          "netContent": 250,
          "unit": "g",
          "priceCents": 16000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-mix-frutas-enchiladas-de02-b350",
          "productId": "prod-mix-frutas-enchiladas",
          "sku": "MXT-DE02-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 22500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-mix-frutas-enchiladas-de02-b500",
          "productId": "prod-mix-frutas-enchiladas",
          "sku": "MXT-DE02-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 32000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-mix-frutas-enchiladas-de02-x1k",
          "productId": "prod-mix-frutas-enchiladas",
          "sku": "MXT-DE02-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 62000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-mango-enchilado",
      "categoryId": "cat-deshidratados-enchilados",
      "name": "Mango Deshidratado Enchilado",
      "slug": "mango-deshidratado-enchilado",
      "shortDescription": "Tiras de mango deshidratado con un enchilado irresistible.",
      "description": "Favorito indiscutible de Mexicanitos de Autor. Mango deshidratado enchilado disponible desde 100 g hasta 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "FAVORITO",
      "isFeatured": true,
      "isNew": false,
      "popularityRank": 5,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-mango-ench-1",
          "url": "/productos/mango-enchilado.webp",
          "altText": "Mango Deshidratado Enchilado — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        },
        {
          "id": "img-mango-ench-2",
          "url": "/productos/mango-enchilado-2.webp",
          "altText": "Mango Deshidratado Enchilado — Vista adicional",
          "displayOrder": 2,
          "isPrimary": false
        }
      ],
      "variants": [
        {
          "id": "prod-mango-enchilado-de03-m100",
          "productId": "prod-mango-enchilado",
          "sku": "MXT-DE03-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 6000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-mango-enchilado-de03-b250",
          "productId": "prod-mango-enchilado",
          "sku": "MXT-DE03-B250",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 250 g",
          "netContent": 250,
          "unit": "g",
          "priceCents": 15000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-mango-enchilado-de03-b350",
          "productId": "prod-mango-enchilado",
          "sku": "MXT-DE03-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 18000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-mango-enchilado-de03-b500",
          "productId": "prod-mango-enchilado",
          "sku": "MXT-DE03-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 23000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-mango-enchilado-de03-x1k",
          "productId": "prod-mango-enchilado",
          "sku": "MXT-DE03-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 38500,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-pina-enchilada",
      "categoryId": "cat-deshidratados-enchilados",
      "name": "Piña Deshidratada Enchilada",
      "slug": "pina-deshidratada-enchilada",
      "shortDescription": "Piña tropical deshidratada con un balance ácido y enchilado.",
      "description": "Piña deshidratada enchilada, uno de nuestros favoritos de la semana, disponible en frasco y bolsas hasta 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "FAVORITO",
      "isFeatured": false,
      "isNew": false,
      "popularityRank": 6,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-pina-ench-1",
          "url": "/productos/pina-enchilada.webp",
          "altText": "Piña Deshidratada Enchilada — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        },
        {
          "id": "img-pina-ench-2",
          "url": "/productos/pina-enchilada-2.webp",
          "altText": "Piña Deshidratada Enchilada — Vista adicional",
          "displayOrder": 2,
          "isPrimary": false
        }
      ],
      "variants": [
        {
          "id": "prod-pina-enchilada-de04-f160",
          "productId": "prod-pina-enchilada",
          "sku": "MXT-DE04-F160",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 160 g",
          "netContent": 160,
          "unit": "g",
          "priceCents": 13000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pina-enchilada-de04-m100",
          "productId": "prod-pina-enchilada",
          "sku": "MXT-DE04-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 6500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pina-enchilada-de04-b250",
          "productId": "prod-pina-enchilada",
          "sku": "MXT-DE04-B250",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 250 g",
          "netContent": 250,
          "unit": "g",
          "priceCents": 16000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pina-enchilada-de04-b350",
          "productId": "prod-pina-enchilada",
          "sku": "MXT-DE04-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 19000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pina-enchilada-de04-b500",
          "productId": "prod-pina-enchilada",
          "sku": "MXT-DE04-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 24500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pina-enchilada-de04-x1k",
          "productId": "prod-pina-enchilada",
          "sku": "MXT-DE04-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 43000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-fresa-enchilada",
      "categoryId": "cat-deshidratados-enchilados",
      "name": "Fresa Deshidratada Enchilada",
      "slug": "fresa-deshidratada-enchilada",
      "shortDescription": "Fresa deshidratada con cubierta enchilada, aroma frutal y contraste único.",
      "description": "Consentida de la colección de enchilados. Fresa deshidratada enchilada en frasco de 6.7 oz y bolsas hasta 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "CONSENTIDO",
      "isFeatured": true,
      "isNew": false,
      "popularityRank": 7,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-fresa-ench-1",
          "url": "/productos/fresa-enchilada.webp",
          "altText": "Fresa Deshidratada Enchilada — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-fresa-enchilada-de05-f160",
          "productId": "prod-fresa-enchilada",
          "sku": "MXT-DE05-F160",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 160 g",
          "netContent": 160,
          "unit": "g",
          "priceCents": 15000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-fresa-enchilada-de05-m100",
          "productId": "prod-fresa-enchilada",
          "sku": "MXT-DE05-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 7900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-fresa-enchilada-de05-b250",
          "productId": "prod-fresa-enchilada",
          "sku": "MXT-DE05-B250",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 250 g",
          "netContent": 250,
          "unit": "g",
          "priceCents": 22000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-fresa-enchilada-de05-b350",
          "productId": "prod-fresa-enchilada",
          "sku": "MXT-DE05-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 25000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-fresa-enchilada-de05-b500",
          "productId": "prod-fresa-enchilada",
          "sku": "MXT-DE05-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 34500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-fresa-enchilada-de05-x1k",
          "productId": "prod-fresa-enchilada",
          "sku": "MXT-DE05-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 59000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-gomitas-frutas",
      "categoryId": "cat-gomitas",
      "name": "Gomitas de Frutas",
      "slug": "gomitas-de-frutas",
      "shortDescription": "Gomitas suaves con sabores frutales variados, ideales para compartir.",
      "description": "Gomitas de frutas consentidas por chicos y grandes, disponibles en frasco de 6.7 oz y bolsas desde 100 g hasta 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "CONSENTIDO",
      "isFeatured": false,
      "isNew": false,
      "popularityRank": 14,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-gomitas-frutas-1",
          "url": "/productos/gomitas-frutas.webp",
          "altText": "Gomitas de Frutas — Bolsa Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        },
        {
          "id": "img-gomitas-frutas-2",
          "url": "/productos/gomitas-frutas-frasco.webp",
          "altText": "Gomitas de Frutas — Frasco 6.7 oz",
          "displayOrder": 2,
          "isPrimary": false
        }
      ],
      "variants": [
        {
          "id": "prod-gomitas-frutas-gm01-f165",
          "productId": "prod-gomitas-frutas",
          "sku": "MXT-GM01-F165",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 165 g",
          "netContent": 165,
          "unit": "g",
          "priceCents": 8500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-frutas-gm01-m100",
          "productId": "prod-gomitas-frutas",
          "sku": "MXT-GM01-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 2500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-frutas-gm01-b350",
          "productId": "prod-gomitas-frutas",
          "sku": "MXT-GM01-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 7500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-frutas-gm01-b500",
          "productId": "prod-gomitas-frutas",
          "sku": "MXT-GM01-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 9000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-frutas-gm01-x1k",
          "productId": "prod-gomitas-frutas",
          "sku": "MXT-GM01-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 14000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-gomitas-gota",
      "categoryId": "cat-gomitas",
      "name": "Gomitas de Gota",
      "slug": "gomitas-de-gota",
      "shortDescription": "Gomitas clásicas en forma de gota, coloridas y de textura suave.",
      "description": "Gomitas de gota esenciales en nuestro catálogo, disponibles en frasco de 6.7 oz y bolsas hasta 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "ESENCIAL",
      "isFeatured": false,
      "isNew": false,
      "popularityRank": 17,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-gomitas-gota-1",
          "url": "/productos/gomitas-gota.webp",
          "altText": "Gomitas de Gota — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        },
        {
          "id": "img-gomitas-gota-2",
          "url": "/productos/gomitas-gota-2.webp",
          "altText": "Gomitas de Gota — Vista adicional",
          "displayOrder": 2,
          "isPrimary": false
        }
      ],
      "variants": [
        {
          "id": "prod-gomitas-gota-gm02-f165",
          "productId": "prod-gomitas-gota",
          "sku": "MXT-GM02-F165",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 165 g",
          "netContent": 165,
          "unit": "g",
          "priceCents": 9000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-gota-gm02-m100",
          "productId": "prod-gomitas-gota",
          "sku": "MXT-GM02-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 3000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-gota-gm02-b350",
          "productId": "prod-gomitas-gota",
          "sku": "MXT-GM02-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 8000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-gota-gm02-b500",
          "productId": "prod-gomitas-gota",
          "sku": "MXT-GM02-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 11000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-gota-gm02-x1k",
          "productId": "prod-gomitas-gota",
          "sku": "MXT-GM02-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 20000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-gomitas-aros-durazno",
      "categoryId": "cat-gomitas",
      "name": "Gomitas de Aros de Durazno",
      "slug": "gomitas-de-aros-de-durazno",
      "shortDescription": "Suaves aros de gomita sabor durazno, un antojo clásico y aromático.",
      "description": "Gomitas de aros de durazno en presentación frasco de 6.7 oz y bolsas desde 100 g hasta 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "CONSENTIDO",
      "isFeatured": false,
      "isNew": false,
      "popularityRank": 21,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-gomitas-durazno-1",
          "url": "/productos/gomitas-aros-durazno.webp",
          "altText": "Gomitas de Aros de Durazno — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-gomitas-aros-durazno-gm03-f140",
          "productId": "prod-gomitas-aros-durazno",
          "sku": "MXT-GM03-F140",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 140 g",
          "netContent": 140,
          "unit": "g",
          "priceCents": 8500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-aros-durazno-gm03-m100",
          "productId": "prod-gomitas-aros-durazno",
          "sku": "MXT-GM03-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 3000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-aros-durazno-gm03-b350",
          "productId": "prod-gomitas-aros-durazno",
          "sku": "MXT-GM03-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 9000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-aros-durazno-gm03-b500",
          "productId": "prod-gomitas-aros-durazno",
          "sku": "MXT-GM03-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 12500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-aros-durazno-gm03-x1k",
          "productId": "prod-gomitas-aros-durazno",
          "sku": "MXT-GM03-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 22000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-gomitas-frutas-enchiladas",
      "categoryId": "cat-gomitas-enchiladas",
      "name": "Gomitas de Frutas Enchiladas",
      "slug": "gomitas-de-frutas-enchiladas",
      "shortDescription": "Gomitas frutales con cubierta picosita, entre las más solicitadas.",
      "description": "Favoritas de la categoría de gomitas enchiladas, disponibles en frasco de 6.7 oz y bolsas de 100 g a 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "FAVORITO",
      "isFeatured": false,
      "isNew": false,
      "popularityRank": 7,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-gomitas-frutas-ench-1",
          "url": "/productos/gomitas-frutas-enchiladas-studio.webp",
          "altText": "Gomitas de Frutas Enchiladas — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        },
        {
          "id": "img-gomitas-frutas-ench-2",
          "url": "/productos/gomitas-frutas-enchiladas.webp",
          "altText": "Gomitas de Frutas Enchiladas — Vista adicional",
          "displayOrder": 2,
          "isPrimary": false
        }
      ],
      "variants": [
        {
          "id": "prod-gomitas-frutas-enchiladas-ge01-f165",
          "productId": "prod-gomitas-frutas-enchiladas",
          "sku": "MXT-GE01-F165",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 165 g",
          "netContent": 165,
          "unit": "g",
          "priceCents": 9000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-frutas-enchiladas-ge01-m100",
          "productId": "prod-gomitas-frutas-enchiladas",
          "sku": "MXT-GE01-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 3500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-frutas-enchiladas-ge01-b350",
          "productId": "prod-gomitas-frutas-enchiladas",
          "sku": "MXT-GE01-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 8500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-frutas-enchiladas-ge01-b500",
          "productId": "prod-gomitas-frutas-enchiladas",
          "sku": "MXT-GE01-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 11500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-frutas-enchiladas-ge01-x1k",
          "productId": "prod-gomitas-frutas-enchiladas",
          "sku": "MXT-GE01-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 19000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-gomitas-mango-enchiladas",
      "categoryId": "cat-gomitas-enchiladas",
      "name": "Gomitas de Mango Enchiladas",
      "slug": "gomitas-de-mango-enchiladas",
      "shortDescription": "Gomitas sabor mango con el toque enchilado de la casa.",
      "description": "Nueva presentación de gomitas sabor mango enchiladas, en frasco de 6.7 oz y bolsas hasta 1 kg.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "NUEVO",
      "isFeatured": false,
      "isNew": true,
      "popularityRank": 22,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-gomitas-mango-ench-1",
          "url": "/productos/gomitas-mango-enchiladas.webp",
          "altText": "Gomitas de Mango Enchiladas — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-gomitas-mango-enchiladas-ge02-f165",
          "productId": "prod-gomitas-mango-enchiladas",
          "sku": "MXT-GE02-F165",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 165 g",
          "netContent": 165,
          "unit": "g",
          "priceCents": 9000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-mango-enchiladas-ge02-m100",
          "productId": "prod-gomitas-mango-enchiladas",
          "sku": "MXT-GE02-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 3500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-mango-enchiladas-ge02-b350",
          "productId": "prod-gomitas-mango-enchiladas",
          "sku": "MXT-GE02-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 8500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-mango-enchiladas-ge02-b500",
          "productId": "prod-gomitas-mango-enchiladas",
          "sku": "MXT-GE02-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 11500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-gomitas-mango-enchiladas-ge02-x1k",
          "productId": "prod-gomitas-mango-enchiladas",
          "sku": "MXT-GE02-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 19000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-bombones-chocolate",
      "categoryId": "cat-enchocolatados",
      "name": "Bombones Cubiertos de Chocolate",
      "slug": "bombones-cubiertos-de-chocolate",
      "shortDescription": "Suaves bombones envueltos en generosa cobertura de chocolate.",
      "description": "Uno de los productos insignia y favoritos de Mexicanitos de Autor. Perfecto para consentirte o regalar.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "FAVORITO",
      "isFeatured": true,
      "isNew": false,
      "popularityRank": 1,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-bombones-1",
          "url": "/productos/bombones-chocolate.webp",
          "altText": "Bombones Cubiertos de Chocolate — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-bombones-chocolate-ch01-f60",
          "productId": "prod-bombones-chocolate",
          "sku": "MXT-CH01-F60",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 60 g",
          "netContent": 60,
          "unit": "g",
          "priceCents": 9500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-bombones-chocolate-ch01-m100",
          "productId": "prod-bombones-chocolate",
          "sku": "MXT-CH01-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 4900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-bombones-chocolate-ch01-b300",
          "productId": "prod-bombones-chocolate",
          "sku": "MXT-CH01-B300",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 300 g",
          "netContent": 300,
          "unit": "g",
          "priceCents": 14900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-bombones-chocolate-ch01-b500",
          "productId": "prod-bombones-chocolate",
          "sku": "MXT-CH01-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 24000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-bombones-chocolate-ch01-x1k",
          "productId": "prod-bombones-chocolate",
          "sku": "MXT-CH01-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 44500,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-almendra-matcha",
      "categoryId": "cat-enchocolatados",
      "name": "Almendra Cubierta con Chocolate y Matcha",
      "slug": "almendra-cubierta-con-chocolate-y-matcha",
      "shortDescription": "Almendra selecta cubierta con chocolate blanco y notas finas de matcha.",
      "description": "Especialidad gourmet de Mexicanitos de Autor. Almendra crujiente con cobertura cremosa de chocolate y matcha.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "FAVORITO",
      "isFeatured": true,
      "isNew": false,
      "popularityRank": 2,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-almendra-matcha-1",
          "url": "/productos/almendra-matcha.webp",
          "altText": "Almendra Cubierta con Chocolate y Matcha — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-almendra-matcha-ch02-f140",
          "productId": "prod-almendra-matcha",
          "sku": "MXT-CH02-F140",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 140 g",
          "netContent": 140,
          "unit": "g",
          "priceCents": 19000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-almendra-matcha-ch02-m100",
          "productId": "prod-almendra-matcha",
          "sku": "MXT-CH02-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 7900,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-almendra-matcha-ch02-b350",
          "productId": "prod-almendra-matcha",
          "sku": "MXT-CH02-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 27500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-almendra-matcha-ch02-b500",
          "productId": "prod-almendra-matcha",
          "sku": "MXT-CH02-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 39500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-almendra-matcha-ch02-x1k",
          "productId": "prod-almendra-matcha",
          "sku": "MXT-CH02-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 78500,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-grageas-chocolate",
      "categoryId": "cat-enchocolatados",
      "name": "Grageas de chocolate con confites",
      "slug": "grageas-de-chocolate-con-confites",
      "shortDescription": "Grageas de chocolate con confites coloridos, crujientes y vistosas.",
      "description": "Consentidas para mesas de dulces y detalles especiales. Grageas de chocolate con confites en frasco y bolsas.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "CONSENTIDO",
      "isFeatured": false,
      "isNew": false,
      "popularityRank": 13,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-grageas-1",
          "url": "/productos/grageas-chocolate.webp",
          "altText": "Grageas de chocolate con confites — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        },
        {
          "id": "img-grageas-2",
          "url": "/productos/grageas-chocolate-2.webp",
          "altText": "Grageas de chocolate con confites — Vista adicional",
          "displayOrder": 2,
          "isPrimary": false
        }
      ],
      "variants": [
        {
          "id": "prod-grageas-chocolate-ch03-f150",
          "productId": "prod-grageas-chocolate",
          "sku": "MXT-CH03-F150",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 150 g",
          "netContent": 150,
          "unit": "g",
          "priceCents": 15000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-grageas-chocolate-ch03-m100",
          "productId": "prod-grageas-chocolate",
          "sku": "MXT-CH03-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 7500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-grageas-chocolate-ch03-b350",
          "productId": "prod-grageas-chocolate",
          "sku": "MXT-CH03-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 23500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-grageas-chocolate-ch03-b500",
          "productId": "prod-grageas-chocolate",
          "sku": "MXT-CH03-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 32000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-grageas-chocolate-ch03-x1k",
          "productId": "prod-grageas-chocolate",
          "sku": "MXT-CH03-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 60000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    },
    {
      "id": "prod-pasa-chocolate-sin-azucar",
      "categoryId": "cat-enchocolatados",
      "name": "Pasa cubierta con chocolate sin azúcar",
      "slug": "pasa-cubierta-con-chocolate-sin-azucar",
      "shortDescription": "Pasas seleccionadas cubiertas con chocolate sin azúcar.",
      "description": "Novedad de la colección de Enchocolatados: pasas cubiertas con chocolate sin azúcar, disponibles en frasco y bolsas.",
      "ingredients": null,
      "allergens": null,
      "nutritionalInformation": null,
      "badge": "NUEVO",
      "isFeatured": false,
      "isNew": true,
      "popularityRank": 23,
      "isActive": true,
      "hasOfficialPhoto": true,
      "images": [
        {
          "id": "img-pasa-chocolate-1",
          "url": "/productos/pasa-chocolate-sin-azucar.webp",
          "altText": "Pasa cubierta con chocolate sin azúcar — Mexicanitos de Autor",
          "displayOrder": 1,
          "isPrimary": true
        }
      ],
      "variants": [
        {
          "id": "prod-pasa-chocolate-sin-azucar-ch04-f150",
          "productId": "prod-pasa-chocolate-sin-azucar",
          "sku": "MXT-CH04-F150",
          "presentation": "Frasco 6.7 oz",
          "label": "Frasco 6.7 oz · 150 g",
          "netContent": 150,
          "unit": "g",
          "priceCents": 14000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pasa-chocolate-sin-azucar-ch04-m100",
          "productId": "prod-pasa-chocolate-sin-azucar",
          "sku": "MXT-CH04-M100",
          "presentation": "Bolsa Medium",
          "label": "Bolsa Medium · 100 g",
          "netContent": 100,
          "unit": "g",
          "priceCents": 6500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pasa-chocolate-sin-azucar-ch04-b350",
          "productId": "prod-pasa-chocolate-sin-azucar",
          "sku": "MXT-CH04-B350",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 350 g",
          "netContent": 350,
          "unit": "g",
          "priceCents": 19500,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pasa-chocolate-sin-azucar-ch04-b500",
          "productId": "prod-pasa-chocolate-sin-azucar",
          "sku": "MXT-CH04-B500",
          "presentation": "Bolsa Big",
          "label": "Bolsa Big · 500 g",
          "netContent": 500,
          "unit": "g",
          "priceCents": 25000,
          "availabilityStatus": "available",
          "isActive": true
        },
        {
          "id": "prod-pasa-chocolate-sin-azucar-ch04-x1k",
          "productId": "prod-pasa-chocolate-sin-azucar",
          "sku": "MXT-CH04-X1K",
          "presentation": "Bolsa Extra Big",
          "label": "Bolsa Extra Big · 1 kg",
          "netContent": 1,
          "unit": "kg",
          "priceCents": 45000,
          "availabilityStatus": "available",
          "isActive": true
        }
      ]
    }
  ],
  "storeSettings": {
    "brandName": "Mexicanitos de Autor",
    "appName": "Tienda Mexicanitos",
    "tagline": "Un tentempié con clase",
    "logoUrl": "/Mexicanitos_logo.png",
    "instagramHandle": "@mexicanitos.deautor",
    "instagramUrl": "https://www.instagram.com/mexicanitos.deautor/",
    "primaryEmail": "info@mexicanitos.mx",
    "secondaryEmail": "hola.mexicanitos@outlook.com",
    "phoneDisplayRaw": "55-6532-1911",
    "phoneValidatedForWhatsApp": true,
    "whatsappNumberE164": "525565321911",
    "currency": "MXN",
    "timezone": "America/Mexico_City",
    "heroTitle": "Sabores que se disfrutan, detalles que se comparten.",
    "heroSubtitle": "Descubre nuestra selección de productos y encuentra tus favoritos.",
    "heroPrimaryCta": "Explorar catálogo",
    "heroSecondaryCta": "Conoce Mexicanitos",
    "deliveryDefaultMethod": "Entrega por acordar",
    "deliveryConfirmationMessage": "Mexicanitos se pondrá en contacto contigo para confirmar la disponibilidad, el importe final y coordinar la entrega de tu pedido.",
    "seasonalEffect": "snow",
    "homeSections": {
      "categories": true,
      "featured": true,
      "favorites": true,
      "newArrivals": true,
      "howToOrder": true,
      "contactBanner": true
    }
  }
};

  const catCol = app.findCollectionByNameOrId("categories");
  const prodCol = app.findCollectionByNameOrId("products");
  const varCol = app.findCollectionByNameOrId("product_variants");
  const imgCol = app.findCollectionByNameOrId("product_images");
  const setCol = app.findCollectionByNameOrId("store_settings");

  const catIdMap = {};

  for (const c of seed.categories) {
    let rec = null;
    try {
      rec = app.findFirstRecordByFilter("categories", "slug = {:slug}", { slug: c.slug });
    } catch (_) {}
    if (!rec) {
      rec = new Record(catCol);
      rec.set("code_id", c.id);
      rec.set("name", c.name);
      rec.set("slug", c.slug);
      rec.set("short_tagline", c.shortTagline || "");
      rec.set("description", c.description || "");
      rec.set("image_url", c.imageUrl || "");
      rec.set("display_order", c.displayOrder);
      rec.set("is_active", !!c.isActive);
      app.save(rec);
    }
    catIdMap[c.id] = rec.id;
  }

  for (const p of seed.products) {
    let prodRec = null;
    try {
      prodRec = app.findFirstRecordByFilter("products", "slug = {:slug}", { slug: p.slug });
    } catch (_) {}
    if (!prodRec) {
      prodRec = new Record(prodCol);
      prodRec.set("code_id", p.id);
      prodRec.set("category_id", catIdMap[p.categoryId]);
      prodRec.set("name", p.name);
      prodRec.set("slug", p.slug);
      prodRec.set("short_description", p.shortDescription || "");
      prodRec.set("description", p.description || "");
      prodRec.set("ingredients", p.ingredients || "");
      prodRec.set("allergens", p.allergens || "");
      prodRec.set("nutritional_information", p.nutritionalInformation || "");
      prodRec.set("badge", p.badge || "");
      prodRec.set("is_featured", !!p.isFeatured);
      prodRec.set("is_new", !!p.isNew);
      prodRec.set("popularity_rank", p.popularityRank || 99);
      prodRec.set("has_official_photo", !!p.hasOfficialPhoto);
      prodRec.set("is_active", !!p.isActive);
      app.save(prodRec);
    }

    for (const v of p.variants) {
      let varRec = null;
      try {
        varRec = app.findFirstRecordByFilter("product_variants", "sku = {:sku}", { sku: v.sku });
      } catch (_) {}
      if (!varRec) {
        varRec = new Record(varCol);
        varRec.set("code_id", v.id);
        varRec.set("product_id", prodRec.id);
        varRec.set("sku", v.sku);
        varRec.set("presentation", v.presentation);
        varRec.set("label", v.label);
        varRec.set("net_content", v.netContent);
        varRec.set("unit", v.unit);
        varRec.set("price_cents", v.priceCents);
        varRec.set("stock_quantity", 0);
        varRec.set("reserved_quantity", 0);
        varRec.set("minimum_stock", 0);
        varRec.set("availability_status", v.availabilityStatus || "available");
        varRec.set("is_active", !!v.isActive);
        app.save(varRec);
      }
    }

    for (const img of p.images) {
      let imgRec = null;
      try {
        imgRec = app.findFirstRecordByFilter(
          "product_images",
          "product_id = {:pid} && image_url = {:url}",
          { pid: prodRec.id, url: img.url }
        );
      } catch (_) {}
      if (!imgRec) {
        imgRec = new Record(imgCol);
        imgRec.set("product_id", prodRec.id);
        imgRec.set("image_url", img.url);
        imgRec.set("alt_text", img.altText || p.name);
        imgRec.set("display_order", img.displayOrder || 1);
        imgRec.set("is_primary", !!img.isPrimary);
        app.save(imgRec);
      }
    }
  }

  // Configuración pública inicial editable
  let setRec = null;
  try {
    setRec = app.findFirstRecordByFilter("store_settings", "setting_key = {:k}", { k: "public_store_config" });
  } catch (_) {}
  if (!setRec) {
    setRec = new Record(setCol);
    setRec.set("setting_key", "public_store_config");
    setRec.set("setting_value", seed.storeSettings);
    setRec.set("is_public", true);
    app.save(setRec);
  }
}, (app) => {
  // No destructivo en rollback para proteger cambios comerciales posteriores
});
